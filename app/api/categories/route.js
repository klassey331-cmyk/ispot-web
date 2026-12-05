import { getSheetRows } from "../../../lib/data/excel";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ categories: getSheetRows("Categories") });
  } catch (error) {
    console.error("Unable to load category workbook:", error);
    return Response.json({ error: "Categories are unavailable. Run npm run seed and try again." }, { status: 500 });
  }
}
