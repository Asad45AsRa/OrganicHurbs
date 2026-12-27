import { FaBoxOpen, FaCartShopping, FaHouse, FaLeaf, FaMoneyBillWave, FaTruck } from "react-icons/fa6";
import Img from "../components/Img";

const values = [
  { Icon: FaLeaf, title: "Herbal range", text: "Care for skin and hair, from ubtan and creams to shampoo and oil." },
  { Icon: FaMoneyBillWave, title: "Cash on delivery", text: "You pay when the parcel reaches you, with no card needed." },
  { Icon: FaTruck, title: "Free delivery", text: "Delivery is free on orders of Rs. 2,999 or more, otherwise Rs. 200." },
];
const steps = [
  { Icon: FaCartShopping, title: "1. Choose", text: "Pick your products and sizes and add them to the cart." },
  { Icon: FaHouse, title: "2. Check out", text: "Enter your name, mobile number and address." },
  { Icon: FaBoxOpen, title: "3. Receive", text: "Get your parcel and pay in cash." },
];
const card = "rounded-3xl border border-gray-100 bg-white p-6 shadow-md transition hover:-translate-y-2 hover:shadow-xl";

export default function About() {
  return (
    <>
      <section className="bg-mint px-4 py-14 text-center">
        <span className="rounded-full border border-gold px-4 py-1 text-sm text-gold">About us</span>
        <h1 className="mt-4 text-5xl font-bold text-leaf">Care inspired by herbs</h1>
        <p className="mx-auto mt-3 max-w-xl text-lg">Organic Herbs is an online store for everyday herbal skin and hair care in Pakistan.</p>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2">
        <img src="/images/about.jpeg" alt="Mortar, herbs and product bottles" className="w-full rounded-3xl shadow-xl" />
        <div>
          <h2 className="text-4xl font-bold text-leaf">Our story</h2>
          {/* Replace these two paragraphs with your real story. */}
          <p className="mt-4">We bring familiar herbal ingredients such as ubtan, coco butter and zafran into simple products you can use at home.</p>
          <p className="mt-3">Our aim is to make ordering easy, with clear prices, clear product details and payment on delivery.</p>
          <a href="#/shop" className="mt-6 inline-block rounded-full bg-leaf px-8 py-3 font-semibold text-white">Explore products</a>
        </div>
      </section>

      {[["Why shop with us", values], ["How ordering works", steps]].map(([heading, items]) => (
        <section key={heading as string} className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="mb-6 text-center text-4xl font-bold text-leaf">{heading as string}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {(items as typeof values).map(({ Icon, title, text }) => (
              <div key={title} className={card}>
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-2xl text-leaf"><Icon /></span>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}