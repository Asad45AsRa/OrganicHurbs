import { useState, type FormEvent } from "react";
import { placeOrder, isDemo } from "../services/api";
import { rs, type CartItem, type Customer } from "../types";

interface Props { items: CartItem[]; onQty: (id: string, delta: number) => void; onClear: () => void; onClose: () => void; }
const empty: Customer = { name: "", phone: "", address: "", city: "", notes: "" };
const field = "w-full rounded-md border border-gray-300 px-3 py-2";

export default function CartDrawer({ items, onQty, onClear, onClose }: Props) {
  const [checkout, setCheckout] = useState(false);
  const [c, setC] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const delivery = subtotal >= 2999 ? 0 : 200;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await placeOrder({ customer: c, paymentMethod: "COD", items: items.map((i) => ({ productId: i.product.id, qty: i.qty })) });
      setOrderId(res.orderId); onClear();
    } catch {
      setError("Your order was not sent. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  const input = (key: keyof Customer, label: string, extra: object = {}) => (
    <input className={field} placeholder={label} aria-label={label} required value={c[key]}
      onChange={(e) => setC({ ...c, [key]: e.target.value })} {...extra} />
  );

  return (
    <div className="fixed inset-0 z-20 flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-md overflow-y-auto bg-white p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex justify-between">
          <h2 className="text-xl font-extrabold">{checkout ? "Checkout" : "Your cart"}</h2>
          <button onClick={onClose}>Close</button>
        </div>
        {orderId ? (
          <p>Thank you. Your order <b>{orderId}</b> is placed. Please pay in cash when it arrives.{isDemo && " (Demo mode: nothing was sent to a server.)"}</p>
        ) : items.length === 0 ? (
          <p>Your cart is empty. Add a product to get started.</p>
        ) : (
          <>
            {items.map(({ product, qty }) => (
              <div key={product.id} className="flex items-center justify-between gap-3 border-b border-gray-100 py-3">
                <div><p className="font-semibold">{product.name}</p><p className="text-sm">{rs(product.price * qty)}</p></div>
                <div className="flex items-center gap-2">
                  <button aria-label={`Remove one ${product.name}`} className="h-8 w-8 rounded border" onClick={() => onQty(product.id, -1)}>-</button>
                  <span>{qty}</span>
                  <button aria-label={`Add one ${product.name}`} className="h-8 w-8 rounded border" onClick={() => onQty(product.id, 1)}>+</button>
                </div>
              </div>
            ))}
            <div className="my-4 space-y-1">
              <p>Subtotal: {rs(subtotal)}</p>
              <p>Delivery: {delivery ? rs(delivery) : "Free"}</p>
              <p className="font-extrabold">Total: {rs(subtotal + delivery)}</p>
            </div>
            {!checkout ? (
              <button onClick={() => setCheckout(true)} className="w-full rounded-md bg-leaf py-3 font-semibold text-white">Checkout</button>
            ) : (
              <form onSubmit={submit} className="space-y-3">
                {input("name", "Full name")}
                {input("phone", "Mobile number (03XXXXXXXXX)", { type: "tel", pattern: "03[0-9]{9}" })}
                {input("address", "Delivery address")}
                {input("city", "City")}
                {input("notes", "Order notes (optional)", { required: false })}
                <p className="text-sm">Payment method: cash on delivery</p>
                {error && <p className="text-sm text-sale">{error}</p>}
                <button disabled={busy} className="w-full rounded-md bg-leaf py-3 font-semibold text-white disabled:opacity-60">{busy ? "Placing order..." : "Place order"}</button>
              </form>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
