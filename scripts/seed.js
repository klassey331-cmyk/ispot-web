const fs = require("node:fs");
const path = require("node:path");
const XLSX = require("xlsx");

const categories = [
  ["Phones", "Smartphones for every kind of day", "Smartphone"],
  ["Laptops", "Powerful tools for work and play", "Laptop"],
  ["Tablets", "Big ideas, beautifully portable", "Tablet"],
  ["Audio", "Sound that moves with you", "Headphones"],
  ["Wearables", "A little more connected", "Smart Watch"],
  ["Gaming", "Level up your setup", "Game Controller"],
  ["Accessories", "The finishing touches", "Charger"],
  ["Smart home", "Thoughtful tech for your space", "Smart Speaker"]
].map(([name, description, imageLabel]) => ({ name, description, imageLabel }));

const brands = ["Apple", "Samsung", "Infinix", "REDMAGIC", "WiWU"];
const photos = {
  Phones: "photo-1592750475338-74b7b21085ab",
  Laptops: "photo-1496181133206-80ce9b88a853",
  Tablets: "photo-1544244015-0df4b3ffc6b0",
  Audio: "photo-1505740420928-5e560c06d30e",
  Wearables: "photo-1523275335684-37898b6baf30",
  Gaming: "photo-1593305841991-05c297ba4575",
  Accessories: "photo-1583394838336-acd977736f90",
  "Smart home": "photo-1558089687-f282ffcbc126"
};
const models = {
  Phones: ["iPhone 17", "iPhone 17 Pro", "Galaxy A17 5G", "Galaxy M06 5G", "Infinix Note 60 Pro", "Infinix GT 50 Pro", "Galaxy S-series phone", "iPhone Air", "Infinix Hot series phone", "REDMAGIC gaming phone"],
  Laptops: ["MacBook Air 13-inch", "MacBook Pro 14-inch", "MacBook Air 15-inch", "Galaxy Book", "Infinix INBook X", "Mac mini", "MacBook Pro 16-inch", "Galaxy Book Pro", "Infinix INBook Air", "Apple Mac Studio"],
  Tablets: ["iPad Air", "iPad mini", "iPad Pro 11-inch", "Galaxy Tab S", "Galaxy Tab A", "iPad 11-inch", "iPad Pro 13-inch", "Galaxy Tab FE", "Infinix XPad", "WiWU tablet case bundle"],
  Audio: ["AirPods Pro", "AirPods 4", "Galaxy Buds", "WiWU TWS Earbuds", "REDMAGIC Gaming Earbuds", "WiWU ANC Headphones", "Beats Studio Buds", "Galaxy Buds FE", "WiWU Open-Ear Audio", "Apple EarPods USB-C"],
  Wearables: ["Apple Watch Series", "Apple Watch SE", "Galaxy Watch", "Galaxy Fit", "WiWU Smart Watch", "Apple Watch Ultra", "Galaxy Watch Classic", "Apple Watch Sport Band", "WiWU Fitness Band", "Samsung Galaxy Ring"],
  Gaming: ["REDMAGIC Gaming Phone", "REDMAGIC Cyber Gamepad", "REDMAGIC Shadow Blade", "Galaxy Gaming Bundle", "Infinix GT Gaming Kit", "WiWU Mobile Controller", "REDMAGIC Gaming Tablet", "WiWU Wireless Gamepad", "Samsung Gaming Monitor", "Infinix Gaming Headset"],
  Accessories: ["WiWU USB-C Hub", "REDMAGIC 150W GaN Charger", "WiWU Wireless Charger", "Apple USB-C Power Adapter", "WiWU Protective Case", "REDMAGIC Cooling Fan", "Apple MagSafe Charger", "WiWU Laptop Stand", "Samsung USB-C Cable", "Infinix Power Bank"],
  "Smart home": ["Samsung Smart Monitor", "Samsung SmartThings Hub", "WiWU Desk Lamp", "WiWU Desktop Fan", "Samsung Smart Display", "WiWU Air Purifier", "Samsung Smart TV", "WiWU Smart Plug", "Samsung Smart Speaker", "WiWU Home Camera"]
};
const prices = {
  Phones: 14500, Laptops: 56500, Tablets: 17500, Audio: 2100,
  Wearables: 7800, Gaming: 5200, Accessories: 799, "Smart home": 3900
};
const sampleSpecs = {
  Phones: { Display: "6.7-inch (demo)", Camera: "50 MP (demo)", Battery: "5,000 mAh (demo)" },
  Laptops: { Display: "14-inch (demo)", Memory: "16 GB (demo)", Storage: "512 GB (demo)" },
  Tablets: { Display: "11-inch (demo)", Storage: "256 GB (demo)", Connectivity: "Wi-Fi (demo)" },
  Audio: { Connection: "Bluetooth (demo)", "Noise control": "Active (demo)", Battery: "Up to 30 hr (demo)" },
  Wearables: { Display: "1.8-inch (demo)", Compatibility: "iOS / Android (demo)", "Health features": "Placeholder" },
  Gaming: { Platform: "Mobile / PC (demo)", Connection: "Wireless (demo)", Controls: "Dual trigger (demo)" },
  Accessories: { Connector: "USB-C (demo)", Power: "Up to 100W (demo)", Compatibility: "Universal (demo)" },
  "Smart home": { Connectivity: "Wi-Fi (demo)", Control: "App / voice (demo)", Setup: "Placeholder" }
};
const productColumns = [
  "id", "name", "slug", "category", "brand", "price", "compareAtPrice", "currency",
  "stock", "rating", "reviewCount", "image", "badges", "description", "specs",
  "keywords", "isFeatured", "isNew", "isBestSeller"
];

const products = categories.flatMap((category, categoryIndex) =>
  models[category.name].map((model, modelIndex) => {
    const brand = model.toLowerCase().includes("infinix") ? "Infinix"
      : model.toLowerCase().includes("redmagic") ? "REDMAGIC"
      : model.toLowerCase().includes("wiwu") ? "WiWU"
      : model.toLowerCase().includes("galaxy") || model.toLowerCase().includes("samsung") ? "Samsung"
      : "Apple";
    const price = prices[category.name] + modelIndex * (categoryIndex === 6 ? 350 : 3200);
    const id = `${category.name.toLowerCase().replace(/\W/g, "-")}-${modelIndex + 1}`;
    return {
      id,
      name: model,
      slug: id,
      category: category.name,
      brand,
      price,
      compareAtPrice: modelIndex % 3 === 0 ? Math.round(price * 1.12) : "",
      currency: "BTN",
      stock: (categoryIndex + modelIndex) % 7 === 0 ? 0 : 1 + ((categoryIndex * 3 + modelIndex) % 8),
      rating: Number((4.1 + ((categoryIndex + modelIndex) % 9) / 10).toFixed(1)),
      reviewCount: 18 + categoryIndex * 7 + modelIndex * 13,
      image: `https://images.unsplash.com/${photos[category.name]}?auto=format&fit=crop&w=900&q=82`,
      badges: modelIndex === 0 ? "New" : (modelIndex === 2 ? "Popular" : ""),
      description: `A demo ${category.name.toLowerCase()} selection inspired by the products and categories featured on iSpot. Product specifications and pricing are placeholders.`,
      specs: JSON.stringify(sampleSpecs[category.name]),
      keywords: `${model} ${brand} ${category.name} demo tech`,
      isFeatured: modelIndex < 3,
      isNew: modelIndex === 0 || modelIndex === 4,
      isBestSeller: modelIndex === 1 || modelIndex === 3
    };
  })
);

const bannerRows = [
  { title: "A fresh perspective.", subtitle: "Explore the latest in personal technology.", category: "Phones", image: `https://images.unsplash.com/${photos.Phones}?auto=format&fit=crop&w=1200&q=85`, cta: "Explore phones" },
  { title: "Make room for ideas.", subtitle: "Thoughtful tools for every workspace.", category: "Laptops", image: `https://images.unsplash.com/${photos.Laptops}?auto=format&fit=crop&w=1200&q=85`, cta: "Explore computers" }
];
const workbook = XLSX.utils.book_new();
const addSheet = (name, rows, header) =>
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows, header ? { header } : undefined), name);
addSheet("Products", products, productColumns);
addSheet("Categories", categories);
addSheet("Brands", brands.map((name) => ({ name })));
addSheet("Banners", bannerRows);
addSheet("FAQ", [
  { question: "Can I place an order?", answer: "No. Checkout is a demo and does not create an order or process payment.", label: "Demo FAQ" },
  { question: "Are the prices and availability real?", answer: "No. Prices, stock and product details are sample placeholders.", label: "Demo FAQ" },
  { question: "Can I track a real order here?", answer: "No. Order tracking is not connected in this demo.", label: "Demo FAQ" }
]);
addSheet("Reviews", products.slice(0, 12).map((product, index) => ({
  productId: product.id,
  author: `Sample customer ${index + 1}`,
  rating: product.rating,
  title: "Sample review",
  body: "This review is placeholder content created for the storefront demo.",
  label: "Sample review"
})));
addSheet("Settings", [
  { key: "currency", value: "BTN" },
  { key: "catalogMode", value: "Demo data — all prices, inventory and reviews are placeholders." },
  { key: "reviewNotice", value: "Reviews in this workbook are sample review placeholders." }
]);

const output = path.join(__dirname, "..", "data", "ispot.xlsx");
fs.mkdirSync(path.dirname(output), { recursive: true });
XLSX.writeFile(workbook, output);
console.log(`Created ${products.length} demo products in ${output}`);
