import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

let workbookCache;
let workbookModifiedAt;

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

export function getSheetRows(sheetName) {
  const workbook = getWorkbook();
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Missing workbook sheet: ${sheetName}`);
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  if (sheetName !== "Products") return rows;
  return rows.map((row) => {
    let specs = row.specs;
    if (typeof specs === "string") {
      try {
        specs = JSON.parse(specs);
      } catch (error) {
        throw new Error(`Invalid specs JSON for product ${row.id}: ${error.message}`);
      }
    }
    if (!specs || typeof specs !== "object" || Array.isArray(specs)) {
      throw new Error(`Product ${row.id} must have a specs object.`);
    }
    return { ...row, specs };
  });
}
