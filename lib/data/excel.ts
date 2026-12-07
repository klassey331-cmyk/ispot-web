import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  compareAtPrice: number | null;
  currency: "BTN";
  stock: number;
  rating: number;
  reviewCount: number;
  image: string;
  badges: string;
  description: string;
  specs: Record<string, string>;
  keywords: string;
  isFeatured: boolean;
  isNew: boolean;
  isBestSeller: boolean;
}

export interface CategoryRow {
  name: string;
  description: string;
  imageLabel: string;
}

export interface BannerRow {
  title: string;
  subtitle: string;
  category: string;
  image: string;
  cta: string;
}

type WorkbookRow = Record<string, unknown>;

const PRODUCT_IMAGE_URL =
  "https://i.pinimg.com/736x/a8/af/49/a8af496d1203c4d415c1ea676a8542b2.jpg";

let workbookCache: XLSX.WorkBook | undefined;
let workbookModifiedAt: number | undefined;

function getWorkbook() {
  const filePath = path.join(process.cwd(), "data", "ispot.xlsx");
  const modifiedAt = fs.statSync(filePath).mtimeMs;
  if (!workbookCache || modifiedAt !== workbookModifiedAt) {
    const workbookBuffer = fs.readFileSync(filePath);
    workbookCache = XLSX.read(workbookBuffer, { type: "buffer" });
    workbookModifiedAt = modifiedAt;
  }
  return workbookCache;
}

function asNumber(value: unknown, field: string, productId: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Product ${productId} has an invalid ${field}.`);
  }
  return parsed;
}

function asBoolean(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "TRUE" || value === "true";
}

export function getSheetRows(sheetName: "Products"): Product[];
export function getSheetRows(sheetName: "Categories"): CategoryRow[];
export function getSheetRows(sheetName: "Banners"): BannerRow[];
export function getSheetRows(sheetName: string): WorkbookRow[];
export function getSheetRows(sheetName: string): Product[] | CategoryRow[] | BannerRow[] | WorkbookRow[] {
  const workbook = getWorkbook();
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Missing workbook sheet: ${sheetName}`);
  const rows = XLSX.utils.sheet_to_json<WorkbookRow>(sheet, { defval: "" });
  if (sheetName !== "Products") return rows;

  return rows.map((row): Product => {
    let specs = row.specs;
    if (typeof specs === "string") {
      try {
        specs = JSON.parse(specs);
      } catch (error) {
        const detail = error instanceof Error ? error.message : "invalid JSON";
        throw new Error(`Invalid specs JSON for product ${row.id}: ${detail}`);
      }
    }
    if (!specs || typeof specs !== "object" || Array.isArray(specs)) {
      throw new Error(`Product ${row.id} must have a specs object.`);
    }
    const id = String(row.id ?? "");
    if (!id || !row.name || !row.slug) {
      throw new Error(`Product row is missing an id, name, or slug.`);
    }
    const currency = String(row.currency ?? "");
    if (currency !== "BTN") {
      throw new Error(`Product ${id} must use BTN currency.`);
    }
    const normalizedSpecs = Object.fromEntries(
      Object.entries(specs).map(([key, value]) => [key, String(value)])
    );

    return {
      id,
      name: String(row.name),
      slug: String(row.slug),
      category: String(row.category ?? ""),
      brand: String(row.brand ?? ""),
      price: asNumber(row.price, "price", id),
      compareAtPrice: row.compareAtPrice === "" ? null : asNumber(row.compareAtPrice, "compare-at price", id),
      currency: "BTN",
      stock: asNumber(row.stock, "stock count", id),
      rating: asNumber(row.rating, "rating", id),
      reviewCount: asNumber(row.reviewCount, "review count", id),
      image: PRODUCT_IMAGE_URL,
      badges: String(row.badges ?? ""),
      description: String(row.description ?? ""),
      specs: normalizedSpecs,
      keywords: String(row.keywords ?? ""),
      isFeatured: asBoolean(row.isFeatured),
      isNew: asBoolean(row.isNew),
      isBestSeller: asBoolean(row.isBestSeller)
    };
  });
}
