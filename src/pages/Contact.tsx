import { useState, type FormEvent } from "react";
import { FaClock, FaEnvelope, FaLocationDot, FaPhone, FaWhatsapp } from "react-icons/fa6";

// Put your real details here. WHATSAPP uses country code with no + or 0, e.g. 923XXXXXXXXX.
const WHATSAPP = "";
const details = [
    { Icon: FaPhone, title: "Phone", text: "03009830212" },
    { Icon: FaEnvelope, title: "Email", text: "danishzamankhan02@gmail.com" },
    { Icon: FaLocationDot, title: "Address", text: "Sahiwal" },
    { Icon: FaClock, title: "Support hours", text: "24/7" },
];
const faqs = [
    ["How do I track my order?", "Use the Track order link at the bottom of the page."],
    ["I received a damaged item.", "Send us your order number with a photo of the parcel and product."],
    ["Can I change my address?", "Contact us as soon as possible, before the parcel is sent."],
];
const field = "w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 focus:border-leaf focus:bg-white";

export default function Contact() {
    const [name, setName] = useState("");
    const [order, setOrder] = useState("");
    const [message, setMessage] = useState("");
    const [note, setNote] = useState("");

    function send(e: FormEvent) {
        e.preventDefault();
        if (!WHATSAPP) return setNote("Messaging is not set up yet. Please try again later.");
        const text = `Name: ${name}\nOrder: ${order || "-"}\n${message}`;
        window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    }

    return (
        <>
            <section className="bg-mint px-4 py-14 text-center">
                <h1 className="text-5xl font-bold text-leaf">Get in touch</h1>
                <p className="mx-auto mt-3 max-w-xl text-lg">Questions about a product or an order? Send us a message.</p>
            </section>

            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1fr_1.3fr]">
                <div className="space-y-4">
                    {details.map(({ Icon, title, text }) => (
                        <div key={title} className="flex items-center gap-4 rounded-3xl border border-gray-100 p-4 shadow-md transition hover:translate-x-2">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf text-xl text-white"><Icon /></span>
                            <div><h3 className="font-bold">{title}</h3><p className="text-gray-600">{text}</p></div>
                        </div>
                    ))}
                </div>
                <form onSubmit={send} className="space-y-4 rounded-3xl border border-gray-100 p-6 shadow-xl">
                    <h2 className="text-3xl font-bold text-leaf">Send a message</h2>
                    <input className={field} required aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
                    <input className={field} aria-label="Order number" placeholder="Order number (optional)" value={order} onChange={(e) => setOrder(e.target.value)} />
                    <textarea className={field} required rows={5} aria-label="Message" placeholder="How can we help?" value={message} onChange={(e) => setMessage(e.target.value)} />
                    <button className="flex w-full items-center justify-center gap-2 rounded-full bg-leaf py-3 font-semibold text-white"><FaWhatsapp /> Send on WhatsApp</button>
                    {note && <p role="status" className="text-sm text-sale">{note}</p>}
                </form>
            </div>

            <section className="bg-mint px-4 py-10">
                <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
                    <div className="text-center md:text-left">
                        <h1 className="text-5xl font-bold text-leaf">Get in touch</h1>
                        <p className="mt-3 max-w-md text-lg">Questions about a product or an order? Send us a message.</p>
                    </div>
                    <img src="/images/contact.jpeg" alt="Phone with chat messages" className="mx-auto w-full max-w-md rounded-3xl shadow-lg" />
                </div>
            </section>
        </>
    );
}