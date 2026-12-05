import { notFound } from "next/navigation";
import { getSheetRows } from "../../../lib/data/excel";
import ProductDetails from "../../../components/ProductDetails";
import type { Product } from "../../../lib/data/excel";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getSheetRows("Products").find((item: Product) => item.slug === slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: `${product.name} by ${product.brand}. Demo catalog listing; price and details are placeholders.`,
    openGraph: {
      title: `${product.name} | iSpot`,
      description: "Demo product listing. Price and product details are placeholders.",
      images: product.image ? [product.image] : []
    }
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = getSheetRows("Products");
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const relatedProducts = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return <ProductDetails product={product} relatedProducts={relatedProducts} />;
}
