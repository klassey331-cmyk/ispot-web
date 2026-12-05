"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Badge, Button, Col, Container, Row } from "react-bootstrap";
import { ArrowLeft, ArrowRight, Check, Heart, Plus, ShoppingBag, Star } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCompare } from "../context/CompareContext";
import { useWishlist } from "../context/WishlistContext";
import usePersistentState from "../context/usePersistentState";
import ProximityZoomImage from "./ProximityZoomImage";

const formatPrice = (value) => `BTN ${Number(value || 0).toLocaleString("en-US")}`;

export default function ProductDetails({ product, relatedProducts }) {
  const { setCart } = useCart();
  const { compare, setCompare } = useCompare();
  const { wishlist, setWishlist } = useWishlist();
  const [recent, setRecent] = usePersistentState("ispot-recent", []);
  const isWished = wishlist.includes(product.id);
  const isCompared = compare.includes(product.id);

  useEffect(() => {
    setRecent((items) => [product.id, ...items.filter((id) => id !== product.id)].slice(0, 8));
  }, [product.id, setRecent]);

  const addToCart = () => {
    if (Number(product.stock) < 1) return;
    setCart((items) => {
      const current = items.find((item) => item.id === product.id);
      return current
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...product, quantity: 1 }];
    });
  };

  const toggleWishlist = () => {
    setWishlist((items) => isWished ? items.filter((id) => id !== product.id) : [...items, product.id]);
  };

  const toggleCompare = () => {
    if (isCompared) {
      setCompare((items) => items.filter((id) => id !== product.id));
    } else if (compare.length < 3) {
      setCompare((items) => [...items, product.id]);
    }
  };

  return (
    <main className="product-detail-page">
      <Container className="py-4 py-lg-5">
        <Link className="detail-back" href={`/?category=${encodeURIComponent(product.category)}#shop`}><ArrowLeft size={17} /> Back to {product.category}</Link>
        <Row className="g-5 align-items-start mt-2">
          <Col lg={7}>
            <div className="detail-gallery">
              <ProximityZoomImage src={product.image} alt={`${product.name} demo product photo`} sizes="(max-width: 991px) 100vw, 58vw" />
              <div className="detail-gallery-caption">Demo product image · Sample catalog photography</div>
            </div>
          </Col>
          <Col lg={5}>
            <div className="detail-copy">
              <div className="eyebrow">{product.brand} · {product.category}</div>
              <h1>{product.name}</h1>
              <p>{product.description}</p>
              <div className="detail-rating"><Star size={16} fill="currentColor" /> {Number(product.rating || 0).toFixed(1)} <span>({product.reviewCount} sample reviews)</span></div>
              <div className="detail-price">{formatPrice(product.price)} <Badge className="badge-demo">Demo price</Badge></div>
              <p className="detail-availability">{Number(product.stock) > 0 ? "In stock (demo data)" : "Out of stock (demo data)"}</p>
              <div className="detail-actions">
                <Button onClick={addToCart} disabled={Number(product.stock) < 1}><ShoppingBag size={17} /> Add to bag</Button>
                <Button variant="outline-dark" onClick={toggleWishlist}><Heart size={17} fill={isWished ? "currentColor" : "none"} /> {isWished ? "Saved" : "Save"}</Button>
                <Button variant="outline-dark" onClick={toggleCompare} disabled={!isCompared && compare.length >= 3}>{isCompared ? <Check size={16} /> : <Plus size={16} />} {isCompared ? "Added to compare" : "Compare"}</Button>
              </div>
              <div className="detail-demo-note">Demo data: price, stock, specifications, ratings and reviews are placeholders. No order or payment is processed.</div>
              <section className="detail-specs">
                <h2>Specifications <span className="demo-inline">Demo</span></h2>
                <table className="table table-sm detail-specs-table"><tbody>{Object.entries(product.specs || {}).map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table>
              </section>
            </div>
          </Col>
        </Row>
      </Container>

      {relatedProducts.length > 0 && (
        <section className="detail-related section-space">
          <Container>
            <div className="d-flex align-items-end justify-content-between mb-4"><div><div className="eyebrow">More from {product.category}</div><h2 className="section-title mb-0">Related picks.</h2></div><Link className="text-link" href={`/?category=${encodeURIComponent(product.category)}#shop`}>Shop all <ArrowRight size={16} /></Link></div>
            <Row className="g-3 g-lg-4">
              {relatedProducts.map((item) => (
                <Col xs={6} md={3} key={item.id}>
                  <Link href={`/product/${item.slug}`} className="related-product">
                    <div className="related-image"><ProximityZoomImage src={item.image} alt={`${item.name} demo product image`} sizes="(max-width: 767px) 45vw, 22vw" /></div>
                    <strong>{item.name}</strong><span>{formatPrice(item.price)} · Demo</span>
                  </Link>
                </Col>
              ))}
            </Row>
          </Container>
        </section>
      )}
    </main>
  );
}
