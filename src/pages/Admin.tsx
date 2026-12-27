import { useEffect, useState, type FormEvent } from "react";
import { admin, getProducts, getSettings, type Settings } from "../services/api";
import { rs, type Product } from "../types";

const STATUS = ["New", "Confirmed", "Shipped", "Delivered", "Cancelled"];
const input = "w-full rounded-lg border border-gray-300 px-3 py-2";
const btn = "rounded-lg bg-leaf px-4 py-2 font-medium text-white";
type Order = Awaited<ReturnType<typeof admin.orders>>[number];

const resize = (file: File) => new Promise<string>((ok, no) => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas"), k = Math.min(1, 1600 / Math.max(img.width, img.height));
    c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    ok(c.toDataURL("image/jpeg", 0.85));
  };
  img.onerror = no; img.src = URL.createObjectURL(file);
});

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem("admin") ?? "");
  const [tab, setTab] = useState("Orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [list, setList] = useState<Product[]>([]);
  const [msg, setMsg] = useState("");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [off, setOff] = useState(20);
  const [cat, setCat] = useState("");

  const [site, setSite] = useState<Settings | null>(null);

  const logout = () => { sessionStorage.removeItem("admin"); setToken(""); };
  const fail = (e: Error) => { setMsg(e.message); if (e.message === "Please log in again") logout(); };

  useEffect(() => {
    if (!token) return;
    getProducts().then(setList).catch(fail);
    getSettings().then(setSite).catch(fail);
    const load = () => admin.orders(token).then(setOrders).catch(fail);
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [token]);
  const fresh = orders.filter((o) => o.status === "New").length;
  useEffect(() => { document.title = fresh ? `(${fresh}) New orders` : "Admin | Organic Herbs"; }, [fresh]);

  async function signIn(e: FormEvent) {
    e.preventDefault(); setMsg("");
    try { const r = await admin.login(login.email, login.password); sessionStorage.setItem("admin", r.token); setToken(r.token); }
    catch (err) { fail(err as Error); }
  }

  if (!token) return (
    <form onSubmit={signIn} className="mx-auto mt-24 max-w-sm space-y-3 rounded-2xl border border-gray-200 p-6 shadow-lg">
      <h1 className="text-3xl font-bold text-leaf">Admin login</h1>
      <input className={input} type="email" required placeholder="Email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
      <input className={input} type="password" required placeholder="Password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
      <button className={`${btn} w-full`}>Log in</button>
      {msg && <p className="text-sm text-sale">{msg}</p>}
    </form>
  );

  const set = (i: number, patch: Partial<Product>) => setList(list.map((p, n) => (n === i ? { ...p, ...patch } : p)));
  const publish = (next = list) => admin.saveProducts(token, next).then((l) => { setList(l); setMsg("Saved. Refresh the store to see changes."); }).catch(fail);
  const sale = (percent: number) => {
    const apply = <T extends { price: number; oldPrice?: number }>(v: T): T => {
      const base = v.oldPrice || v.price;
      return { ...v, price: Math.round(base * (1 - percent / 100)), oldPrice: percent ? base : undefined };
    };
    publish(list.map((p) => (cat && p.category !== cat ? p : { ...apply(p), extra: p.extra && apply(p.extra) })));
  };
  const add = () => { setList([{ id: "product-" + Date.now(), name: "", category: "", size: "", price: 0, image: "" }, ...list]); setMsg("Fill in the new product, then press Save all."); };
  const upload = async (id: string, file?: File) => {
    if (!file) return;
    try { await admin.image(token, id, await resize(file)); setMsg("Photo uploaded. Refresh the store to see it."); } catch (e) { fail(e as Error); }
  };
  const field = (label: string, value: string | number, onChange: (v: string) => void, type = "text") => (
    <label className="text-xs text-gray-500">{label}<input className={`${input} text-sm text-gray-900`} type={type} value={value} onChange={(e) => onChange(e.target.value)} /></label>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-3xl font-bold text-leaf">Admin panel</h1>
        {["Orders", "Products and sales", "Banners"].map((t) => <button key={t} onClick={() => setTab(t)} className={tab === t ? btn : "rounded-lg border px-4 py-2"}>{t}{t === "Orders" && fresh ? ` (${fresh} new)` : ""}</button>)}
        <a href="/" className="px-3 underline">View store</a>
        <button onClick={logout} className="text-sale underline">Log out</button>
      </div>
      {msg && <p role="status" className="mt-3 rounded-lg bg-mint p-3">{msg}</p>}

      {tab === "Orders" ? (
        <div className="mt-5 space-y-3">
          <p>{orders.length} orders. Sales (without cancelled): {rs(orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0))}</p>
          {orders.map((o) => (
            <article key={o.id} className="rounded-2xl border border-gray-200 p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <b>{o.id} · {rs(o.total)}</b><span className="text-sm">{new Date(o.date).toLocaleString()}</span>
                <select value={o.status} className="rounded-lg border px-2 py-1" onChange={(e) => admin.status(token, o.id, e.target.value).then((u) => setOrders(orders.map((x) => (x.id === u.id ? u : x)))).catch(fail)}>
                  {STATUS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <p>{o.customer.name}, {o.customer.phone}, {o.customer.address}, {o.customer.city}. {o.customer.notes}</p>
              <p className="text-gray-600">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</p>
            </article>
          ))}
        </div>
      ) : tab === "Banners" ? (site && (
        <div className="mt-5 space-y-4 rounded-2xl border border-gray-200 p-5">
          {field("Home banner heading", site.bannerTitle, (v) => setSite({ ...site, bannerTitle: v }))}
          {field("Home banner text", site.bannerText, (v) => setSite({ ...site, bannerText: v }))}
          <label className="block text-xs text-gray-500">Home banner photo (wide, about 1600 × 900)
            <input type="file" accept="image/*" className="block text-sm" onChange={(e) => upload("banner1", e.target.files?.[0])} />
          </label>
          {field("Sale banner heading (shop page)", site.saleTitle, (v) => setSite({ ...site, saleTitle: v }))}
          {field("Most sold heading", site.soldTitle, (v) => setSite({ ...site, soldTitle: v }))}
          <p className="font-medium">Products in Most sold and Best sellers</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {list.map((p) => (
              <label key={p.id} className="flex items-center gap-2">
                <input type="checkbox" checked={site.best.includes(p.id)} onChange={(e) => setSite({ ...site, best: e.target.checked ? [...site.best, p.id] : site.best.filter((x) => x !== p.id) })} />{p.name}
              </label>
            ))}
          </div>
          <button className={btn} onClick={() => admin.saveSettings(token, site).then((s) => { setSite(s); setMsg("Saved. Refresh the store to see changes."); }).catch(fail)}>Save banners</button>
        </div>
      )) : (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-mint p-4">
            {field("Discount %", off, (v) => setOff(Math.min(90, Math.max(0, Number(v)))), "number")}
            <label className="text-xs text-gray-500">On<select className={`${input} bg-white text-sm text-gray-900`} value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">All products</option>{[...new Set(list.map((p) => p.category))].map((c) => <option key={c}>{c}</option>)}
            </select></label>
            <button onClick={() => sale(off)} className={btn}>Start sale</button>
            <button onClick={() => sale(0)} className="rounded-lg border bg-white px-4 py-2">End sale</button>
            <button onClick={add} className="ml-auto rounded-lg border bg-white px-4 py-2">+ Add product</button>
            <button onClick={() => publish()} className={btn}>Save all</button>
          </div>
          {list.map((p, i) => {
            const extra = p.extra ?? { size: "", price: 0 };
            return (
              <article key={p.id} className="grid gap-2 rounded-2xl border border-gray-200 p-4 sm:grid-cols-4">
                {field("Name", p.name, (v) => set(i, { name: v }))}
                {field("Category", p.category, (v) => set(i, { category: v }))}
                {field("Price", p.price, (v) => set(i, { price: Number(v) }), "number")}
                {field("Old price (for sale)", p.oldPrice ?? "", (v) => set(i, { oldPrice: Number(v) }), "number")}
                {field("Size", p.size, (v) => set(i, { size: v }))}
                {field("Large size (optional)", extra.size, (v) => set(i, { extra: { ...extra, size: v } }))}
                {field("Large price", extra.price, (v) => set(i, { extra: { ...extra, price: Number(v) } }), "number")}
                {field("Large old price", extra.oldPrice ?? "", (v) => set(i, { extra: { ...extra, oldPrice: Number(v) } }), "number")}
                <div className="sm:col-span-4">{field("Description (empty keeps the current text)", p.about ?? "", (v) => set(i, { about: v }))}</div>
                <label className="text-xs text-gray-500 sm:col-span-3">Photo<input type="file" accept="image/*" className="block text-sm" onChange={(e) => upload(p.id, e.target.files?.[0])} /></label>
                <button className="text-sale underline" onClick={() => confirm(`Delete ${p.name || "this product"}?`) && publish(list.filter((_, n) => n !== i))}>Delete</button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}