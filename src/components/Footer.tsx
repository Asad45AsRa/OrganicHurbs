import { FaArrowUp, FaChevronRight, FaFacebookF, FaInstagram, FaLeaf, FaTiktok, FaWhatsapp } from "react-icons/fa6";

// Put your own page links here.
const SOCIAL = [
  { name: "Facebook", Icon: FaFacebookF, url: "https://facebook.com/" },
  { name: "Instagram", Icon: FaInstagram, url: "https://www.instagram.com/organicherbs._?utm_source=qr&lqvp=dXFkOW1mY20waWU2" },
  { name: "TikTok", Icon: FaTiktok, url: "https://tiktok.com/" },
  { name: "WhatsApp", Icon: FaWhatsapp, url: "https://wa.me/message/YFE6XBPJLCT5L1" },
];

export function Footer({ categories }: { categories: string[] }) {
  const columns = [
    { title: "Shop", items: categories.map((c) => [c, `#/shop/${encodeURIComponent(c)}`]) },
    { title: "Help", items: [["Track order", "#/track"], ["Returns", "#/returns"], ["Delivery", "#/delivery"], ["FAQs", "#/faq"], ["Contact", "#/contact"]] },
    { title: "Company", items: [["About", "#/about"], ["All products", "#/shop"], ["Best sellers", "#/best-sellers"]] },
  ];

  return (
    <footer className="relative mt-16 border-t-2 border-leaf/30 bg-mint text-gray-700">
      <FaLeaf aria-hidden className="pointer-events-none absolute bottom-10 right-4 text-[11rem] text-leaf/5" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <a href="#/" className="flex items-center gap-3 font-display text-3xl font-bold text-leaf">
            <img src="/logo.jpg" alt="" className="h-14 w-14 rounded-full object-cover shadow-lg" />
            Organic Herbs
          </a>
          <p className="mt-4 max-w-xs">Herbal skin and hair care, paid for in cash when it arrives.</p>
          <div className="mt-5 flex gap-3">
            {SOCIAL.map(({ name, Icon, url }) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-leaf shadow transition hover:-translate-y-1 hover:bg-leaf hover:text-white">
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {columns.map(({ title, items }) => (
          <div key={title}>
            <h3 className="font-bold text-leaf">{title}</h3>
            <span className="mb-4 mt-1 block h-0.5 w-10 rounded bg-gold" />
            <ul className="space-y-2.5">
              {items.map(([text, href]) => (
                <li key={text}>
                  <a href={href} className="group flex items-center gap-2 transition-all hover:translate-x-1 hover:text-leaf">
                    <FaChevronRight className="text-[10px] text-gold opacity-50 group-hover:opacity-100" />{text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="relative border-t border-leaf/15">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-sm">
          <p>© {new Date().getFullYear()} Organic Herbs</p>
          <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf text-white shadow transition hover:-translate-y-1">
            <FaArrowUp />
          </button>
        </div>
      </div>
    </footer>
  );
}