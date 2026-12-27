// Edit this text so it matches how your business really works.
const pages: Record<string, { title: string; blocks: [string, string][] }> = {
  about: { title: "About us", blocks: [
    ["What we sell", "Body wash, ubtan, face and hand creams, shampoo, conditioner and hair oil."],
    ["How to shop", "Add products to your cart, enter your address and pay cash when the parcel arrives."]] },
  delivery: { title: "Delivery and payment", blocks: [
    ["Delivery charge", "Rs. 200 per order. Free on orders of Rs. 2,999 or more."],
    ["Payment", "Cash on delivery."]] },
  faq: { title: "Frequently asked questions", blocks: [
    ["How do I order?", "Press Add to cart, open the cart and choose Checkout."],
    ["Do I need an account?", "No. Your name, mobile number and address are enough."],
    ["Should I patch test?", "Yes. Try a little on your inner arm and wait 24 hours before full use."]] },
  returns: { title: "Returns and refunds", blocks: [
    ["Damaged or wrong item", "Contact us with your order number and a photo of the parcel and product."],
    ["Return period", "Add your number of days and conditions here."],
    ["Refunds", "Add how and when you refund cash on delivery orders."]] },
  contact: { title: "Contact us", blocks: [
    ["Phone and WhatsApp", "Add your number here."],
    ["Email", "Add your email here."]] },
};

export default function Info({ page }: { page: string }) {
  const { title, blocks } = pages[page];
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-5xl font-bold text-leaf">{title}</h1>
      {blocks.map(([q, a]) => (
        <details key={q} open={page !== "faq"} className="border-b border-gray-200 py-4">
          <summary className="cursor-pointer font-display text-2xl font-bold">{q}</summary>
          <p className="mt-2 text-gray-700">{a}</p>
        </details>
      ))}
    </div>
  );
}