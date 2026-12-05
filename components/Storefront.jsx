"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import usePersistentState from "../context/usePersistentState";
import { useCart } from "../context/CartContext";
import { useCompare } from "../context/CompareContext";
import { useWishlist } from "../context/WishlistContext";
import {
  Badge, Button, Col, Container, Form, Modal, Navbar, Offcanvas, Row, Toast,
  ToastContainer
} from "react-bootstrap";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Heart, Laptop,
  Menu, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Smartphone,
  Speaker, Star, Tablet, UserRound, Watch, X
} from "lucide-react";
import ProximityZoomImage from "./ProximityZoomImage";
import ChatWidget from "./ChatWidget";
import ScrollStory from "./ScrollStory";

const categoriesFallback = [
  { name: "Phones", description: "Find your next favorite", imageLabel: "Smartphone" },
  { name: "Laptops", description: "Power for your ideas", imageLabel: "Laptop" },
  { name: "Tablets", description: "Big ideas, made portable", imageLabel: "Tablet" },
  { name: "Audio", description: "Hear more of what you love", imageLabel: "Headphones" },
  { name: "Wearables", description: "A little more connected", imageLabel: "Smart Watch" },
  { name: "Gaming", description: "Play your way", imageLabel: "Game Controller" },
  { name: "Accessories", description: "The finishing touches", imageLabel: "Charger" },
  { name: "Smart home", description: "Thoughtful tech for your space", imageLabel: "Smart Speaker" }
];
const photoFallback = "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=80";
const iconFor = (category) => {
  const icons = { Phones: Smartphone, Laptops: Laptop, Tablets: Tablet, Audio: Speaker, Wearables: Watch, Gaming: Smartphone, Accessories: ShoppingBag, "Smart home": Speaker };
  return icons[category] || ShoppingBag;
};
const formatPrice = (value) => `BTN ${Number(value || 0).toLocaleString("en-US")}`;
function ProductImage({ product, priority = false, onActivate }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="product-image">
      {!failed ? (
        <ProximityZoomImage
          src={product.image || photoFallback}
          alt={`${product.name} — demo product image`}
          sizes="(max-width: 575px) 80vw, (max-width: 991px) 40vw, 25vw"
          priority={priority}
          onError={() => setFailed(true)}
          onActivate={onActivate}
        />
      ) : (
        <div className="image-fallback" role="img" aria-label={`${product.name} image placeholder`}>
          {(() => { const Icon = iconFor(product.category); return <Icon size={54} strokeWidth={1.2} />; })()}
        </div>
      )}
      <span className="image-demo-label">Demo image</span>
    </div>
  );
}

function ProductCard({ product, onAdd, onQuickView, onWishlist, onCompare, wished, compared }) {
  return (
    <article className="product-card h-100 reveal-on-view">
      <div className="product-image-wrap">
        <button className={`icon-button wishlist-button ${wished ? "is-active" : ""}`} onClick={() => onWishlist(product)} aria-label={`${wished ? "Remove from" : "Add to"} wishlist: ${product.name}`}>
          <Heart size={19} fill={wished ? "currentColor" : "none"} />
        </button>
        {product.badges && <span className="product-badge">{product.badges}</span>}
        <button className="quick-view-link" onClick={() => onQuickView(product)}>Quick view</button>
        <ProductImage product={product} onActivate={() => onQuickView(product)} />
      </div>
      <div className="product-card-content">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="product-category">{product.category}</span>
          <span className="rating"><Star size={13} fill="currentColor" /> {Number(product.rating || 0).toFixed(1)}</span>
        </div>
        <h3 className="product-name"><Link href={`/product/${product.slug}`} title={product.name}>{product.name}</Link></h3>
        <span className={`availability-label${Number(product.stock) < 1 ? " is-unavailable" : ""}`}>{Number(product.stock) < 1 ? "Out of stock" : "Available"} · Demo</span>
        <div className="product-price">{formatPrice(product.price)} <span className="demo-price">Demo</span></div>
        <div className="product-actions">
          <Button size="sm" onClick={() => onAdd(product)} disabled={Number(product.stock) < 1} aria-label={`Add ${product.name} to cart`}>
            {Number(product.stock) < 1 ? "Out of stock" : "Add to bag"}
          </Button>
          <button className={`compare-check ${compared ? "selected" : ""}`} onClick={() => onCompare(product)} aria-pressed={compared} aria-label={`${compared ? "Remove" : "Add"} ${product.name} ${compared ? "from" : "to"} compare`}>
            {compared ? <Check size={15} /> : <Plus size={15} />} Compare
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductRow({ title, eyebrow, products, cardPropsFor }) {
  if (!products.length) return null;
  return (
    <section className="section-space product-row">
      <Container>
        <div className="section-heading d-flex justify-content-between align-items-end mb-4">
          <div><div className="eyebrow">{eyebrow}</div><h2 className="section-title mb-0">{title}</h2></div>
          <a className="text-link d-none d-sm-inline-flex" href="#shop">Shop all <ArrowRight size={17} /></a>
        </div>
        <Row className="g-3 g-lg-4">
          {products.slice(0, 4).map((product) => <Col key={product.id} xs={6} lg={3}><ProductCard product={product} {...cardPropsFor(product)} /></Col>)}
        </Row>
      </Container>
    </section>
  );
}

export default function Storefront({ initialProducts, initialCategories, initialBanners }) {
  const products = initialProducts;
  const categories = initialCategories.length ? initialCategories : categoriesFallback;
  const banners = initialBanners;
  const { cart, setCart } = useCart();
  const { wishlist, setWishlist } = useWishlist();
  const { compare, setCompare } = useCompare();
  const [recent, setRecent] = usePersistentState("ispot-recent", []);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [availability, setAvailability] = useState("all");
  const [rating, setRating] = useState("all");
  const [urlReady, setUrlReady] = useState(false);
  const minCatalogPrice = Math.min(...products.map((item) => Number(item.price || 0)));
  const maxCatalogPrice = Math.max(...products.map((item) => Number(item.price || 0)));
  const [maxPrice, setMaxPrice] = useState(maxCatalogPrice);
  const [sort, setSort] = useState("featured");
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState(null);
  const [modal, setModal] = useState("");
  const [accountMode, setAccountMode] = useState("login");
  const [toast, setToast] = useState("");
  const [cartBouncing, setCartBouncing] = useState(false);
  const [quizCategory, setQuizCategory] = useState("Phones");
  const [quizBudget, setQuizBudget] = useState(60000);
  const [email, setEmail] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 240);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedPrice = Number(params.get("max"));
    setSearch(params.get("q") || "");
    setCategory(params.get("category") || "");
    setBrand(params.get("brand") || "");
    setAvailability(["in", "out"].includes(params.get("availability")) ? params.get("availability") : "all");
    setRating(["4", "4.5"].includes(params.get("rating")) ? params.get("rating") : "all");
    setSort(["featured", "price-low", "price-high", "newest", "rated"].includes(params.get("sort")) ? params.get("sort") : "featured");
    setMaxPrice(Number.isFinite(requestedPrice) && requestedPrice > 0
      ? Math.min(maxCatalogPrice, Math.max(minCatalogPrice, requestedPrice))
      : maxCatalogPrice);
    setUrlReady(true);
  }, [maxCatalogPrice, minCatalogPrice]);

  useEffect(() => {
    if (!urlReady) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (category) params.set("category", category);
    if (brand) params.set("brand", brand);
    if (availability !== "all") params.set("availability", availability);
    if (rating !== "all") params.set("rating", rating);
    if (sort !== "featured") params.set("sort", sort);
    if (maxPrice < maxCatalogPrice) params.set("max", String(maxPrice));
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [urlReady, search, category, brand, availability, rating, sort, maxPrice, maxCatalogPrice]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const updateParallax = () => {
      document.documentElement.style.setProperty("--hero-parallax", reduceMotion ? "0px" : `${Math.min(window.scrollY * 0.045, 24)}px`);
    };
    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    return () => window.removeEventListener("scroll", updateParallax);
  }, []);

  useEffect(() => {
    const pending = document.querySelectorAll(".reveal-on-view:not(.revealed)");
    if (!pending.length) return undefined;
    if (!("IntersectionObserver" in window)) {
      pending.forEach((element) => element.classList.add("revealed"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    pending.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [products.length, debouncedSearch, category, brand, maxPrice, availability, rating, sort]);

  const brands = useMemo(() => [...new Set(products.map((item) => item.brand).filter(Boolean))].sort(), [products]);
  const suggestions = useMemo(() => {
    if (!debouncedSearch) return [];
    return products.filter((product) => [product.name, product.category, product.brand, product.keywords].join(" ").toLowerCase().includes(debouncedSearch)).slice(0, 5);
  }, [debouncedSearch, products]);
  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const matchesSearch = !debouncedSearch || [product.name, product.category, product.brand, product.keywords].join(" ").toLowerCase().includes(debouncedSearch);
      return matchesSearch &&
        (!category || product.category === category) &&
        (!brand || product.brand === brand) &&
        Number(product.price) <= maxPrice &&
        (availability === "all" || (availability === "in" ? Number(product.stock) > 0 : Number(product.stock) < 1)) &&
        (rating === "all" || Number(product.rating) >= Number(rating));
    });
    const comparators = {
      "price-low": (a, b) => Number(a.price) - Number(b.price),
      "price-high": (a, b) => Number(b.price) - Number(a.price),
      newest: (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)),
      rated: (a, b) => Number(b.rating) - Number(a.rating),
      featured: (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
    };
    return result.sort(comparators[sort] || comparators.featured);
  }, [products, debouncedSearch, category, brand, maxPrice, availability, rating, sort]);
  const featured = products.filter((product) => product.isFeatured);
  const arrivals = products.filter((product) => product.isNew);
  const bestSellers = products.filter((product) => product.isBestSeller);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  const compareProducts = products.filter((product) => compare.includes(product.id));
  const compareSpecKeys = [...new Set(compareProducts.flatMap((product) => Object.keys(product.specs || {})))];
  const recentlyViewed = recent.map((id) => products.find((product) => product.id === id)).filter(Boolean);

  const notify = useCallback((message) => setToast(message), []);
  const addToCart = useCallback((product) => {
    if (Number(product.stock) < 1) {
      notify("This demo item is marked out of stock");
      return;
    }
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      return existing ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1 }];
    });
    setCartBouncing(true);
    window.setTimeout(() => setCartBouncing(false), 550);
    notify(`${product.name} added to your bag`);
  }, [setCart, notify]);
  const updateQuantity = (id, delta) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  const toggleWishlist = (product) => {
    const exists = wishlist.includes(product.id);
    setWishlist((items) => exists ? items.filter((id) => id !== product.id) : [...items, product.id]);
    notify(exists ? "Removed from your wishlist" : "Added to your wishlist");
  };
  const toggleCompare = (product) => {
    if (compare.includes(product.id)) {
      setCompare((ids) => ids.filter((id) => id !== product.id));
      return;
    }
    if (compare.length >= 3) { notify("Compare up to 3 products at a time"); return; }
    setCompare((ids) => [...ids, product.id]);
    notify(`${product.name} added to compare`);
  };
  const openQuickView = (product) => {
    setQuickProduct(product);
    setRecent((ids) => [product.id, ...ids.filter((id) => id !== product.id)].slice(0, 8));
  };
  const chooseCategory = (value) => {
    setCategory(value);
    setMobileOpen(false);
    window.setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 20);
  };
  const clearFilters = () => { setSearch(""); setCategory(""); setBrand(""); setAvailability("all"); setRating("all"); setMaxPrice(maxCatalogPrice); setSort("featured"); };
  const submitNewsletter = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailMessage("Please enter a valid email address."); return; }
    setEmailMessage("Thanks — this demo signup does not save or send your email.");
    setEmail("");
  };

  const cardPropsFor = (product) => ({
    onAdd: addToCart,
    onQuickView: openQuickView,
    onWishlist: toggleWishlist,
    onCompare: toggleCompare,
    wished: wishlist.includes(product.id),
    compared: compare.includes(product.id)
  });
  const runQuiz = () => {
    const match = products.filter((item) => item.category === quizCategory && Number(item.price) <= quizBudget).sort((a, b) => Number(b.rating) - Number(a.rating))[0];
    if (!match) { notify("No demo picks found in that budget. Try a higher budget."); return; }
    setModal("");
    openQuickView(match);
    notify(`A ${quizCategory.toLowerCase()} pick for your budget`);
  };

  return (
    <>
      <Navbar expand="lg" className="store-navbar sticky-top">
        <Container>
          <button className="mobile-menu icon-button d-lg-none" onClick={() => setMobileOpen(true)} aria-label="Open navigation menu"><Menu size={22} /></button>
          <Navbar.Brand href="#" className="wordmark" aria-label="iSpot home">i<span>Spot</span><sup>®</sup></Navbar.Brand>
          <div className="desktop-nav d-none d-lg-flex">
            <div className="nav-category-wrap">
              <button className="nav-link-button" aria-expanded={megaOpen} onClick={() => setMegaOpen(!megaOpen)}>Shop <ChevronDown size={14} /></button>
              {megaOpen && <div className="mega-menu" onMouseLeave={() => setMegaOpen(false)}>
                <span className="eyebrow">Explore iSpot</span>
                <div className="mega-grid">{categories.map((item) => <button key={item.name} onClick={() => { chooseCategory(item.name); setMegaOpen(false); }}>{item.name}<ArrowUpRight size={14} /></button>)}</div>
              </div>}
            </div>
            <a href="#new">New arrivals</a><a href="#brands">Brands</a>
          </div>
          <div className="nav-search d-none d-md-block">
            <Search size={17} />
            <input aria-label="Search products" placeholder="Search products" value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === "Enter") { setSearchOpen(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); } if (event.key === "Escape") setSearchOpen(false); }} />
            {search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}
            {search && searchOpen && <div className="suggestions">
              {suggestions.length ? suggestions.map((item) => <button key={item.id} onClick={() => { setSearch(item.name); setSearchOpen(false); openQuickView(item); }}><span>{item.name}</span><small>{item.category} · {item.brand}</small></button>) : <div className="suggestion-empty">No matches yet</div>}
              <button className="all-results" onClick={() => { setSearchOpen(false); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}>See all results <ArrowRight size={15} /></button>
            </div>}
          </div>
          <div className="nav-actions">
            <button className="icon-button d-none d-sm-flex" onClick={() => setWishlistOpen(true)} aria-label={`Open wishlist, ${wishlist.length} items`}><Heart size={20} />{wishlist.length > 0 && <span className="count-badge">{wishlist.length}</span>}</button>
            <button className="icon-button" onClick={() => setModal("account")} aria-label="Account"><UserRound size={20} /></button>
            <button className="icon-button" onClick={() => setCartOpen(true)} aria-label={`Open shopping bag, ${cartCount} items`}><ShoppingBag size={20} />{cartCount > 0 && <span className={`count-badge${cartBouncing ? " badge-bounce" : ""}`}>{cartCount}</span>}</button>
          </div>
        </Container>
      </Navbar>

      <Offcanvas show={mobileOpen} onHide={() => setMobileOpen(false)} placement="start" aria-label="Mobile navigation">
        <Offcanvas.Header closeButton><Offcanvas.Title className="wordmark">i<span>Spot</span></Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body>
          <div className="mobile-search"><Search size={17} /><input placeholder="Search products" aria-label="Search products" value={search} onFocus={() => setSearchOpen(true)} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onKeyDown={(event) => { if (event.key === "Enter") { setMobileOpen(false); window.setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 20); } }} /></div>
          {search && searchOpen && <div className="mobile-suggestions">{suggestions.length ? suggestions.map((item) => <button key={item.id} onClick={() => { setSearch(item.name); setSearchOpen(false); setMobileOpen(false); openQuickView(item); }}><span>{item.name}</span><small>{item.category} · {item.brand}</small></button>) : <span className="suggestion-empty">No matches yet</span>}</div>}
          <div className="mobile-menu-links">{categories.map((item) => <button key={item.name} onClick={() => chooseCategory(item.name)}>{item.name}<ArrowRight size={16} /></button>)}</div>
          <Button variant="outline-dark" className="w-100 mt-3" onClick={() => { setMobileOpen(false); setWishlistOpen(true); }}>Wishlist ({wishlist.length})</Button>
        </Offcanvas.Body>
      </Offcanvas>

      <main id="main-content">
        <section className="hero-section">
          <Container className="hero-inner">
            <div className="hero-copy reveal-on-view">
              <span className="eyebrow">Discover something great</span>
              <h1>Good things.<br /><span>Great technology.</span></h1>
              <p>Meet the devices that make more of every day. Thoughtfully picked, ready for what’s next.</p>
              <div className="hero-actions"><Button href="#shop" size="lg">Shop the collection <ArrowRight size={17} /></Button><Button variant="outline-dark" size="lg" href="#categories">Browse categories</Button></div>
              <div className="hero-note"><span className="live-dot" /> A curated demo collection inspired by iSpot Store</div>
            </div>
            <div className="hero-visual reveal-on-view">
              <div className="hero-orbit" aria-hidden="true" />
              <div className="hero-image-frame">
                <ProximityZoomImage src={products.find((item) => item.category === "Phones")?.image || photoFallback} alt="Sample phone product photography" priority sizes="(max-width: 767px) 90vw, 55vw" />
                <span className="hero-image-credit">Demo photography</span>
              </div>
              <div className="hero-sticker"><span>Find</span><strong>your<br />next.</strong><ArrowDown size={16} /></div>
            </div>
          </Container>
          <div className="hero-foot container"><span>IPHONES · MAC · ANDROID · MORE</span><span>Scroll to discover <ArrowDown size={14} /></span></div>
        </section>

        <section id="categories" className="section-space categories-section">
          <Container>
            <div className="section-heading text-center mb-5 reveal-on-view"><div className="eyebrow">A little something for everyone</div><h2 className="section-title">Explore by category.</h2><p className="text-muted mb-0">The right tech starts with what matters to you.</p></div>
            <Row className="g-3 g-lg-4">
              {categories.map((item) => {
                const Icon = iconFor(item.name);
                const sample = products.find((product) => product.category === item.name);
                return <Col xs={6} md={3} key={item.name}><button className="category-card" onClick={() => chooseCategory(item.name)}>
                  <div className="category-art">{sample ? <ProximityZoomImage src={sample.image} alt="" sizes="(max-width: 768px) 40vw, 22vw" /> : <Icon size={50} strokeWidth={1.2} />}<span className="category-arrow"><ArrowUpRight size={17} /></span></div>
                  <div className="category-meta"><strong>{item.name}</strong><span>{item.description}</span></div>
                </button></Col>;
              })}
            </Row>
          </Container>
        </section>

        <section className="feature-band">
          <Container>
            <Row className="align-items-center g-5">
              <Col md={6}><div className="feature-band-copy"><div className="eyebrow">Find your fit</div><h2 className="section-title">A little help<br />goes a long way.</h2><p>Tell us what you’re looking for. We’ll find a demo pick that fits your category and budget.</p><Button variant="dark" onClick={() => setModal("quiz")}>Find your device <ArrowRight size={17} /></Button></div></Col>
              <Col md={6}><div className="feature-band-art"><ProximityZoomImage src={products.find((item) => item.category === "Laptops")?.image || photoFallback} alt="Sample laptop product photography" sizes="(max-width: 768px) 100vw, 50vw" /><span className="image-demo-label">Demo image</span></div></Col>
            </Row>
          </Container>
        </section>

        <ScrollStory products={products} />

        <ProductRow title="Picked for you." eyebrow="A few good things" products={featured} cardPropsFor={cardPropsFor} />
        <section id="new" className="section-space new-arrivals">
          <Container>
            <div className="section-heading d-flex justify-content-between align-items-end mb-4"><div><div className="eyebrow">Just landed</div><h2 className="section-title mb-0">Fresh finds.</h2></div><a href="#shop" className="text-link">Explore all <ArrowRight size={16} /></a></div>
            <Row className="g-3 g-lg-4">
              {arrivals.slice(0, 4).map((product) => <Col key={product.id} xs={6} lg={3}><ProductCard product={product} {...cardPropsFor(product)} /></Col>)}
            </Row>
          </Container>
        </section>

        <section className="promo-section section-space">
          <Container>
            <div className="section-heading mb-4"><div className="eyebrow">More to explore</div><h2 className="section-title">Good things come in pairs.</h2></div>
            <Row className="g-3 g-lg-4">
              {banners.slice(0, 2).map((banner) => <Col md={6} key={banner.title}><button className="promo-card" onClick={() => chooseCategory(banner.category)}>
                <Image src={banner.image || photoFallback} alt={`${banner.title} demo photography`} fill sizes="(max-width: 767px) 100vw, 50vw" />
                <span className="promo-shade" /><span className="promo-copy"><span className="eyebrow">{banner.category} · Demo</span><strong>{banner.title}</strong><span>{banner.subtitle}</span><span className="promo-link">{banner.cta} <ArrowRight size={17} /></span></span>
              </button></Col>)}
              {!banners.length && <Col md={6}><div className="promo-card promo-empty"><span>Explore the collection</span></div></Col>}
            </Row>
          </Container>
        </section>

        <ProductRow title="The ones people love." eyebrow="Popular right now" products={bestSellers} cardPropsFor={cardPropsFor} />

        <section id="shop" className="section-space shop-section">
          <Container>
            <div className="shop-topline"><div><div className="eyebrow">Browse iSpot</div><h2 className="section-title mb-1">{debouncedSearch ? `Results for “${search.trim()}”` : category || "Shop all products"}</h2><p className="text-muted mb-0">{filteredProducts.length} demo products · Prices and stock are placeholders</p></div><span className="demo-data-tag"><span /> Demo data</span></div>
            <Row className="g-4 mt-2">
              <Col lg={3}>
                <div className="filter-panel">
                  <div className="filter-title"><SlidersHorizontal size={17} /> Filters <button onClick={clearFilters}>Clear all</button></div>
                  <Form.Group className="filter-group"><Form.Label>Category</Form.Label><Form.Select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item.name}>{item.name}</option>)}</Form.Select></Form.Group>
                  <Form.Group className="filter-group"><Form.Label>Brand</Form.Label><Form.Select value={brand} onChange={(event) => setBrand(event.target.value)}><option value="">All brands</option>{brands.map((name) => <option key={name}>{name}</option>)}</Form.Select></Form.Group>
                  <Form.Group className="filter-group"><Form.Label>Maximum price <strong>{formatPrice(maxPrice)}</strong></Form.Label><Form.Range min={minCatalogPrice} max={maxCatalogPrice} step={500} value={Math.max(minCatalogPrice, Math.min(maxPrice, maxCatalogPrice))} onChange={(event) => setMaxPrice(Number(event.target.value))} aria-label="Maximum price" /></Form.Group>
                  <Form.Group className="filter-group"><Form.Label>Availability</Form.Label><Form.Select value={availability} onChange={(event) => setAvailability(event.target.value)}><option value="all">Any availability</option><option value="in">In stock</option><option value="out">Out of stock</option></Form.Select></Form.Group>
                  <Form.Group className="filter-group"><Form.Label>Rating</Form.Label><Form.Select value={rating} onChange={(event) => setRating(event.target.value)}><option value="all">Any rating</option><option value="4.5">4.5 and up</option><option value="4">4.0 and up</option></Form.Select></Form.Group>
                </div>
              </Col>
              <Col lg={9}>
                <div className="shop-toolbar"><span>{filteredProducts.length} results</span><Form.Select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Sort: Featured</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="newest">Newest</option><option value="rated">Top rated</option></Form.Select></div>
                {filteredProducts.length ? <Row className="g-3 g-lg-4">{filteredProducts.map((product) => <Col xs={6} md={4} key={product.id}><ProductCard product={product} {...cardPropsFor(product)} /></Col>)}</Row>
                  : <div className="empty-results"><Search size={28} /><h3>No products found</h3><p>Try a different search or explore one of these categories.</p><div>{categories.slice(0, 4).map((item) => <Button key={item.name} variant="outline-dark" size="sm" onClick={() => { setSearch(""); setCategory(item.name); }}>{item.name}</Button>)}</div><Button variant="link" onClick={clearFilters}>Clear all filters</Button></div>}
              </Col>
            </Row>
          </Container>
        </section>

        {recentlyViewed.length > 0 && <section className="recent-section py-5"><Container><div className="d-flex align-items-center justify-content-between mb-3"><h2 className="h4 mb-0">Recently viewed</h2><div className="d-flex align-items-center gap-3"><button className="recent-clear" onClick={() => setRecent([])}>Clear</button><span className="eyebrow">Saved on this device</span></div></div><div className="recent-strip">{recentlyViewed.map((product) => <button className="recent-item" key={product.id} onClick={() => openQuickView(product)}><div className="recent-thumb"><ProximityZoomImage src={product.image || photoFallback} alt="" sizes="90px" /></div><div className="recent-info"><span>{product.name}</span><small>{formatPrice(product.price)} · Demo</small></div></button>)}</div></Container></section>}

        <section id="brands" className="brand-strip section-space">
          <Container><div className="text-center mb-4 reveal-on-view"><div className="eyebrow">Brands you'll find at iSpot</div><h2 className="section-title">Good company.</h2></div><div className="brand-list" aria-label="Brands in the demo catalog"><div className="brand-marquee-track"><div className="brand-marquee-group">{brands.map((name) => <span key={name}>{name}</span>)}</div><div className="brand-marquee-group" aria-hidden="true">{brands.map((name) => <span key={name}>{name}</span>)}</div></div></div></Container>
        </section>

        <section className="newsletter-section section-space"><Container><Row className="align-items-center g-4"><Col md={6}><div className="eyebrow">A note from iSpot</div><h2 className="section-title">The good stuff,<br />once in a while.</h2><p className="text-muted mb-0">New finds, thoughtful picks, and a little inspiration. This is a demo signup.</p></Col><Col md={6}><Form className="newsletter-form" onSubmit={submitNewsletter}><label className="visually-hidden" htmlFor="newsletter-email">Email address</label><Form.Control id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required /><Button type="submit">Sign me up <ArrowRight size={16} /></Button>{emailMessage && <small className="newsletter-message" role="status">{emailMessage}</small>}</Form></Col></Row></Container></section>
      </main>

      <footer className="site-footer"><Container><div className="footer-main"><div className="footer-brand"><a className="wordmark" href="#">i<span>Spot</span><sup>®</sup></a><p>A place for the tech you’ll love.<br /><span>Homepage concept · Demo content</span></p></div><div className="footer-column"><strong>Help & support</strong><a href="#footer-placeholder">Help center placeholder</a><a href="#footer-placeholder">Contact placeholder</a><a href="#footer-placeholder">Store information placeholder</a></div><div className="footer-column"><strong>Information</strong><a href="#footer-placeholder">Policies placeholder</a><a href="#footer-placeholder">Shipping placeholder</a><a href="#footer-placeholder">Returns placeholder</a></div><div className="footer-column"><strong>Follow along</strong><a href="#footer-placeholder">Instagram placeholder</a><a href="#footer-placeholder">Facebook placeholder</a><a href="#footer-placeholder">Social links to be replaced</a></div></div><div className="footer-bottom"><span>© iSpot · Redesign demo</span><span>Contact details and policies are placeholders, not real store information.</span><Link href="/admin/import">Admin import demo <ArrowUpRight size={14} /></Link></div></Container></footer>

      <Offcanvas show={cartOpen} onHide={() => setCartOpen(false)} placement="end">
        <Offcanvas.Header closeButton><Offcanvas.Title>Your bag <Badge bg="secondary">{cartCount}</Badge></Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body>
          {cart.length ? <><div className="drawer-items">{cart.map((item) => <div className="drawer-item" key={item.id}><div className="drawer-thumb"><ProximityZoomImage src={item.image || photoFallback} alt="" sizes="88px" /></div><div className="drawer-item-info"><strong>{item.name}</strong><small>{formatPrice(item.price)} · Demo price</small><div className="quantity-control"><button aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQuantity(item.id, -1)}><Minus size={13} /></button><span>{item.quantity}</span><button aria-label={`Increase ${item.name} quantity`} onClick={() => updateQuantity(item.id, 1)}><Plus size={13} /></button><button className="remove-item" onClick={() => setCart((items) => items.filter((product) => product.id !== item.id))}>Remove</button></div></div></div>)}</div><div className="drawer-total"><div><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div><small>Demo total. No real payment or order is processed.</small><Button className="w-100 mt-3" onClick={() => { setCartOpen(false); setModal("checkout"); }}>Continue to checkout</Button></div></> : <div className="drawer-empty"><ShoppingBag size={36} /><h3>Your bag is taking a breather.</h3><p>When you find something you love, it’ll be right here.</p><Button variant="outline-dark" onClick={() => setCartOpen(false)}>Keep exploring</Button></div>}
        </Offcanvas.Body>
      </Offcanvas>

      <Offcanvas show={wishlistOpen} onHide={() => setWishlistOpen(false)} placement="end">
        <Offcanvas.Header closeButton><Offcanvas.Title>Wishlist <Badge bg="secondary">{wishlist.length}</Badge></Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body>{wishlist.length ? <div className="drawer-items">{wishlist.map((id) => products.find((item) => item.id === id)).filter(Boolean).map((product) => <div className="drawer-item" key={product.id}><div className="drawer-thumb"><ProximityZoomImage src={product.image || photoFallback} alt="" sizes="88px" /></div><div className="drawer-item-info"><strong>{product.name}</strong><small>{formatPrice(product.price)} · Demo price</small><div className="d-flex gap-2 mt-2"><Button size="sm" onClick={() => addToCart(product)} disabled={Number(product.stock) < 1}>Add to bag</Button><Button size="sm" variant="outline-dark" onClick={() => toggleWishlist(product)}>Remove</Button></div></div></div>)}</div> : <div className="drawer-empty"><Heart size={36} /><h3>Save the things you love.</h3><p>Your wishlist is stored on this device.</p></div>}</Offcanvas.Body>
      </Offcanvas>

      <Modal show={Boolean(quickProduct)} onHide={() => setQuickProduct(null)} centered size="lg">
        {quickProduct && <>
          <Modal.Header closeButton><Modal.Title className="h5">A closer look</Modal.Title></Modal.Header>
          <Modal.Body><Row className="g-4 align-items-center">
            <Col md={6}><ProductImage product={quickProduct} /></Col>
            <Col md={6}>
              <div className="eyebrow">{quickProduct.brand} · {quickProduct.category}</div>
              <h2 className="quick-title">{quickProduct.name}</h2>
              <div className="rating mb-3"><Star size={15} fill="currentColor" /> {Number(quickProduct.rating).toFixed(1)} <span className="text-muted">({quickProduct.reviewCount} demo reviews)</span></div>
              <p>{quickProduct.description}</p>
              <div className="quick-price">{formatPrice(quickProduct.price)} <Badge className="badge-demo">Demo price</Badge></div>
              <div className="quick-specs">{Object.entries(quickProduct.specs || {}).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
              <div className="demo-note">Sample catalog content. Specs, price, inventory and reviews are placeholders.</div>
              <div className="d-flex gap-2 mt-4"><Button onClick={() => addToCart(quickProduct)} disabled={Number(quickProduct.stock) < 1}>Add to bag</Button><Button variant="outline-dark" onClick={() => toggleWishlist(quickProduct)}><Heart size={16} /> Save</Button></div>
            </Col>
          </Row></Modal.Body>
        </>}
      </Modal>

      <Modal show={modal === "account"} onHide={() => setModal("")} centered>
        <Modal.Header closeButton><Modal.Title>{accountMode === "login" ? "Welcome to iSpot" : "Create a demo account"}</Modal.Title></Modal.Header>
        <Modal.Body><p className="text-muted">This demo form checks your details locally. No account is created.</p>
          <Form onSubmit={(event) => { event.preventDefault(); setModal(""); notify(`Demo ${accountMode} submitted — no account was created`); }}>
            {accountMode === "register" && <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control type="text" required autoComplete="name" placeholder="Your name" /></Form.Group>}
            <Form.Group className="mb-3"><Form.Label>Email</Form.Label><Form.Control type="email" required autoComplete="email" placeholder="you@example.com" /></Form.Group>
            <Form.Group className="mb-3"><Form.Label>Password</Form.Label><Form.Control type="password" minLength={8} required autoComplete={accountMode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" /></Form.Group>
            <Button type="submit" className="w-100">{accountMode === "login" ? "Sign in (demo only)" : "Register (demo only)"}</Button>
          </Form>
          <p className="account-switch">{accountMode === "login" ? "New here?" : "Already have an account?"} <button onClick={() => setAccountMode(accountMode === "login" ? "register" : "login")}>{accountMode === "login" ? "Create a demo account" : "Sign in"}</button></p>
        </Modal.Body>
      </Modal>

      <Modal show={modal === "checkout"} onHide={() => setModal("")} centered>
        <Modal.Header closeButton><Modal.Title>Demo checkout</Modal.Title></Modal.Header><Modal.Body><div className="checkout-symbol"><ShoppingBag size={28} /></div><h3>No payment will be processed.</h3><p>Your cart is a local demo. This storefront does not take orders or collect payment details.</p><Button className="w-100" onClick={() => setModal("")}>Back to shopping</Button></Modal.Body>
      </Modal>

      <Modal show={modal === "quiz"} onHide={() => setModal("")} centered>
        <Modal.Header closeButton><Modal.Title>Find your device</Modal.Title></Modal.Header><Modal.Body><p className="text-muted">A quick demo recommendation, based on the category and budget you choose.</p><Form.Group className="mb-4"><Form.Label>What are you shopping for?</Form.Label><Form.Select value={quizCategory} onChange={(event) => setQuizCategory(event.target.value)}>{categories.map((item) => <option key={item.name}>{item.name}</option>)}</Form.Select></Form.Group><Form.Group className="mb-4"><Form.Label>Budget up to: <strong>{formatPrice(quizBudget)}</strong></Form.Label><Form.Range min={500} max={maxCatalogPrice} step={500} value={quizBudget} onChange={(event) => setQuizBudget(Number(event.target.value))} /></Form.Group><Button className="w-100" onClick={runQuiz}>Show me a pick <ArrowRight size={16} /></Button></Modal.Body>
      </Modal>

      {compareProducts.length > 0 && <div className="compare-tray"><div className="compare-label"><span>Compare ({compareProducts.length}/3)</span><button onClick={() => setCompare([])} aria-label="Clear compare list"><X size={15} /></button></div><div className="compare-items">{compareProducts.map((product) => <span key={product.id}>{product.name}<button onClick={() => toggleCompare(product)} aria-label={`Remove ${product.name}`}><X size={13} /></button></span>)}</div><Button size="sm" onClick={() => setModal("compare")}>Compare now</Button></div>}

      <Modal show={modal === "compare"} onHide={() => setModal("")} centered size="xl">
        <Modal.Header closeButton><Modal.Title>Side-by-side comparison <span className="demo-inline">Demo specs</span></Modal.Title></Modal.Header><Modal.Body>
          {compareProducts.length < 2 ? <div className="empty-results py-4"><h3>Add one more product</h3><p>Choose two or three items to compare their demo details.</p><Button onClick={() => setModal("")}>Keep browsing</Button></div> : <div className="compare-table-wrap"><table className="table compare-table"><thead><tr><th>Details</th>{compareProducts.map((product) => <th key={product.id}>{product.name}</th>)}</tr></thead><tbody>
            <tr><th>Category</th>{compareProducts.map((p) => <td key={p.id}>{p.category}</td>)}</tr>
            <tr><th>Brand</th>{compareProducts.map((p) => <td key={p.id}>{p.brand}</td>)}</tr>
            <tr><th>Demo price</th>{compareProducts.map((p) => <td key={p.id}>{formatPrice(p.price)}</td>)}</tr>
            <tr><th>Demo rating</th>{compareProducts.map((p) => <td key={p.id}>{p.rating} / 5</td>)}</tr>
            <tr><th>Availability</th>{compareProducts.map((p) => <td key={p.id}>{Number(p.stock) > 0 ? "In stock (demo)" : "Out of stock (demo)"}</td>)}</tr>
            {compareSpecKeys.map((spec) => <tr key={spec}><th>{spec} (demo)</th>{compareProducts.map((p) => <td key={p.id}>{p.specs?.[spec] || "—"}</td>)}</tr>)}
          </tbody></table></div>}
        </Modal.Body>
      </Modal>

      <ToastContainer position="bottom-center" className="p-3" style={{ zIndex: 1100 }}><Toast show={Boolean(toast)} onClose={() => setToast("")} delay={2600} autohide><Toast.Body className="d-flex align-items-center gap-2"><Check size={17} className="text-primary" />{toast}</Toast.Body></Toast></ToastContainer>
      <ChatWidget />
    </>
  );
}

