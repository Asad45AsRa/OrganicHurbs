import { useState, type FormEvent } from "react";
import { FaBoxOpen } from "react-icons/fa6";
import { trackOrder } from "../services/api";

export default function Track() {
  const [id, setId] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState("");
  const field = "w-full rounded-full border border-gray-300 px-5 py-3";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setResult("Checking...");
    try { setResult((await trackOrder(id.trim(), phone)).status); }
    catch { setResult("We could not find that order. Check the order number and mobile number."); }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 text-center">
      <FaBoxOpen className="mx-auto text-5xl text-gold" />
      <h1 className="my-4 text-5xl font-bold text-leaf">Track your order</h1>
      <form onSubmit={submit} className="space-y-3">
        <input className={field} required aria-label="Order number" placeholder="Order number" value={id} onChange={(e) => setId(e.target.value)} />
        <input className={field} required type="tel" pattern="03[0-9]{9}" aria-label="Mobile number" placeholder="Mobile number (03XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button className="w-full rounded-full bg-leaf py-3 font-medium text-white">Track order</button>
      </form>
      {result && <p role="status" className="mt-6 rounded-xl bg-mint p-4">{result}</p>}
    </div>
  );
}