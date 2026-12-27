import { FaGift, FaLeaf, FaMoneyBillWave, FaTruck } from "react-icons/fa6";
import Img from "./Img";

const perks = [
  { Icon: FaTruck, text: "Free delivery from Rs. 2,999" },
  { Icon: FaMoneyBillWave, text: "Cash on delivery" },
  { Icon: FaLeaf, text: "Herbal skin and hair care" },
];

export default function Banner() {
  return (
    <>
      <section className="border-b border-gray-200 bg-mint">
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 md:grid-cols-2">
          <div className="flex flex-col items-start gap-4">
            <h1 className="text-4xl font-extrabold text-leaf sm:text-5xl">New Year Sale 2027</h1>
            <p className="max-w-md text-lg">Special prices on herbal skin and hair care for a fresh start to the year.</p>
            <a href="#products" className="flex items-center gap-2 rounded-lg bg-sale px-6 py-3 font-semibold text-white shadow-[0_5px_0_#7a1812] active:translate-y-1 active:shadow-none">
              <FaGift /> Shop the sale
            </a>
          </div>
          <Img name="banner" alt="Herbal shampoo, hair oil and body wash" className="w-full rounded-2xl" />
        </div>
      </section>
      <ul className="mx-auto grid max-w-6xl gap-4 px-4 pt-8 sm:grid-cols-3">
        {perks.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-3 font-semibold">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-leaf text-xl text-white shadow-[0_5px_0_#123b25]"><Icon /></span>
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}
