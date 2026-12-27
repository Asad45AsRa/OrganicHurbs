import { FaCartShopping, FaLeaf } from "react-icons/fa6";

interface Props { query: string; onQuery: (v: string) => void; count: number; onCart: () => void; }
export default function Header({ query, onQuery, count, onCart }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <a href="#" className="flex items-center gap-2 text-2xl font-extrabold text-leaf"><FaLeaf />Organic Herbs</a>
        <input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search products" aria-label="Search products"
          className="order-last w-full rounded-md border border-gray-300 px-4 py-2 sm:order-none sm:mx-6 sm:w-auto sm:flex-1" />
        <button onClick={onCart} className="ml-auto flex items-center gap-2 rounded-md bg-leaf px-4 py-2 font-semibold text-white"><FaCartShopping /> Cart ({count})</button>
      </div>
    </header>
  );
}
