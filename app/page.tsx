import Storefront from "../components/Storefront";
import { getSheetRows } from "../lib/data/excel";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getSheetRows("Products");
  const categories = getSheetRows("Categories");
  const banners = getSheetRows("Banners");

  return (
    <Storefront
      initialProducts={products}
      initialCategories={categories}
      initialBanners={banners}
    />
  );
}
