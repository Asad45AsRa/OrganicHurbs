import { useState } from "react";
import { FaTags, FaTruck } from "react-icons/fa6";
import ProductCard from "./ProductCard";
import Img from "./Img";
import { rs, type Product } from "../types";

// Choose your best sellers here, using product ids.
const BEST = ["shampoo", "hair-oil", "bridal-ubtan", "cocoa-wash"];
// Put your logos in public/images/brands/ as 1.png, 2.png and so on.
const LOGOS = [1, 2, 3, 4, 5, 6];

export function SaleBanner({ products }: { products: Product[] }) {
  const sale = products.filter((p) => p.oldPrice && p.oldPrice > p.price);
  if (!sale.length) return null;
  const best = Math.max(...sale.map((p) => Math.round((1 - p.price / p.oldPrice!) * 100)));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-sale px-6 py-8 text-white">
        <div>
          <h2 className="text-4xl font-bold">New Year Sale: up to {best}% off</h2>
          <p className="mt-1">{sale.length} products are discounted right now.</p>
        </div>
        <FaTags className="text-6xl text-white/80" />
      </div>
    </div>
  );
}

export function FooterBanner() {
  return (
    <div className="mx-auto mt-16 max-w-6xl px-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold bg-mint px-6 py-8">
        <div className="flex items-center gap-4">
          <FaTruck className="text-4xl text-gold" />
          <div>
            <h2 className="text-3xl font-bold text-leaf">Free delivery from Rs. 2,999</h2>
            <p>Pay in cash when your order arrives.</p>
          </div>
        </div>
        <a href="#/shop" className="rounded-full bg-leaf px-7 py-3 font-medium text-white">Shop now</a>
      </div>
    </div>
  );
}

function Logo({ n }: { n: number }) {
  const [missing, setMissing] = useState(false);
  return (
    <div className="mr-4 flex h-20 w-44 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white">
      {missing ? <span className="font-display text-2xl text-gray-400">Brand {n}</span> :
        <img src={`/images/brands/${n}.png`} alt={`Brand ${n}`} onError={() => setMissing(true)} className="max-h-14 max-w-36 object-contain" />}
    </div>
  );
}

export function BrandStrip() {
  return (
    <section className="mt-14 overflow-hidden">
      <style>{`
        @keyframes slide { to { transform: translateX(-50%); } }
        .brands { display: flex; width: max-content; animation: slide 30s linear infinite; }
        .brands:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .brands { animation: none; } }
      `}</style>
      <h2 className="mb-6 text-center text-4xl font-bold text-leaf">Our brands</h2>
      <div className="brands">
        {[...LOGOS, ...LOGOS].map((n, i) => <Logo key={i} n={n} />)}
      </div>
    </section>
  );
}

export function BestSellers({ products, onAdd }: { products: Product[]; onAdd: (p: Product) => void }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-5xl font-bold text-leaf">Best sellers</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.filter((p) => BEST.includes(p.id)).map((p) => <ProductCard key={p.id} product={p} onAdd={() => onAdd(p)} />)}
      </div>
    </div>
  );
}

export function BestBanners({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto mt-14 max-w-6xl px-4">
      <h2 className="mb-6 text-center text-4xl font-bold text-leaf">Most sold</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {products.filter((p) => BEST.includes(p.id)).map((p) => (
          <a key={p.id} href={`#/product/${p.id}`} className="flex items-center justify-between gap-4 rounded-2xl bg-mint p-5 hover:shadow-lg">
            <div>
              <h3 className="text-2xl font-bold text-leaf">{p.name}</h3>
              <p className="my-2">From {rs(p.price)}</p>
              <span className="inline-block rounded-full bg-leaf px-5 py-2 text-sm font-medium text-white">View details</span>
            </div>
            <Img name={p.id} alt={p.name} className="h-36 w-36 shrink-0 rounded-xl object-cover" />
          </a>
        ))}
      </div>
    </section>
  );
}