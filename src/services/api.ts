// All backend communication lives in this file.
// Set VITE_API_URL in .env to use your server. When it is empty, demo data is used.
//   GET  {API}/products -> Product[]
//   POST {API}/orders   (OrderPayload) -> { orderId: string }
// The server must calculate prices and delivery itself; never trust the browser.
import type { OrderPayload, Product } from "../types";

const API = import.meta.env.VITE_API_URL as string | undefined;
export const isDemo = !API;

const p = (id: string, name: string, category: string, size: string, price: number, oldPrice: number): Product =>
  ({ id, name, category, size, price, oldPrice, image: `/images/${id}.jpg` });

const demo: Product[] = [
  p("cocoa-wash", "Coco Butter Body Wash", "Body wash", "250 ml", 850, 1100),
  p("bridal-ubtan", "Bridal Ubtan", "Ubtan", "200 g", 750, 950),
  p("gluta-cream", "Glutathione Whitening Cream", "Face cream", "50 g", 1450, 1800),
  p("zafrani-cream", "Hand and Feet Whitening Zafrani Cream", "Hand and feet", "100 g", 900, 1150),
  p("shampoo", "Herbal Shampoo", "Shampoo and conditioner", "250 ml", 800, 1000),
  p("conditioner", "Herbal Conditioner", "Shampoo and conditioner", "250 ml", 850, 1050),
  p("hair-oil", "Herbal Hair Oil", "Hair oil", "200 ml", 700, 900),
];

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(API + path, { headers: { "Content-Type": "application/json" }, ...init });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export const getProducts = (): Promise<Product[]> =>
  isDemo ? Promise.resolve(demo) : request<Product[]>("/products");

export const placeOrder = (order: OrderPayload): Promise<{ orderId: string }> =>
  isDemo
    ? Promise.resolve({ orderId: "DEMO-" + Date.now().toString().slice(-6) })
    : request("/orders", { method: "POST", body: JSON.stringify(order) });

//   GET  {API}/orders/{orderId}?phone=03XXXXXXXXX -> { status: string }
export const trackOrder = (orderId: string, phone: string): Promise<{ status: string }> =>
  isDemo
    ? Promise.resolve({ status: "Tracking is not connected yet. Please contact us about your order." })
    : request(`/orders/${encodeURIComponent(orderId)}?phone=${encodeURIComponent(phone)}`);