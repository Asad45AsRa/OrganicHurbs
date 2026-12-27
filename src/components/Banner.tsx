import { useState } from "react";
import { FaChevronLeft, FaChevronRight, FaGift, FaLeaf, FaMoneyBillWave, FaTruck } from "react-icons/fa6";
import Img from "./Img";
import { useSettings } from "../services/api";

// Add more names, e.g. "banner2", to turn this into a slider. Arrows appear automatically.
const SLIDES = ["banner"];

const perks = [
  { Icon: FaTruck, text: "Free delivery", sub: "On orders of Rs. 2,999 or more" },
  { Icon: FaMoneyBillWave, text: "Cash on delivery", sub: "Pay when your parcel arrives" },
  { Icon: FaLeaf, text: "Herbal care", sub: "For your skin and hair" },
];

const arrow = "absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white md:flex";

export default function Banner() {
  const settings = useSettings();
  const [slide, setSlide] = useState(0);
  const move = (step: number) => setSlide((s) => (s + step + SLIDES.length) % SLIDES.length);

  return (
    <>
      <section className="relative w-full bg-mint md:aspect-[33/10] md:min-h-[400px]">
        <div className="md:absolute md:inset-y-0 md:right-0 md:w-[55%] md:[mask-image:linear-gradient(to_right,transparent,black_18%)]">
          <Img name="banner1" alt="Organic Herbs shampoo, hair oil and coco butter"
            className="h-auto w-full md:h-full md:object-cover" />
        </div>

        <div className="relative mx-auto flex h-full max-w-6xl items-center px-4 py-8 md:absolute md:inset-0 md:py-0">
          <div className="flex max-w-md flex-col items-start gap-5">
            <h1 className="text-5xl font-bold leading-tight text-leaf">{settings?.bannerTitle ?? "New Year Sale 2027"}</h1>
            <p className="text-lg">{settings?.bannerText ?? "Special prices on herbal skin and hair care."}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#products" className="flex items-center gap-2 rounded-lg bg-sale px-7 py-3 font-semibold text-white shadow-[0_5px_0_#8a2f1f]">
                <FaGift /> Shop the sale
              </a>
              <a href="#/shop" className="rounded-lg border border-leaf bg-white px-7 py-3 font-semibold text-leaf">
                All products
              </a>
            </div>
          </div>
        </div>
      </section>

      <ul className="mx-auto grid max-w-6xl gap-4 px-4 pt-8 sm:grid-cols-3">
        {perks.map(({ Icon, text, sub }) => (
          <li key={text}
            className="group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-gray-100 bg-white p-5 shadow-md transition duration-300 hover:-translate-y-2 hover:border-leaf hover:shadow-xl">
            <Icon aria-hidden className="absolute -bottom-4 -right-3 text-8xl text-leaf/5 transition duration-500 group-hover:-rotate-12 group-hover:scale-125" />
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-mint text-2xl text-leaf transition duration-300 group-hover:rotate-6 group-hover:bg-leaf group-hover:text-white">
              <Icon />
            </span>
            <div className="relative">
              <p className="font-display text-2xl font-bold leading-tight text-leaf">{text}</p>
              <p className="text-sm text-gray-500">{sub}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}