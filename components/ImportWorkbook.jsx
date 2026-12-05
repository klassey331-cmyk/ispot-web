"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Container, Form } from "react-bootstrap";
import { ArrowLeft, FileSpreadsheet, Upload } from "lucide-react";
import * as XLSX from "xlsx";

const requiredColumns = [
  "id", "name", "slug", "category", "brand", "price", "compareAtPrice", "currency",
  "stock", "rating", "reviewCount", "image", "badges", "description", "specs",
  "keywords", "isFeatured", "isNew", "isBestSeller"
];
const requiredSheets = ["Products", "Categories", "Brands", "Banners", "FAQ", "Reviews", "Settings"];

export default function ImportWorkbook() {
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState("");
  const [isValid, setIsValid] = useState(false);
  const [file, setFile] = useState(null);
  const [token, setToken] = useState("");
  const [replacing, setReplacing] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState(false);

  const validate = async (file) => {
    setFileName(file.name);
    setFile(file);
    setStatus("");
    setStatusSuccess(false);
    setIsValid(false);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const missingSheets = requiredSheets.filter((name) => !workbook.Sheets[name]);
      if (missingSheets.length) throw new Error(`Missing workbook sheets: ${missingSheets.join(", ")}`);
      if (!workbook.Sheets.Products) throw new Error("The workbook needs a Products sheet.");
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets.Products, { header: 1 });
      const headers = (rows[0] || []).map((value) => String(value).trim());
      const missing = requiredColumns.filter((column) => !headers.includes(column));
      if (missing.length) throw new Error(`Missing Products columns: ${missing.join(", ")}`);
      if (rows.length < 2) throw new Error("The Products sheet needs at least one product row.");
      setIsValid(true);
      setStatusSuccess(true);
      setStatus(`Workbook structure looks good. Found ${rows.length - 1} product rows.`);
    } catch (error) {
      setStatusSuccess(false);
      setStatus(error instanceof Error ? error.message : "The workbook could not be validated.");
    }
  };

  const replaceWorkbook = async () => {
    if (!file || !token || replacing) return;
    setReplacing(true);
    setStatus("");
    setStatusSuccess(false);
    try {
      const body = new FormData();
      body.append("workbook", file);
      const response = await fetch("/api/admin/import", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The workbook could not be replaced.");
      setStatus(result.message);
      setStatusSuccess(true);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The workbook could not be replaced.");
    } finally {
      setReplacing(false);
    }
  };

  return (
    <main className="import-page">
      <Container>
        <Link href="/" className="import-back"><ArrowLeft size={17} /> Back to iSpot</Link>
        <section className="import-card">
          <div className="import-icon"><FileSpreadsheet size={29} /></div>
          <div className="eyebrow">Demo tool</div>
          <h1 className="section-title">Import a workbook.</h1>
          <p>Check that a replacement Excel workbook has the expected product columns. This demo validates the file in your browser and does not upload or replace catalog data.</p>
          <label className="upload-target">
            <Upload size={23} />
            <strong>{fileName || "Choose an .xlsx workbook"}</strong>
            <span>Products sheet · {requiredColumns.length} required columns</span>
            <input type="file" accept=".xlsx,.xls" aria-label="Choose an Excel workbook" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) validate(file);
            }} />
          </label>
          <Form.Group className="mt-3">
            <Form.Label>Import token</Form.Label>
            <Form.Control type="password" autoComplete="current-password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Server ADMIN_IMPORT_TOKEN" />
          </Form.Group>
          <Button className="mt-3" disabled={!isValid || !token || replacing} onClick={replaceWorkbook}>
            {replacing ? "Replacing workbook…" : "Validate and replace demo workbook"}
          </Button>
          {status && <div className={`import-status ${statusSuccess ? "valid" : "invalid"}`} role="status">{status}</div>}
          <Button href="/api/products" variant="outline-dark" className="mt-4">View current demo catalog</Button>
          <div className="import-footnote">Replacement requires ADMIN_IMPORT_TOKEN and a writable Node.js server. Serverless deployments may have read-only, temporary storage; use a database-backed import flow for production.</div>
        </section>
      </Container>
    </main>
  );
}
