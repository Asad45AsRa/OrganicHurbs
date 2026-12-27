import { useState } from "react";
import { FaTags, FaTruck } from "react-icons/fa6";
import ProductCard from "./ProductCard";
import Img from "./Img";
import { rs, type Product } from "../types";
import { useSettings } from "../services/api";

// Put your logos in public/images/brands/ as 1.png, 2.png and so on.
const LOGOS = [1, 2, 3, 4, 5, 6, 7];

export function SaleBanner({ products }: { products: Product[] }) {
  const settings = useSettings();
  const sale = products.filter((p) => p.oldPrice && p.oldPrice > p.price);
  if (!sale.length) return null;
  const best = Math.max(...sale.map((p) => Math.round((1 - p.price / p.oldPrice!) * 100)));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-sale px-5 py-8 text-white shadow-xl sm:px-10">
        <div aria-hidden className="absolute -left-12 -top-20 h-48 w-48 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-white/5" />
        <FaTags aria-hidden className="absolute -right-4 -top-4 text-9xl text-white/10" />

        <div className="relative flex flex-col items-center gap-5 text-center md:flex-row md:gap-8 md:text-left">
          <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-4 border-dashed border-white/60 bg-white text-sale">
            <span className="text-xs font-semibold">UP TO</span>
            <span className="text-3xl font-bold">{best}%</span>
            <span className="text-xs font-semibold">OFF</span>
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{settings?.saleTitle ?? "New Year Sale 2027"}</h2>
            <p className="mt-2 text-white/90">{sale.length} products are discounted right now.</p>
          </div>
          <a href="#/best-sellers" className="w-full rounded-full bg-white px-8 py-3 font-semibold text-sale hover:shadow-lg md:w-auto">
            View best sellers →
          </a>
        </div>
      </div>
    </div>
  );
}

export function FooterBanner() {
  return (
    <div className="mx-auto mt-16 max-w-6xl px-4">
      <div className="relative overflow-hidden rounded-3xl bg-leaf px-6 py-10 text-white shadow-xl md:px-12">
        <div aria-hidden className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
        <div aria-hidden className="absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/5" />

        <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-white text-4xl text-leaf">
            <FaTruck />
          </span>
          <div className="flex-1">
            <h2 className="text-4xl font-bold">Free delivery from Rs. 2,999</h2>
            <p className="mt-1 text-white/85">Fill your cart with herbal care and pay when it reaches your door.</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2 text-sm md:justify-start">
              {["Cash on delivery", "No account needed"].map((t) => (
                <li key={t} className="rounded-full border border-white/30 px-4 py-1">✓ {t}</li>
              ))}
            </ul>
          </div>
          <a href="#/shop" className="rounded-full bg-white px-9 py-4 font-semibold text-leaf hover:-translate-y-1 hover:shadow-lg">
            Shop now →
          </a>
        </div>
      </div>
    </div>
  );
}

function Logo({ n }: { n: number }) {
  const [missing, setMissing] = useState(false);
  return (
    <div className="mr-4 flex h-20 w-44 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white p-2">
      {missing ? <span className="font-display text-2xl text-gray-400">Brand {n}</span> :
        <img src={`/brands/b${n}.jpeg`} alt={`Brand ${n}`} onError={() => setMissing(true)} className="h-full w-full object-contain" />}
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
  const settings = useSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-5xl font-bold text-leaf">Best sellers</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.filter((p) => settings?.best.includes(p.id)).map((p) => <ProductCard key={p.id} product={p} onAdd={() => onAdd(p)} />)}
      </div>
    </div>
  );
}

export function BestBanners({ products }: { products: Product[] }) {
  const settings = useSettings();
  return (
    <section className="mx-auto mt-14 max-w-6xl px-4">
      <h2 className="mb-6 text-center text-4xl font-bold text-leaf">{settings?.soldTitle ?? "Most sold"}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {products.filter((p) => settings?.best.includes(p.id)).map((p) => (
          <a key={p.id} href={`#/product/${p.id}`} className="relative block h-56 overflow-hidden rounded-2xl bg-mint hover:shadow-lg">
            <div className="absolute inset-y-0 right-0 w-[55%] [mask-image:linear-gradient(to_right,transparent,black_35%)]">
              <Img name={p.id} alt={p.name} className="h-full w-full object-cover" />
            </div>
            <div className="relative flex h-full w-1/2 flex-col items-start justify-center gap-2 pl-6">
              <h3 className="text-2xl font-bold leading-tight text-leaf">{p.name}</h3>
              <p>From {rs(p.price)}</p>
              <span className="rounded-lg bg-sale px-5 py-2 text-sm font-semibold text-white shadow-[0_4px_0_#8a2f1f]">View details</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}