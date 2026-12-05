import { timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";

export const runtime = "nodejs";
export const maxDuration = 15;

const requiredColumns = [
  "id", "name", "slug", "category", "brand", "price", "compareAtPrice", "currency",
  "stock", "rating", "reviewCount", "image", "badges", "description", "specs",
  "keywords", "isFeatured", "isNew", "isBestSeller"
];
const requiredSheets = ["Products", "Categories", "Brands", "Banners", "FAQ", "Reviews", "Settings"];
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function isAuthorized(request) {
  const expected = process.env.ADMIN_IMPORT_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  if (!expected || !supplied) return false;
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

function validateWorkbook(buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const missingSheets = requiredSheets.filter((name) => !workbook.Sheets[name]);
  if (missingSheets.length) throw new Error(`Missing workbook sheets: ${missingSheets.join(", ")}`);

  const productsSheet = workbook.Sheets.Products;
  const rows = XLSX.utils.sheet_to_json(productsSheet, { defval: "" });
  const headers = XLSX.utils.sheet_to_json(productsSheet, { header: 1 })[0] || [];
  const missingColumns = requiredColumns.filter((column) => !headers.includes(column));
  if (missingColumns.length) throw new Error(`Missing Products columns: ${missingColumns.join(", ")}`);
  if (!rows.length) throw new Error("The Products sheet needs at least one product.");

  for (const [index, product] of rows.entries()) {
    if (product.currency !== "BTN") throw new Error(`Product row ${index + 2} must use BTN currency.`);
    if (!product.id || !product.slug || !product.name) throw new Error(`Product row ${index + 2} needs an id, slug and name.`);
    let specs = product.specs;
    if (typeof specs === "string") {
      try {
        specs = JSON.parse(specs);
      } catch {
        throw new Error(`Product row ${index + 2} has invalid specs JSON.`);
      }
    }
    if (!specs || typeof specs !== "object" || Array.isArray(specs)) {
      throw new Error(`Product row ${index + 2} needs a specs object.`);
    }
  }
}

export async function POST(request) {
  if (!process.env.ADMIN_IMPORT_TOKEN) {
    return Response.json({ error: "Workbook replacement is disabled. Configure ADMIN_IMPORT_TOKEN on a writable demo server." }, { status: 503 });
  }
  if (!isAuthorized(request)) {
    return Response.json({ error: "The import token is invalid." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_FILE_BYTES + 64 * 1024) {
    return Response.json({ error: "Workbook file must be smaller than 10 MB." }, { status: 413 });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Upload a valid Excel workbook." }, { status: 400 });
  }
  const file = formData.get("workbook");
  if (!file || typeof file.arrayBuffer !== "function") {
    return Response.json({ error: "Choose an Excel workbook to import." }, { status: 400 });
  }
  if (file.size < 1 || file.size > MAX_FILE_BYTES) {
    return Response.json({ error: "Workbook file must be smaller than 10 MB." }, { status: 413 });
  }

  let buffer;
  try {
    buffer = Buffer.from(await file.arrayBuffer());
    validateWorkbook(buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The workbook could not be validated.";
    return Response.json({ error: message }, { status: 400 });
  }

  const destination = path.join(process.cwd(), "data", "ispot.xlsx");
  const temporary = `${destination}.${process.pid}.${Date.now()}.tmp`;
  try {
    await fs.writeFile(temporary, buffer, { flag: "wx" });
    await fs.rename(temporary, destination);
    return Response.json({ message: "The demo workbook was validated and replaced." });
  } catch (error) {
    try {
      await fs.unlink(temporary);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") console.error("Could not remove temporary workbook:", cleanupError);
    }
    console.error("Could not replace the demo workbook:", error);
    return Response.json({ error: "The workbook was valid but could not be saved on this server." }, { status: 500 });
  }
}
