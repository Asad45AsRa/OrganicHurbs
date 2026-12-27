import { useEffect, useState } from "react";
import { FaBars, FaCartShopping, FaChevronDown, FaLeaf, FaMagnifyingGlass, FaXmark } from "react-icons/fa6";

const links = [["About", "#/about"], ["Delivery", "#/delivery"], ["FAQs", "#/faq"], ["Contact", "#/contact"], ["Best sellers", "#/best-sellers"]];
const shopHref = (c: string) => `#/shop/${encodeURIComponent(c)}`;

const css = `
.nav-desk, .nav-drop { display: none; }
.nav-link { position: relative; padding: .5rem 0; font-weight: 500; }
.nav-link::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--color-gold); transform: scaleX(0); transition: transform .3s; }
.nav-link:hover::after, .nav-link.on::after { transform: scaleX(1); }
.nav-has:hover .nav-drop, .nav-has:focus-within .nav-drop { display: block; animation: drop .25s ease; }
.nav-mobile { animation: drop .3s ease; }
.nav-mobile a { animation: slide-in .35s ease backwards; }
.cart-count { animation: pop .4s ease; }
.leaf { transition: transform .4s; }
.logo:hover .leaf { transform: rotate(-25deg) scale(1.2); }
@keyframes drop { from { opacity: 0; transform: translateY(-10px); } }
@keyframes slide-in { from { opacity: 0; transform: translateX(-20px); } }
@keyframes pop { 50% { transform: scale(1.6); } }
@media (min-width: 1024px) { .nav-desk { display: flex; } .nav-burger, .nav-mobile { display: none; } }
@media (prefers-reduced-motion: reduce) { header * { animation: none !important; transition: none !important; } }
`;

interface Props { categories: string[]; query: string; onQuery: (v: string) => void; count: number; onCart: () => void; }

export function Navbar({ categories, query, onQuery, count, onCart }: Props) {
  const [menu, setMenu] = useState(false);
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    const go = () => { setHash(location.hash); setMenu(false); };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);

  return (
    <header className="sticky top-0 z-10 border-b border-gray-100 bg-white shadow-sm">
      <style>{css}</style>
      <p className="bg-leaf px-3 py-1.5 text-center text-sm text-white">New Year Sale. Free delivery from Rs. 2,999.</p>

      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <button className="nav-burger rounded-lg bg-mint p-2.5 text-leaf" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          {menu ? <FaXmark /> : <FaBars />}
        </button>
        <a href="#/" className="logo flex items-center gap-2 font-display text-2xl font-bold text-leaf sm:text-3xl">
          <img src="/logo.jpg" alt="" className="leaf h-11 w-11 rounded-full object-cover" />Organic Herbs
        </a>

        <nav className="nav-desk ml-6 items-center gap-6">
          <div className="nav-has relative">
            <a href="#/shop" className={`nav-link flex items-center gap-1 ${hash.startsWith("#/shop") ? "on" : ""}`}>Shop <FaChevronDown className="text-xs" /></a>
            <div className="nav-drop absolute left-0 top-full z-20 pt-2">
              <div className="w-60 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl">
                {categories.map((c) => <a key={c} href={shopHref(c)} className="block rounded-xl px-3 py-2 hover:bg-mint hover:text-leaf">{c}</a>)}
              </div>
            </div>
          </div>
          {links.map(([t, h]) => <a key={h} href={h} className={`nav-link ${hash === h ? "on" : ""}`}>{t}</a>)}
        </nav>

        <button onClick={onCart} className="ml-auto flex items-center gap-2 rounded-full bg-leaf px-4 py-2 font-medium text-white hover:shadow-lg">
          <FaCartShopping /> <span className="hidden sm:inline">Cart</span>
          <span key={count} className="cart-count flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1 text-sm font-bold text-leaf">{count}</span>
        </button>

        <label className="relative w-full xl:w-56">
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={query} aria-label="Search products" placeholder="Search products"
            onChange={(e) => { onQuery(e.target.value); if (!location.hash.startsWith("#/shop")) location.hash = "#/shop"; }}
            className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-11 pr-4 focus:border-leaf focus:bg-white" />
        </label>
      </div>

      {menu && (
        <nav className="nav-mobile max-h-[65vh] overflow-y-auto border-t border-gray-100 px-4 py-3">
          {[["Home", "#/"], ["All products", "#/shop"], ...links].map(([t, h], i) => (
            <a key={h} href={h} onClick={() => setMenu(false)} style={{ animationDelay: `${i * 40}ms` }}
              className={`block rounded-xl px-3 py-2.5 font-medium ${hash === h ? "bg-leaf text-white" : "hover:bg-mint"}`}>{t}</a>
          ))}
          <p className="px-3 pb-2 pt-3 text-xs font-semibold uppercase text-gray-400">Categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => <a key={c} href={shopHref(c)} onClick={() => setMenu(false)} className="rounded-full bg-mint px-3 py-1.5 text-sm text-leaf">{c}</a>)}
          </div>
        </nav>
      )}
    </header>
  );
}