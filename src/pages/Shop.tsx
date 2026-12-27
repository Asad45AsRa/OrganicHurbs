import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { rs, type Product } from "../types";
import { FaBorderAll, FaHandSparkles, FaJar, FaLeaf, FaMortarPestle, FaOilCan, FaPumpSoap, FaSliders, FaSpa } from "react-icons/fa6";

const ICONS: Record<string, typeof FaLeaf> = {
  "": FaBorderAll,
  "Body wash": FaPumpSoap,
  "Ubtan": FaMortarPestle,
  "Face cream": FaSpa,
  "Hand and feet": FaHandSparkles,
  "Shampoo and conditioner": FaJar,
  "Hair oil": FaOilCan,
};

interface Props { products: Product[]; category: string; query: string; onAdd: (p: Product) => void; }

export default function Shop({ products, category, query, onAdd }: Props) {
  const [sort, setSort] = useState("featured");
  const [max, setMax] = useState<number | null>(null);
  const top = Math.max(0, ...products.map((p) => p.price));
  const off = (p: Product) => (p.oldPrice ? 1 - p.price / p.oldPrice : 0);
  const shown = products.filter((p) => (!category || p.category === category) && p.price <= (max ?? top) && p.name.toLowerCase().includes(query.toLowerCase()));
  if (sort === "low") shown.sort((a, b) => a.price - b.price);
  if (sort === "high") shown.sort((a, b) => b.price - a.price);
  if (sort === "discount") shown.sort((a, b) => off(b) - off(a));
  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[240px_1fr]">
      <aside className="self-start overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg lg:sticky lg:top-36">
        <h2 className="flex items-center gap-3 bg-leaf px-5 py-4 text-2xl font-bold text-white">
          <FaSliders className="text-lg" /> Shop filters
        </h2>

        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <span className="font-medium">Max price</span>
            <span className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-leaf">{rs(max ?? top)}</span>
          </div>
          <input type="range" aria-label="Maximum price" min={0} max={top} step={50} value={max ?? top}
            onChange={(e) => setMax(Number(e.target.value))} className="mt-4 w-full accent-leaf" />
          <div className="flex justify-between text-xs text-gray-400">
            <span>{rs(0)}</span><span>{rs(top)}</span>
          </div>
          {max !== null && (
            <button onClick={() => setMax(null)} className="mt-2 text-sm text-sale underline">Reset price</button>
          )}
        </div>

        <nav className="p-3">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Categories</p>
          {["", ...categories].map((c) => {
            const Icon = ICONS[c] ?? FaLeaf;
            const active = c === category;
            return (
              <a key={c} href={c ? `#/shop/${encodeURIComponent(c)}` : "#/shop"} aria-current={active ? "page" : undefined}
                className={`group mb-1 flex items-center gap-3 rounded-2xl p-2 ${active ? "bg-leaf text-white shadow-md" : "hover:translate-x-1 hover:bg-mint"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${active ? "bg-white text-leaf" : "bg-mint text-leaf group-hover:bg-white"}`}>
                  <Icon />
                </span>
                <span className="flex-1 text-sm font-medium leading-tight">{c || "All products"}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${active ? "bg-white/20" : "bg-gray-100 text-gray-500"}`}>
                  {c ? products.filter((p) => p.category === c).length : products.length}
                </span>
              </a>
            );
          })}
        </nav>
      </aside>
      <section>
        <h1 className="text-4xl font-bold text-leaf">{category || "All products"}</h1>
        <div className="my-4 flex items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <p>{shown.length} items</p>
          <label>Sort by{" "}
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-gray-300 bg-white px-3 py-2">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="discount">Biggest discount</option>
            </select>
          </label>
        </div>
        {shown.length === 0 && <p>No products match. Raise the price limit or clear the search.</p>}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{shown.map((p) => <ProductCard key={p.id} product={p} onAdd={() => onAdd(p)} />)}</div>
      </section>
    </div>
  );
}