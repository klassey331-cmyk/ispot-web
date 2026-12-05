import { getSheetRows } from "../../../lib/data/excel";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ banners: getSheetRows("Banners") });
  } catch (error) {
    console.error("Unable to load banner workbook:", error);
    return Response.json({ error: "Promotional content is unavailable. Run npm run seed and try again." }, { status: 500 });
  }
}
