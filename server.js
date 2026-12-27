import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const { ADMIN_EMAIL, ADMIN_PASSWORD, PORT = 3001 } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) { console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env"); process.exit(1); }

const DB = "data/db.json";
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
fs.mkdirSync("data", { recursive: true });
let db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : seed();
const defaults = { bannerTitle: "New Year Sale 2027", bannerText: "Special prices on herbal skin and hair care for a fresh start to the year.", saleTitle: "New Year Sale 2027", soldTitle: "Most sold", best: ["shampoo", "hair-oil", "bridal-ubtan", "cocoa-wash"] };
db.settings = { ...defaults, ...db.settings };
const save = () => { fs.writeFileSync(DB + ".tmp", JSON.stringify(db, null, 2)); fs.renameSync(DB + ".tmp", DB); };
save();

const tokens = new Map(), fails = new Map();
const hash = (s) => crypto.createHash("sha256").update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));
class Bad extends Error { constructor(msg, code = 400) { super(msg); this.code = code; } }
const body = async (req) => {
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

async function api(req, url) {
  const route = `${req.method} ${url.pathname.slice(4)}`;
  if (route === "GET /products") return db.products;
  if (route === "GET /settings") return db.settings;
  if (route === "POST /orders") {
    const { customer: c = {}, items } = await body(req);
    if (!c.name || !c.address || !c.city || !/^03\d{9}$/.test(c.phone) || !Array.isArray(items) || !items.length) throw new Bad("Missing details");
    const lines = items.map(({ productId, qty }) => {
      const [id, size] = String(productId).split(":");
      const pr = db.products.find((x) => x.id === id);
      const v = size ? pr?.extra?.size === size && pr.extra : pr;
      if (!v || !Number.isInteger(qty) || qty < 1 || qty > 99) throw new Bad("A product in your cart is no longer available");
      return { name: `${pr.name} (${v.size})`, qty, price: v.price };
    });
    const sub = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const order = { id: "OH-" + crypto.randomBytes(4).toString("hex").toUpperCase(), date: new Date().toISOString(), status: "New", customer: c, lines, total: sub + (sub >= 2999 ? 0 : 200) };
    db.orders.unshift(order); save();
    return { orderId: order.id };
  }
  if (req.method === "GET" && url.pathname.startsWith("/api/orders/")) {
    const o = db.orders.find((x) => x.id === url.pathname.split("/")[3] && x.customer.phone === url.searchParams.get("phone"));
    if (!o) throw new Bad("Not found", 404);
    return { status: `Order ${o.id}: ${o.status}` };
  }
  if (route === "POST /admin/login") {
    const ip = req.socket.remoteAddress, f = fails.get(ip);
    if (f && f.n >= 5 && Date.now() - f.at < 9e5) throw new Bad("Too many attempts. Wait 15 minutes.", 429);
    const { email, password } = await body(req);
    if (!(same(email, ADMIN_EMAIL) & same(password, ADMIN_PASSWORD))) { fails.set(ip, { n: (f && Date.now() - f.at < 9e5 ? f.n : 0) + 1, at: Date.now() }); throw new Bad("Wrong email or password", 401); }
    fails.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    tokens.set(token, Date.now() + 864e5);
    return { token };
  }
  if (!(tokens.get(req.headers.authorization?.slice(7)) > Date.now())) throw new Bad("Please log in again", 401);
  if (route === "GET /admin/orders") return db.orders;
  if (route === "PUT /admin/orders") { const { id, status } = await body(req); const o = db.orders.find((x) => x.id === id); if (!o) throw new Bad("Not found", 404); o.status = String(status); save(); return o; }
  if (route === "PUT /admin/settings") {
    const s = await body(req);
    for (const k of Object.keys(defaults)) if (k !== "best") db.settings[k] = String(s[k] ?? "").slice(0, 200) || defaults[k];
    db.settings.best = Array.isArray(s.best) ? s.best.map(String) : [];
    save(); return db.settings;
  }
  if (route === "PUT /admin/products") { const list = await body(req); db.products = list.map(clean); save(); return db.products; }
  if (route === "POST /admin/image") {
    const { id, data } = await body(req);
    if (!/^[a-z0-9-]+$/.test(id) || !String(data).startsWith("data:image/jpeg;base64,")) throw new Bad("Invalid image");
    fs.mkdirSync("public/images", { recursive: true });
    fs.writeFileSync(`public/images/${id}.jpg`, Buffer.from(data.split(",")[1], "base64"));
    return { ok: true };
  }
  throw new Bad("Not found", 404);
}

const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) {
    try { const out = await api(req, url); res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(out)); }
    catch (e) { res.writeHead(e.code || 500, { "Content-Type": "application/json" }).end(JSON.stringify({ error: e.code ? e.message : "Server error" })); }
    return;
  }
  // Production: serves the built site (npm run build) and uploaded images.
  const name = path.posix.normalize(url.pathname);
  const file = [name.startsWith("/images/") && "public" + name, "dist" + name, !path.extname(name) && "dist/index.html"].find((f) => f && fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) return res.writeHead(404).end("Not found");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));