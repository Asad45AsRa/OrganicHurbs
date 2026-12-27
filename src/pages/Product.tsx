import { useState } from "react";
import { FaCartPlus, FaCheck, FaLeaf, FaMinus, FaMoneyBillWave, FaPlus, FaTruck } from "react-icons/fa6";
import Img from "../components/Img";
import { rs, type Product } from "../types";

// SAMPLE text and extra sizes. Replace them with your real details and prices.
const INFO: Record<string, { tagline?: string; about: string; use: string; extra: [size: string, price: number, oldPrice: number] }> = {
  "cocoa-wash": { tagline: "Creamy, moisture-rich cleansing for soft, smooth and glowing skin.", about: "Turn every shower into a nourishing ritual with Organic Herbs Cocoa Butter Body Wash. Enriched with the comforting richness of cocoa butter, this gentle formula lifts away daily dirt, sweat and buildup without stripping your skin’s natural moisture, leaving it clean, velvety soft, hydrated and lightly refreshed.", use: "Lather on wet skin, then rinse.", extra: ["500 ml", 1800, 2350] },
  "bridal-ubtan": { about: "A traditional ubtan powder for face and body.", use: "Mix with water or rose water, apply, let it dry a little and rinse.", extra: ["400 g", 1500, 1950] },
  "gluta-cream": { tagline: "Daily antioxidant support for radiant, healthy-looking skin.", about: "Elevate your daily wellness and skincare routine with Organic Herbs Glutathione. Crafted for customers looking to support natural cellular defense against everyday oxidative stress, this formula fits alongside balanced nutrition, hydration and sun protection to promote a brighter, more even-looking complexion over time.", use: "Patch test first, then apply a small amount to clean skin.", extra: ["100 g", 2600, 3200] },
  "zafrani-cream": { tagline: "Saffron-infused hydration for soft, smooth and radiant skin.", about: "Pamper dry, tired hands and feet with Organic Hand & Feet Zafrani Cream. Infused with saffron (zafran), this fast-absorbing daily cream helps soften rough patches, restore moisture and revive dull, uneven-looking skin, leaving hands and feet velvety smooth and refreshed without a greasy finish.", use: "Massage into clean hands and feet.", extra: ["200 g", 1600, 2000] },
  shampoo: { tagline: "Gentle herbal cleansing for clean, strong and healthy-looking hair.", about: "Refresh your scalp and strands with Organic Herbs Organic Shampoo. Crafted with a gentle, herbal-inspired formula, this everyday cleanser lifts away excess oil, dust and product buildup without leaving your hair feeling stripped or dry, supporting cleaner roots, softer lengths and healthy-looking shine with every wash.", use: "Massage into wet hair and scalp, then rinse.", extra: ["500 ml", 1450, 1800] },
  conditioner: { tagline: "Deep hydration, effortless detangling and silky-smooth shine.", about: "Give your hair a soft, manageable finish after every wash with Organic Herbs Conditioner. Crafted with a nourishing, herbal-inspired blend, this formula locks in essential moisture, smooths rough cuticles and helps tame everyday frizz, leaving your strands silky, bouncy and easier to comb without weighing them down.", use: "Apply to hair lengths, wait two minutes and rinse.", extra: ["500 ml", 1550, 1900] },
  "hair-oil": { tagline: "100% Pure Herbal Hair Oil: deep root nourishment for stronger, healthier-looking hair.", about: "Give your scalp and roots the focused care they need with Organic Herbs 100% Pure Hair Oil. Designed as a pre-wash conditioning treatment, this herbal oil helps nourish dry strands, support scalp comfort and reduce everyday breakage so hair feels softer and easier to manage.", use: "Massage into the scalp and wash out later.", extra: ["500 ml", 1250, 1600] },
};

// Replace "Add ..." lines with the exact details from your product labels.
const DETAILS: Record<string, { points: string[]; ingredients: string }> = {
  "cocoa-wash": { points: ["Rich moisture and hydration: cocoa butter helps soften dry, rough skin in the shower.", "Gentle everyday cleansing: removes impurities with a comfortable, non-tight feel.", "Silky-smooth texture: leaves skin supple, nourished and smoother after rinsing.", "Healthy-looking glow: helps revive dull, dry skin with regular use."], ingredients: "Add the full ingredient list from your label." },
  "bridal-ubtan": { points: ["Traditional powder form", "For face and body", "Mix fresh before each use"], ingredients: "Add the full ingredient list from your label." },
  "gluta-cream": { points: ["Antioxidant defense: helps neutralize free radicals linked to dullness and environmental stress.", "Radiance and tone support: supports clearer, fresher, more uniform-looking skin with consistent use.", "Routine-friendly: complements your skincare and healthy lifestyle habits.", "Brand-matched quality: created to pair with the rest of your Organic Herbs self-care lineup."], ingredients: "Add the full ingredient list from your label." },
  "zafrani-cream": { points: ["Saffron radiance: helps brighten the look of dull skin for a more even-looking tone.", "Deep hydration and softness: replenishes moisture to dry hands, rough knuckles and cracked heels.", "Smooth, non-greasy finish: absorbs comfortably for daytime or overnight care.", "Gentle daily conditioning: protects against dryness from harsh soaps and weather changes."], ingredients: "Add the full ingredient list from your label." },
  shampoo: { points: ["Deep yet gentle cleansing: removes daily dirt, sweat and scalp buildup while keeping natural comfort.", "Hair fall and strength support: helps reduce breakage during washing so fragile strands feel stronger.", "Soft, fresh and bouncy finish: hair feels light, clean and easy to manage.", "Daily herbal care: pairs with Organic Herbs Hair Oil and Organic Conditioner."], ingredients: "Add the full ingredient list from your label." },
  conditioner: { points: ["Deep moisture and softness: restores hydration to dry, dull lengths for a noticeably softer touch.", "Effortless detangling: loosens knots quickly to reduce breakage while combing.", "Frizz and smoothness control: smooths rough texture for a sleeker, polished look.", "Natural shine and manageability: brings back luster while keeping hair light and easy to style."], ingredients: "Add the full ingredient list from your label." },
  "hair-oil": { points: ["Root and scalp nourishment: helps condition the scalp and keep dryness under control.", "Breakage and hair fall support: strengthens fragile lengths to minimize snapping during combing.", "Softness and natural gloss: restores smoothness to dull, tired hair without heavy buildup.", "Herbal routine essential: pairs naturally with your weekly wash day for fuller-looking results."], ingredients: "Add the full ingredient list from your label." },
};

const TABS = ["Description", "Ingredients", "How to use", "Safety and storage", "Delivery and returns"];

export default function ProductPage({ product, onAdd }: { product: Product; onAdd: (p: Product, qty: number) => void }) {
  const [big, setBig] = useState(false);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(TABS[0]);
  const info = INFO[product.id];
  const details = DETAILS[product.id];
  const { size = "", price = 0, oldPrice } = product.extra ?? {};
  const chosen: Product = big && size
    ? { ...product, id: `${product.id}:${size}`, name: `${product.name} (${size})`, size, price, oldPrice }
    : product;
  const save = chosen.oldPrice ? chosen.oldPrice - chosen.price : 0;
  const step = "flex h-12 w-12 items-center justify-center hover:bg-mint";

  const content: Record<string, string> = {
    "Description": `${product.about || info?.about || ""} Size: ${chosen.size}. Category: ${product.category}.`,
    "Ingredients": details?.ingredients ?? "",
    "How to use": info?.use ?? "",
    "Safety and storage": "For external use only. Patch test on your inner arm and wait 24 hours before full use. Stop if you notice irritation. Keep away from eyes and children. Store closed in a cool, dry place and check the expiry date on the pack.",
    "Delivery and returns": "Cash on delivery. Delivery is Rs. 200, or free on orders of Rs. 2,999 or more. See the Returns page for damaged or wrong items.",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="mb-6 text-sm text-gray-500"><a href="#/" className="hover:text-leaf">Home</a> / <a href="#/shop" className="hover:text-leaf">Shop</a> / <span className="text-leaf">{product.name}</span></p>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="group relative self-start overflow-hidden rounded-3xl bg-mint shadow-lg md:sticky md:top-36">
          <Img name={product.id} alt={product.name} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-110" />
          {save > 0 && <span className="absolute left-4 top-4 rounded-full bg-sale px-4 py-1.5 text-sm font-semibold text-white">Save {rs(save)}</span>}
        </div>

        <div>
          <span className="rounded-full bg-mint px-4 py-1 text-sm font-medium text-leaf">{product.category}</span>
          <h1 className="mt-3 text-4xl font-bold text-leaf lg:text-5xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-semibold">{rs(chosen.price)}{chosen.oldPrice && <s className="ml-3 text-lg font-normal text-gray-400">{rs(chosen.oldPrice)}</s>}</p>
          <p className="mt-4 text-gray-600">{product.about || info?.tagline || info?.about}</p>

          <ul className="mt-4 space-y-2">
            {details?.points.map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-mint text-xs text-leaf"><FaCheck /></span>{t}</li>
            ))}
          </ul>

          <p className="mb-2 mt-6 font-medium">Size</p>
          <div className="flex gap-3">
            {[product.size, size].filter(Boolean).map((s, i) => (
              <button key={s} aria-pressed={big === (i === 1)} onClick={() => setBig(i === 1)}
                className={`rounded-full border-2 px-6 py-2 font-medium ${big === (i === 1) ? "border-leaf bg-leaf text-white" : "border-gray-200 hover:border-leaf"}`}>{s}</button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center overflow-hidden rounded-full border-2 border-gray-200">
              <button className={step} aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))}><FaMinus /></button>
              <span className="w-10 text-center font-semibold">{qty}</span>
              <button className={step} aria-label="More" onClick={() => setQty(qty + 1)}><FaPlus /></button>
            </div>
            <button onClick={() => onAdd(chosen, qty)} className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-leaf px-6 py-3 font-semibold text-white hover:shadow-lg">
              <FaCartPlus /> Add to cart, {rs(chosen.price * qty)}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm">
            {[[FaTruck, "Free from Rs. 2,999"], [FaMoneyBillWave, "Cash on delivery"], [FaLeaf, "Herbal care"]].map(([Icon, text]) => {
              const I = Icon as typeof FaLeaf;
              return <div key={text as string} className="rounded-2xl border border-gray-100 p-3 shadow-sm"><I className="mx-auto mb-1 text-2xl text-leaf" />{text as string}</div>;
            })}
          </div>
        </div>
      </div>

      <section className="mt-14 overflow-hidden rounded-3xl border border-gray-100 shadow-md">
        <div className="flex overflow-x-auto bg-mint p-2">
          {TABS.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-full px-5 py-2 font-medium ${tab === t ? "bg-leaf text-white" : "text-leaf hover:bg-white"}`}>{t}</button>
          ))}
        </div>
        <p key={tab} className="min-h-32 p-6 leading-relaxed text-gray-700">{content[tab]}</p>
      </section>
    </div>
  );
}