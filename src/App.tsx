import { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SaleBanner, FooterBanner, BrandStrip, BestSellers, BestBanners } from "./components/Promo";
import Banner from "./components/Banner";
import ProductCard from "./components/ProductCard";
import CartDrawer from "./components/CartDrawer";
import Shop from "./pages/Shop";
import Info from "./pages/Info";
import Track from "./pages/Track";
import ProductPage from "./pages/Product";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Admin from "./pages/Admin";
import { getProducts } from "./services/api";
import type { CartItem, Product } from "./types";

function loadCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem("cart") ?? "[]"); } catch { return []; }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState("Loading products...");
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    getProducts().then((d) => { setProducts(d); setStatus(""); })
      .catch(() => setStatus("Products could not load. Refresh the page to try again."));
  }, []);
  useEffect(() => localStorage.setItem("cart", JSON.stringify(cart)), [cart]);
  useEffect(() => {
    const go = () => { setHash(location.hash); if (location.hash.startsWith("#/")) window.scrollTo(0, 0); };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  const change = (product: Product, delta: number) => setCart((prev) => {
    const found = prev.find((i) => i.product.id === product.id);
    if (!found) return delta > 0 ? [...prev, { product, qty: delta }] : prev;
    return prev.map((i) => i === found ? { ...i, qty: i.qty + delta } : i).filter((i) => i.qty > 0);
  });

  const categories = [...new Set(products.map((p) => p.category))];
  const [, page = "", sub = ""] = hash.startsWith("#/") ? hash.split("/") : [];
  const add = (p: Product) => { change(p, 1); setOpen(true); };

  const current = products.find((p) => p.id === sub);

  let content;
  if (page === "product" && current) {
    content = <ProductPage key={current.id} product={current} onAdd={(p, qty) => { change(p, qty); setOpen(true); }} />;
  } else if (page === "shop") {
    content = (
      <>
        <SaleBanner products={products} />
        <Shop products={products} category={decodeURIComponent(sub)} query={query} onAdd={add} />
      </>
    );
  } else if (page === "track") {
    content = <Track />;
  } else if (page === "best-sellers") {
    content = <BestSellers products={products} onAdd={add} />;
  } else if (page === "about") {
    content = <About />;
  } else if (page === "contact") {
    content = <Contact />;
  } else if (["delivery", "faq", "returns"].includes(page)) {
    content = <Info page={page} />;
  } else {
    content = (
      <>
        <Banner />
        <section id="products" className="mx-auto max-w-6xl scroll-mt-40 px-4 pt-14">
          <h2 className="mb-6 text-center text-4xl font-bold text-leaf">Sale picks</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} onAdd={() => add(p)} />)}
          </div>
          <p className="mt-8 text-center"><a href="#/shop" className="inline-block rounded-full border border-leaf px-8 py-3 font-medium text-leaf hover:bg-leaf hover:text-white">View all products</a></p>
        </section>
      </>
    );
  }

  if (hash.replace(/[#/]/g, "") === "admin") return <Admin />;

  return (
    <>
      <Navbar categories={categories} query={query} onQuery={setQuery} count={cart.reduce((s, i) => s + i.qty, 0)} onCart={() => setOpen(true)} />
      <main className="min-h-[60vh]">
        {status && <p className="p-6 text-center">{status}</p>}
        {content}
        <BrandStrip />
        <BestBanners products={products} />
        <FooterBanner />
      </main>
      <Footer categories={categories} />
      {open && <CartDrawer items={cart} onClose={() => setOpen(false)} onClear={() => setCart([])}
        onQty={(id, d) => { const item = cart.find((i) => i.product.id === id); if (item) change(item.product, d); }} />}
    </>
  );
}
//Asad
//Again pus