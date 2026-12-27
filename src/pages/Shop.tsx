import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { rs, type Product } from "../types";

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
      <aside className="h-fit rounded-lg border border-gray-200 p-5">
        <h2 className="text-2xl font-bold">Shopping options</h2>
        <label className="mt-4 block font-medium">Price up to {rs(max ?? top)}
          <input type="range" min={0} max={top} step={50} value={max ?? top} onChange={(e) => setMax(Number(e.target.value))} className="mt-2 w-full accent-leaf" />
        </label>
        <h3 className="mb-2 mt-5 font-bold">Category</h3>
        {["", ...categories].map((c) => (
          <a key={c} href={c ? `#/shop/${encodeURIComponent(c)}` : "#/shop"} className={`block py-1 hover:text-gold ${c === category ? "font-semibold text-leaf" : ""}`}>
            {c || "All products"} <span className="text-gray-400">({c ? products.filter((p) => p.category === c).length : products.length})</span>
          </a>
        ))}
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