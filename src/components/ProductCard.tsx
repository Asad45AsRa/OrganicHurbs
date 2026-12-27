import { FaCartPlus } from "react-icons/fa6";
import Img from "./Img";
import { rs, type Product } from "../types";

export default function ProductCard({ product: p, onAdd }: { product: Product; onAdd: () => void }) {
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <article className="flex flex-col rounded-lg border border-gray-200 p-3">
      <a href={`#/product/${p.id}`} className="relative flex aspect-square items-center justify-center rounded-md bg-gray-50">
        <Img name={p.id} alt={p.name} className="h-full w-full rounded-md object-cover" />
        {off > 0 && <span className="absolute right-2 top-2 rounded bg-sale px-2 py-1 text-xs font-semibold text-white">{off}% off</span>}
      </a>
      <h3 className="mt-3 font-semibold leading-snug"><a href={`#/product/${p.id}`} className="hover:text-gold">{p.name}</a></h3>
      <p className="text-sm text-gray-500">{p.size}</p>
      <p className="mb-3 mt-auto pt-2">
        <span className="font-extrabold">{rs(p.price)}</span>
        {p.oldPrice && <s className="ml-2 text-sm text-gray-400">{rs(p.oldPrice)}</s>}
      </p>
      <button onClick={onAdd} className="flex items-center justify-center gap-2 rounded-md border border-leaf py-2 font-semibold text-leaf hover:bg-leaf hover:text-white"><FaCartPlus /> Add to cart</button>
    </article>
  );
}