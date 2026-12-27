import { useState } from "react";
import { FaBars, FaCartShopping, FaChevronDown, FaLeaf, FaXmark } from "react-icons/fa6";

const links = [["About", "#/about"], ["Delivery", "#/delivery"], ["FAQs", "#/faq"], ["Contact", "#/contact"], ["Best sellers", "#/best-sellers"]];
// Returns and Track order are linked in the footer.
const shopHref = (c: string) => `#/shop/${encodeURIComponent(c)}`;
const hover = "hover:text-gold transition-colors";

interface Props { categories: string[]; query: string; onQuery: (v: string) => void; count: number; onCart: () => void; }

export function Navbar({ categories, query, onQuery, count, onCart }: Props) {
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const close = () => { setMenu(false); setDrop(false); };
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <p className="bg-leaf py-1.5 text-center text-sm text-white">New Year Sale. Free delivery from Rs. 2,999.</p>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <button className="lg:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <FaXmark /> : <FaBars />}</button>
        <a href="#/" onClick={close} className="flex items-center gap-2 font-display text-3xl font-bold text-leaf"><FaLeaf className="text-xl text-gold" />Organic Herbs</a>
        <nav className={`${menu ? "flex" : "hidden"} order-last w-full flex-col gap-3 font-medium lg:order-none lg:ml-6 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6`}>
          <div className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
            <button className={`flex items-center gap-1 ${hover}`} aria-expanded={drop} onClick={() => setDrop(!drop)}>Shop <FaChevronDown className="text-xs" /></button>
            {drop && (
              <div className="z-20 pt-2 lg:absolute lg:left-0 lg:top-full">
                <div className="w-60 rounded-lg border border-gray-200 bg-white py-2 shadow-lg">
                  {["All products", ...categories].map((c, i) => (
                    <a key={c} href={i ? shopHref(c) : "#/shop"} onClick={close} className="block px-4 py-2 hover:bg-mint hover:text-leaf">{c}</a>
                  ))}
                </div>
              </div>
            )}
          </div>
          {links.map(([t, h]) => <a key={h} href={h} onClick={close} className={hover}>{t}</a>)}
        </nav>
        <button onClick={onCart} className="ml-auto flex items-center gap-2 rounded-full bg-leaf px-5 py-2 font-medium text-white hover:opacity-90"><FaCartShopping /> Cart ({count})</button>
        <input value={query} aria-label="Search products" placeholder="Search products"
          onChange={(e) => { onQuery(e.target.value); if (!location.hash.startsWith("#/shop")) location.hash = "#/shop"; }}
          className="w-full rounded-full border border-gray-300 px-4 py-2 xl:w-56" />
      </div>
    </header>
  );
}

export function Footer({ categories }: { categories: string[] }) {
  const col = (title: string, items: string[][]) => (
    <div>
      <h3 className="mb-3 font-bold">{title}</h3>
      <ul className="space-y-2 text-gray-600">{items.map(([t, h]) => <li key={t}><a href={h} className="hover:text-leaf hover:underline">{t}</a></li>)}</ul>
    </div>
  );
  return (
    <footer className="mt-16 bg-mint border-t border-leaf/20 text-gray-800">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-3xl font-bold text-leaf">Organic Herbs</p>
          <p className="mt-2 text-gray-600">Herbal skin and hair care, paid for in cash when it arrives.</p>
        </div>
        {col("Shop", categories.map((c) => [c, shopHref(c)]))}
        {col("Help", [["Track order", "#/track"], ["Returns", "#/returns"], ...links.slice(1)])}
        {col("Company", [links[0], ["All products", "#/shop"]])}
      </div>
      <p className="border-t border-leaf/20 py-4 text-center text-sm text-gray-500">© 2027 Organic Herbs</p>
    </footer>
  );
}