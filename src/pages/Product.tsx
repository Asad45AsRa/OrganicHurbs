import { useState } from "react";
import { FaCartPlus, FaMinus, FaPlus } from "react-icons/fa6";
import Img from "../components/Img";
import { rs, type Product } from "../types";

// SAMPLE text and extra sizes. Replace them with your real details and prices.
const INFO: Record<string, { about: string; use: string; extra: [size: string, price: number, oldPrice: number] }> = {
  "cocoa-wash": { about: "A body wash with coco butter for daily bathing.", use: "Lather on wet skin, then rinse.", extra: ["500 ml", 1500, 1950] },
  "bridal-ubtan": { about: "A traditional ubtan powder for face and body.", use: "Mix with water or rose water, apply, let it dry a little and rinse.", extra: ["400 g", 1350, 1700] },
  "gluta-cream": { about: "A face cream made with glutathione.", use: "Patch test first, then apply a small amount to clean skin.", extra: ["100 g", 2600, 3200] },
  "zafrani-cream": { about: "A zafrani cream for hands and feet.", use: "Massage into clean hands and feet.", extra: ["200 g", 1600, 2000] },
  shampoo: { about: "A herbal shampoo for regular hair washing.", use: "Massage into wet hair and scalp, then rinse.", extra: ["500 ml", 1450, 1800] },
  conditioner: { about: "A herbal conditioner to use after shampoo.", use: "Apply to hair lengths, wait two minutes and rinse.", extra: ["500 ml", 1550, 1900] },
  "hair-oil": { about: "A herbal hair oil for scalp massage.", use: "Massage into the scalp and wash out later.", extra: ["400 ml", 1250, 1600] },
};

export default function ProductPage({ product, onAdd }: { product: Product; onAdd: (p: Product, qty: number) => void }) {
  const [big, setBig] = useState(false);
  const [qty, setQty] = useState(1);
  const info = INFO[product.id];
  const [size, price, oldPrice] = info?.extra ?? ["", 0, 0];
  const chosen: Product = big && info
    ? { ...product, id: `${product.id}:${size}`, name: `${product.name} (${size})`, size, price, oldPrice }
    : product;
  const step = "flex h-11 w-11 items-center justify-center";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="mb-6 text-sm"><a href="#/" className="hover:underline">Home</a> / <a href="#/shop" className="hover:underline">Shop</a> / {product.name}</p>
      <div className="grid gap-10 md:grid-cols-2">
        <Img name={product.id} alt={product.name} className="aspect-square w-full rounded-2xl bg-gray-50 object-cover" />
        <div>
          <h1 className="text-4xl font-bold text-leaf">{product.name}</h1>
          <p className="my-4 text-2xl font-semibold">{rs(chosen.price)}{chosen.oldPrice && <s className="ml-3 text-base font-normal text-gray-400">{rs(chosen.oldPrice)}</s>}</p>
          <p>{info?.about}</p>
          <p className="mb-2 mt-6 font-medium">Size</p>
          <div className="flex gap-2">
            {[product.size, size].filter(Boolean).map((s, i) => (
              <button key={s} aria-pressed={big === (i === 1)} onClick={() => setBig(i === 1)}
                className={`rounded-md border px-5 py-2 ${big === (i === 1) ? "border-leaf bg-leaf text-white" : "border-gray-300"}`}>{s}</button>
            ))}
          </div>
          <p className="mb-2 mt-6 font-medium">Quantity</p>
          <div className="flex w-fit items-center rounded-md border border-gray-300">
            <button className={step} aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))}><FaMinus /></button>
            <span className="w-10 text-center">{qty}</span>
            <button className={step} aria-label="More" onClick={() => setQty(qty + 1)}><FaPlus /></button>
          </div>
          <button onClick={() => onAdd(chosen, qty)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-leaf py-3 font-medium text-white">
            <FaCartPlus /> Add to cart and order, {rs(chosen.price * qty)}
          </button>
          <h2 className="mt-8 border-t border-gray-200 pt-4 text-2xl font-bold">How to use</h2>
          <p>{info?.use}</p>
          <h2 className="mt-4 text-2xl font-bold">Delivery</h2>
          <p>Cash on delivery. Rs. 200, or free on orders of Rs. 2,999 or more.</p>
        </div>
      </div>
    </div>
  );
}