import { getSheetRows } from "../../../lib/data/excel";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ products: getSheetRows("Products") });
  } catch (error) {
    console.error("Unable to load product workbook:", error);
    return Response.json({ error: "Product catalog is unavailable. Run npm run seed and try again." }, { status: 500 });
  }
}
