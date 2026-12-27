import { FaCartPlus, FaEye } from "react-icons/fa6";
import Img from "./Img";
import { rs, type Product } from "../types";

export default function ProductCard({ product: p, onAdd }: { product: Product; onAdd: () => void }) {
  const save = p.oldPrice ? p.oldPrice - p.price : 0;
  const off = p.oldPrice ? Math.round((save / p.oldPrice) * 100) : 0;
  const link = `#/product/${p.id}`;

  return (
    <article className="card group flex flex-col rounded-2xl border border-gray-200 p-3">
      <a href={link} className="shine relative block aspect-square rounded-xl bg-mint">
        <Img name={p.id} alt={p.name} className="h-full w-full object-cover" />
        {off > 0 && <span className="absolute right-2 top-2 rounded-full bg-sale px-3 py-1 text-xs font-semibold text-white">{off}% off</span>}
        <span className="absolute inset-x-2 bottom-2 flex translate-y-3 items-center justify-center gap-2 rounded-lg bg-white/95 py-2 text-sm font-semibold text-leaf opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <FaEye /> View details
        </span>
      </a>

      <h3 className="mt-3 font-semibold leading-snug"><a href={link} className="hover:text-gold">{p.name}</a></h3>
      <p className="text-sm text-gray-500">{p.size}</p>

      <div className="mb-3 mt-auto pt-2">
        <p>
          <span className="text-lg font-bold text-leaf">{rs(p.price)}</span>
          {p.oldPrice && <s className="ml-2 text-sm text-gray-400">{rs(p.oldPrice)}</s>}
        </p>
        {save > 0 && <p className="text-xs font-medium text-sale">You save {rs(save)}</p>}
      </div>

      <button onClick={onAdd} className="flex items-center justify-center gap-2 rounded-full bg-leaf py-2.5 font-semibold text-white active:scale-95">
        <FaCartPlus /> Add to cart
      </button>
    </article>
  );
}