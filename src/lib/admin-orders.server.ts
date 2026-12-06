import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

// Owner-only page listing the orders saved on this server. Protected by ADMIN_PASSWORD (set in Hostinger).
const COOKIE = "admin_orders";
const MAX_FAILS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const fails = new Map<string, { n: number; first: number }>();

const esc = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const sign = (password: string) => createHmac("sha256", password).update("bismillah-admin-orders-v1").digest("hex");
const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const htmlHeaders = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

const css =
  'body{font-family:system-ui,sans-serif;margin:0;background:#f4f5f7;color:#111}main{max-width:760px;margin:0 auto;padding:16px}h1{font-size:20px}.card{background:#fff;border:1px solid #dde;border-radius:10px;padding:12px 14px;margin:10px 0}.t{color:#666;font-size:12px}.row{margin:3px 0;font-size:14px}.k{color:#666}input,button{font:inherit;padding:10px;border-radius:8px;border:1px solid #bbb}button{background:#111;color:#fff;cursor:pointer}a{color:#0a58ca}.top{display:flex;justify-content:space-between;align-items:center;gap:8px}';

const page = (title: string, body: string, status = 200) =>
  new Response(
    '<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' +
      esc(title) +
      "</title><style>" +
      css +
      "</style></head><body>" +
      body +
      "</body></html>",
    { status, headers: htmlHeaders },
  );

const loginForm = (message: string) =>
  "<main><h1>অর্ডার পাতা</h1>" +
  (message ? '<p style="color:#b00020">' + esc(message) + "</p>" : "") +
  '<form method="post"><input type="password" name="password" placeholder="পাসওয়ার্ড" autocomplete="current-password" required> <button type="submit">ঢুকুন</button></form></main>';

const disabledPage = () =>
  page("অর্ডার পাতা", "<main><h1>অর্ডার পাতা বন্ধ আছে</h1><p>Hostinger-এ ADMIN_PASSWORD সেট করলে এই পাতা চালু হবে।</p></main>", 503);

function isAuthed(request: Request, password: string): boolean {
  const cookie = request.headers.get("cookie") ?? "";
  for (const part of cookie.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === COOKIE) return same(part.slice(i + 1).trim(), sign(password));
  }
  return false;
}

type Saved = {
  at?: string;
  orderId?: string;
  name?: string;
  phone?: string;
  district?: string;
  upazila?: string;
  address?: string;
  note?: string;
};

async function loadOrders(): Promise<{ orders: Saved[]; missing: boolean }> {
  const dir = process.env["ORDERS_DIR"] ?? join(homedir(), "orders-backup");
  let raw: string;
  try {
    raw = await readFile(join(dir, "orders.log"), "utf8");
  } catch {
    return { orders: [], missing: true };
  }
  const seen = new Set<string>();
  const orders: Saved[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    try {
      const o = JSON.parse(line) as Saved;
      const id = String(o.orderId ?? "");
      if (id && seen.has(id)) continue;
      if (id) seen.add(id);
      orders.push(o);
    } catch {
      /* skip a damaged line */
    }
  }
  return { orders: orders.reverse(), missing: false };
}

const when = (at?: string) => new Date(at ?? "").toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: true });

const row = (k: string, v: unknown) => '<div class="row"><span class="k">' + k + ": </span>" + esc(v || "—") + "</div>";

function card(o: Saved): string {
  const phone = esc(o.phone);
  return (
    '<div class="card"><div class="t">' +
    esc(when(o.at)) +
    "</div>" +
    row("নাম", o.name) +
    '<div class="row"><span class="k">মোবাইল: </span><a href="tel:' +
    phone +
    '">' +
    phone +
    "</a></div>" +
    row("জেলা", o.district) +
    row("থানা/উপজেলা", o.upazila) +
    row("ঠিকানা", o.address) +
    (o.note ? row("নোট", o.note) : "") +
    "</div>"
  );
}

async function ordersPage(): Promise<Response> {
  const { orders, missing } = await loadOrders();
  const list = missing ? "<p>এখনো কোনো অর্ডার সেভ হয়নি।</p>" : orders.slice(0, 500).map(card).join("");
  return page(
    "অর্ডার তালিকা",
    '<main><div class="top"><h1>অর্ডার তালিকা (' +
      orders.length +
      ')</h1><form method="post"><input type="hidden" name="logout" value="1"><button type="submit">বের হই</button></form></div><p class="t">সবচেয়ে নতুন আগে। টেলিগ্রামে না গেলেও অর্ডার এখানে জমা থাকে।</p>' +
      list +
      "</main>",
  );
}

export async function handleGet(request: Request): Promise<Response> {
  const password = process.env["ADMIN_PASSWORD"];
  if (!password) return disabledPage();
  if (!isAuthed(request, password)) return page("অর্ডার পাতা", loginForm(""));
  return ordersPage();
}

export async function handlePost(request: Request, ip: string): Promise<Response> {
  const password = process.env["ADMIN_PASSWORD"];
  if (!password) return disabledPage();
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return page("অর্ডার পাতা", loginForm("আবার চেষ্টা করুন।"), 400);
  }
  if (form.get("logout")) {
    return new Response(null, {
      status: 303,
      headers: { Location: "/admin-orders", "Set-Cookie": COOKIE + "=; HttpOnly; Secure; SameSite=Strict; Path=/admin-orders; Max-Age=0" },
    });
  }
  const now = Date.now();
  const f = fails.get(ip);
  if (f && now - f.first < WINDOW_MS && f.n >= MAX_FAILS) {
    return page("অর্ডার পাতা", loginForm("অনেকবার ভুল হয়েছে। কিছুক্ষণ পরে চেষ্টা করুন।"), 429);
  }
  const given = String(form.get("password") ?? "");
  if (!same(sign(given), sign(password))) {
    fails.set(ip, f && now - f.first < WINDOW_MS ? { n: f.n + 1, first: f.first } : { n: 1, first: now });
    return page("অর্ডার পাতা", loginForm("পাসওয়ার্ড ভুল।"), 401);
  }
  fails.delete(ip);
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/admin-orders",
      "Set-Cookie": COOKIE + "=" + sign(password) + "; HttpOnly; Secure; SameSite=Strict; Path=/admin-orders; Max-Age=2592000",
    },
  });
}
