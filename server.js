import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const { ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 3001, MONGODB_URI, VERCEL } = process.env;
const configured = ADMIN_EMAIL && ADMIN_PASSWORD?.length >= 8;
if (!configured && !VERCEL) { console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env"); process.exit(1); }

const DB = "data/db.json";
const SEED = new URL("./data/db.json", import.meta.url); // Vercel bundles this file
const p = (id, name, category, size, price, oldPrice, xs, xp, xo) => ({ id, name, category, size, price, oldPrice, extra: { size: xs, price: xp, oldPrice: xo } });
const seed = () => ({ orders: [], products: [
  p("cocoa-wash", "Cocoa Butter Body Wash", "Body wash", "250 ml", 850, 1100, "500 ml", 1500, 1950),
  p("bridal-ubtan", "Bridal Ubtan", "Ubtan", "200 g", 750, 950, "400 g", 1350, 1700),
  p("gluta-cream", "Glutathione Formula", "Face cream", "50 g", 1450, 1800, "100 g", 2600, 3200),
  p("zafrani-cream", "Organic Hand & Feet Zafrani Cream", "Hand and feet", "100 g", 900, 1150, "200 g", 1600, 2000),
  p("shampoo", "Organic Shampoo", "Shampoo and conditioner", "250 ml", 800, 1000, "500 ml", 1450, 1800),
  p("conditioner", "Organic Conditioner", "Shampoo and conditioner", "250 ml", 850, 1050, "500 ml", 1550, 1900),
  p("hair-oil", "100% Pure Herbal Hair Oil", "Hair oil", "200 ml", 700, 900, "400 ml", 1250, 1600),
] });
const defaults = { bannerTitle: "New Year Sale 2027", bannerText: "Special prices on herbal skin and hair care for a fresh start to the year.", saleTitle: "New Year Sale 2027", soldTitle: "Most sold", best: ["shampoo", "hair-oil", "bridal-ubtan", "cocoa-wash"] };
const load = () => {
  const d = fs.existsSync(SEED) ? JSON.parse(fs.readFileSync(SEED, "utf8")) : seed();
  d.settings = { ...defaults, ...d.settings };
  return d;
};

// MongoDB when MONGODB_URI is set (Vercel), otherwise data/db.json (localhost).
let cache; // one connection per server instance
const mongo = () => cache ??= (async () => {
  const { MongoClient } = await import("mongodb");
  const d = (await new MongoClient(MONGODB_URI).connect()).db("organicherbs");
  const { products, settings } = load();
  await d.collection("store").updateOne({ _id: "main" }, { $setOnInsert: { products, settings } }, { upsert: true });
  return d;
})().catch((e) => { cache = undefined; throw e; });

const fileStore = () => {
  const db = load();
  const save = () => { fs.writeFileSync(DB + ".tmp", JSON.stringify(db, null, 2)); fs.renameSync(DB + ".tmp", DB); };
  return {
    get: async (key) => db[key],
    set: async (key, value) => { db[key] = value; save(); },
    addOrder: async (o) => { db.orders.unshift(o); save(); },
    orders: async () => db.orders,
    order: async (id) => db.orders.find((x) => x.id === id),
    setStatus: async (id, status) => { const o = db.orders.find((x) => x.id === id); if (o) { o.status = status; save(); } return o; },
    saveImage: async (id, buf) => { fs.mkdirSync("public/images", { recursive: true }); fs.writeFileSync(`public/images/${id}.jpg`, buf); },
  };
};

const noId = { projection: { _id: 0 } };
const mongoStore = {
  get: async (key) => (await (await mongo()).collection("store").findOne({ _id: "main" }))[key],
  set: async (key, value) => { await (await mongo()).collection("store").updateOne({ _id: "main" }, { $set: { [key]: value } }); },
  addOrder: async (o) => { await (await mongo()).collection("orders").insertOne({ ...o }); },
  orders: async () => (await mongo()).collection("orders").find({}, noId).sort({ date: -1 }).toArray(),
  order: async (id) => (await mongo()).collection("orders").findOne({ id }, noId),
  setStatus: async (id, status) => { const c = (await mongo()).collection("orders"); await c.updateOne({ id }, { $set: { status } }); return c.findOne({ id }, noId); },
  saveImage: async (id, buf) => { await (await mongo()).collection("images").updateOne({ _id: id }, { $set: { data: buf } }, { upsert: true }); },
};
export const image = async (id) => MONGODB_URI ? (await (await mongo()).collection("images").findOne({ _id: id }))?.data.buffer : null;

const store = MONGODB_URI ? mongoStore : VERCEL ? null : fileStore();

const fails = new Map();
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
const sign = (exp) => crypto.createHmac("sha256", `${ADMIN_PASSWORD}|${MONGODB_URI}`).update(String(exp)).digest("hex");
const valid = (t = "") => { const [exp, sig] = t.split("."); return Number(exp) > Date.now() && same(sig, sign(exp)); };
class Bad extends Error { constructor(msg, code = 400) { super(msg); this.code = code; } }
const body = async (req) => {
  if (VERCEL) { try { if (req.body && typeof req.body === "object") return req.body; } catch { throw new Bad("Invalid data"); } }
  let s = "";
  for await (const c of req) { s += c; if (s.length > 3e6) throw new Bad("Too large", 413); }
  try { return JSON.parse(s); } catch { throw new Bad("Invalid data"); }
};
const clean = (x) => {
  const num = (n) => Math.round(Number(n));
  const price = (o) => { if (!(num(o.price) > 0)) throw new Bad("Price must be above 0"); return { size: String(o.size || ""), price: num(o.price), ...(num(o.oldPrice) > num(o.price) && { oldPrice: num(o.oldPrice) }) }; };
  if (!/^[a-z0-9-]+$/.test(x.id) || !x.name || !x.category) throw new Bad("Name and category are required");
  return { id: x.id, name: String(x.name), category: String(x.category), about: String(x.about || ""), image: `/images/${x.id}.jpg`, ...price(x), ...(x.extra?.size && { extra: price(x.extra) }) };
};

export async function api(req, url) {
  if (!configured) throw new Bad("Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel", 503);
  if (!store) throw new Bad("Set MONGODB_URI in Vercel", 503);
  const route = `${req.method} ${url.pathname.slice(4)}`;
  if (route === "GET /products") return store.get("products");
  if (route === "GET /settings") return store.get("settings");
  if (route === "POST /orders") {
    const { customer: c = {}, items } = await body(req);
    if (!c.name || !c.address || !c.city || !/^03\d{9}$/.test(c.phone) || !Array.isArray(items) || !items.length) throw new Bad("Missing details");
    const products = await store.get("products");
    const lines = items.map(({ productId, qty }) => {
      const [id, size] = String(productId).split(":");
      const pr = products.find((x) => x.id === id);
      const v = size ? pr?.extra?.size === size && pr.extra : pr;
      if (!v || !Number.isInteger(qty) || qty < 1 || qty > 99) throw new Bad("A product in your cart is no longer available");
      return { name: `${pr.name} (${v.size})`, qty, price: v.price };
    });
    const sub = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const order = { id: "OH-" + crypto.randomBytes(4).toString("hex").toUpperCase(), date: new Date().toISOString(), status: "New", customer: c, lines, total: sub + (sub >= 2999 ? 0 : 200) };
    await store.addOrder(order);
    return { orderId: order.id };
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/orders/")) {
    const o = await store.order(url.pathname.split("/")[3]);
    if (!o || o.customer.phone !== url.searchParams.get("phone")) throw new Bad("Not found", 404);
    return { status: `Order ${o.id}: ${o.status}` };
  }
  if (route === "POST /admin/login") {
    const ip = (VERCEL && req.headers["x-forwarded-for"]) || req.socket.remoteAddress, f = fails.get(ip);
    if (f && f.n >= 5 && Date.now() - f.at < 9e5) throw new Bad("Too many attempts. Wait 15 minutes.", 429);
    const { email, password } = await body(req);
    if (!(same(email, ADMIN_EMAIL) & same(password, ADMIN_PASSWORD))) { fails.set(ip, { n: (f && Date.now() - f.at < 9e5 ? f.n : 0) + 1, at: Date.now() }); throw new Bad("Wrong email or password", 401); }
    fails.delete(ip);
    const exp = Date.now() + 864e5;
    return { token: `${exp}.${sign(exp)}` };
  }
  if (!valid(req.headers.authorization?.slice(7))) throw new Bad("Please log in again", 401);
  if (route === "GET /admin/orders") return store.orders();
  if (route === "PUT /admin/orders") { const { id, status } = await body(req); const o = await store.setStatus(id, String(status)); if (!o) throw new Bad("Not found", 404); return o; }
  if (route === "PUT /admin/settings") {
    const s = await body(req);
    const settings = { ...await store.get("settings") };
    for (const k of Object.keys(defaults)) if (k !== "best") settings[k] = String(s[k] ?? "").slice(0, 200) || defaults[k];
    settings.best = Array.isArray(s.best) ? s.best.map(String) : [];
    await store.set("settings", settings); return settings;
  }
  if (route === "PUT /admin/products") { const list = await body(req); const products = list.map(clean); await store.set("products", products); return products; }
  if (route === "POST /admin/image") {
    const { id, data } = await body(req);
    if (!/^[a-z0-9-]+$/.test(id) || !String(data).startsWith("data:image/jpeg;base64,")) throw new Bad("Invalid image");
    await store.saveImage(id, Buffer.from(data.split(",")[1], "base64"));
    return { ok: true };
  }
  throw new Bad("Not found", 404);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
export async function handleApi(req, res, url) {
  try { const out = await api(req, url); res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(out)); }
  catch (e) {
    if (!(e instanceof Bad)) console.error(e);
    res.writeHead(e instanceof Bad ? e.code : 500, { "Content-Type": "application/json" }).end(JSON.stringify({ error: e instanceof Bad ? e.message : "Server error" }));
  }
}

if (!VERCEL) http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) return handleApi(req, res, url);
  const id = url.pathname.match(/^\/images\/([a-z0-9-]+)\.jpg$/)?.[1];
  const uploaded = id && await image(id).catch(() => null);
  if (uploaded) return res.writeHead(200, { "Content-Type": "image/jpeg" }).end(uploaded);
  // Production: serves the built site (npm run build) and uploaded images.
  const name = path.posix.normalize(url.pathname);
  const file = [name.startsWith("/images/") && "public" + name, "dist" + name, !path.extname(name) && "dist/index.html"].find((f) => f && fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));