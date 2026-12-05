"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Trash2, X } from "lucide-react";

const quickReplies = [
  "Find a phone under BTN 50,000",
  "Compare laptops",
  "Track my order (demo)",
  "Talk to support (demo)"
];
const welcomeMessage = {
  role: "assistant",
  text: "Hi, I’m the iSpot demo assistant. I can help you explore sample products."
};

function readHistory() {
  try {
    const saved = window.sessionStorage.getItem("ispot-chat-history");
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.slice(-30) : [];
  } catch (error) {
    console.error("Could not read the demo chat history:", error);
    return [];
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    setMessages((history) => {
      const saved = readHistory();
      return saved.length ? saved : history;
    });
  }, []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem("ispot-chat-history", JSON.stringify(messages.slice(-30)));
    } catch (error) {
      console.error("Could not save the demo chat history:", error);
    }
  }, [messages]);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open, sending]);

  const sendMessage = async (text) => {
    const value = text.trim();
    if (!value || sending) return;
    const nextMessages = [...messages, { role: "user", text: value }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The demo assistant is temporarily unavailable.");
      setMessages((current) => [...current, {
        role: "assistant",
        text: result.reply,
        products: result.products || []
      }]);
    } catch (error) {
      setMessages((current) => [...current, {
        role: "assistant",
        text: error instanceof Error ? error.message : "The demo assistant is temporarily unavailable."
      }]);
    } finally {
      setSending(false);
    }
  };

  const clearHistory = () => {
    setMessages([welcomeMessage]);
    try {
      window.sessionStorage.removeItem("ispot-chat-history");
    } catch (error) {
      console.error("Could not clear the demo chat history:", error);
    }
  };

  return (
    <>
      {open && (
        <section className="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title">
          <header className="chat-header">
            <div><strong id="chat-title">Demo assistant</strong><small>Answers based on sample catalog data</small></div>
            <div className="chat-header-actions">
              <button type="button" aria-label="Clear chat" onClick={clearHistory}><Trash2 size={17} /></button>
              <button type="button" aria-label="Close chat" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
          </header>
          <div className="chat-messages" ref={listRef} aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${index}-${message.text}`}>
                <p>{message.text}</p>
                {message.products?.length > 0 && (
                  <div className="chat-product-list">
                    {message.products.map((product) => (
                      <Link key={product.id} href={`/product/${product.slug}`} onClick={() => setOpen(false)}>
                        <strong>{product.name}</strong>
                        <span>{product.brand} · {product.category}</span>
                        <small>BTN {Number(product.price).toLocaleString("en-US")} · Demo price</small>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && <p className="chat-typing" role="status">Finding a helpful answer…</p>}
          </div>
          {messages.length <= 1 && <div className="chat-quick-replies">{quickReplies.map((reply) => <button key={reply} type="button" onClick={() => sendMessage(reply)}>{reply}</button>)}</div>}
          <form className="chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
            <label className="visually-hidden" htmlFor="chat-message">Message the demo assistant</label>
            <input id="chat-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={500} placeholder="Ask about demo products…" />
            <button type="submit" disabled={sending || !input.trim()} aria-label="Send message"><Send size={17} /></button>
          </form>
        </section>
      )}
      <button className="chat-launcher" type="button" aria-label={open ? "Close demo assistant" : "Open demo assistant"} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        <span>Demo assistant</span>
      </button>
    </>
  );
}
