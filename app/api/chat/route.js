import { getSheetRows } from "../../../lib/data/excel";

export const runtime = "nodejs";

const requestsByIp = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

function isRateLimited(ip) {
  const now = Date.now();
  if (requestsByIp.size > 1_000) {
    for (const [knownIp, knownTimes] of requestsByIp) {
      const recentTimes = knownTimes.filter((time) => now - time < WINDOW_MS);
      if (recentTimes.length) requestsByIp.set(knownIp, recentTimes);
      else requestsByIp.delete(knownIp);
    }
  }
  if (!requestsByIp.has(ip) && requestsByIp.size >= 5_000) return true;
  const timestamps = (requestsByIp.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS) {
    requestsByIp.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestsByIp.set(ip, timestamps);
  return false;
}

function safeText(value, maxLength = 180) {
  return String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, maxLength);
}

function getBudget(message) {
  const match = message.match(/(?:btn\s*)?([\d,]+)\s*(k)?/i);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(amount) ? amount * (match[2] ? 1000 : 1) : null;
}

async function getOptionalLlmReply(message, products) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (process.env.CHAT_LLM_ENABLED !== "true" || !apiKey) return null;

  const compactProducts = products.map(({ name, category, brand, price }) => ({
    name,
    category,
    brand,
    price: `BTN ${Number(price).toLocaleString("en-US")} (demo)`
  }));
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.CHAT_LLM_MODEL || "gpt-4.1-mini",
        instructions: "You are the iSpot Demo assistant. Use only the supplied sample product context. Never claim product, price, stock, delivery, order tracking, policies, contact details, or support information is real. For policies, delivery, account or order questions, say this is a demo placeholder. Keep the answer concise.",
        input: JSON.stringify({ message, sampleProducts: compactProducts })
      }),
      signal: AbortSignal.timeout(8_000)
    });
    if (!response.ok) {
      console.error("Optional demo chat model request failed:", response.status);
      return null;
    }
    const result = await response.json();
    return safeText(result.output_text, 900).trim() || null;
  } catch (error) {
    console.error("Optional demo chat model request failed:", error);
    return null;
  }
}

export async function POST(request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = safeText(forwardedFor?.split(",")[0] || "unknown", 80);
  if (isRateLimited(ip)) {
    return Response.json({ error: "Please wait a moment before sending another message." }, { status: 429 });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send a valid chat message." }, { status: 400 });
  }

  if (typeof payload?.message !== "string" || payload.message.trim().length < 1 || payload.message.length > 500) {
    return Response.json({ error: "Messages must be between 1 and 500 characters." }, { status: 400 });
  }

  const message = payload.message.trim();
  const normalized = message.toLowerCase();
  if (/\b(order|track|delivery|shipping|return|refund|policy|contact|support)\b/.test(normalized)) {
    let faqRows;
    try {
      faqRows = getSheetRows("FAQ");
    } catch (error) {
      console.error("Demo chat FAQ lookup failed:", error);
      return Response.json({ error: "The demo FAQ is unavailable right now." }, { status: 500 });
    }
    const faq = faqRows.find((row) => {
      const question = String(row.question || "").toLowerCase();
      return (/\b(order|track)\b/.test(normalized) && /\b(order|track)\b/.test(question))
        || (/\b(checkout|payment)\b/.test(normalized) && /\b(order|payment)\b/.test(question));
    });
    return Response.json({
      reply: safeText(faq?.answer || "Order tracking, support contacts, delivery information, and store policies are placeholders in this demo. I can only help explore the sample product catalog.", 500)
    });
  }

  try {
    const products = getSheetRows("Products");
    const budget = getBudget(normalized);
    const categoryHint = /\b(laptop|computer|macbook)\b/.test(normalized) ? "Laptops"
      : /\b(phone|mobile|iphone|smartphone)\b/.test(normalized) ? "Phones"
      : null;
    const searchTerms = normalized.split(/[^a-z0-9]+/).filter((term) => term.length > 2 && !["under", "compare", "find", "show", "want", "with", "demo"].includes(term));
    const results = products
      .filter((product) => !categoryHint || product.category === categoryHint)
      .filter((product) => budget === null || Number(product.price) <= budget)
      .map((product) => {
        const searchable = `${product.name} ${product.category} ${product.brand} ${product.keywords}`.toLowerCase();
        const matches = searchTerms.reduce((score, term) => score + (searchable.includes(term) ? 1 : 0), 0);
        return { product, matches };
      })
      .filter(({ matches }) => categoryHint || budget !== null || matches > 0)
      .sort((a, b) => b.matches - a.matches || Number(b.product.rating) - Number(a.product.rating))
      .slice(0, 4)
      .map(({ product }) => ({
        id: safeText(product.id, 80),
        slug: safeText(product.slug, 120),
        name: safeText(product.name),
        brand: safeText(product.brand, 80),
        category: safeText(product.category, 80),
        price: Number(product.price)
      }));

    if (results.length) {
      const llmReply = await getOptionalLlmReply(message, results);
      return Response.json({
        reply: llmReply || `Here are ${results.length} sample ${categoryHint ? categoryHint.toLowerCase() : "catalog"} ${results.length === 1 ? "pick" : "picks"}. Prices and product details are demo placeholders.`,
        products: results
      });
    }

    return Response.json({
      reply: "I couldn’t find a matching item in the sample catalog. Try a category such as phones or laptops, or ask for products under a BTN budget."
    });
  } catch (error) {
    console.error("Demo chat catalog lookup failed:", error);
    return Response.json({ error: "The sample product catalog is unavailable right now." }, { status: 500 });
  }
}
