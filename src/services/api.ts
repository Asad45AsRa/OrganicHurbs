// All backend calls live here. The server is server.js.
import { useEffect, useState } from "react";
import type { Customer, OrderPayload, Product } from "../types";

const API = (import.meta.env.VITE_API_URL as string | undefined) || "/api";
export const isDemo = false;

async function request<T>(path: string, method = "GET", data?: unknown, token?: string): Promise<T> {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || out === null) throw new Error(out?.error ?? "Server is not reachable");
  return out as T;
}

export interface Settings { bannerTitle: string; bannerText: string; saleTitle: string; soldTitle: string; best: string[]; }
export const getSettings = () => request<Settings>("/settings");
export function useSettings() {
  const [s, setS] = useState<Settings | null>(null);
  useEffect(() => { getSettings().then(setS).catch(() => {}); }, []);
  return s;
}

export const getProducts = () => request<Product[]>("/products");
export const placeOrder = (order: OrderPayload) => request<{ orderId: string }>("/orders", "POST", order);
export const trackOrder = (id: string, phone: string) => request<{ status: string }>(`/orders/${encodeURIComponent(id)}?phone=${encodeURIComponent(phone)}`);

interface Order { id: string; date: string; status: string; total: number; customer: Customer; lines: { name: string; qty: number; price: number }[]; }

export const admin = {
  login: (email: string, password: string) => request<{ token: string }>("/admin/login", "POST", { email, password }),
  orders: (t: string) => request<Order[]>("/admin/orders", "GET", undefined, t),
  status: (t: string, id: string, status: string) => request<Order>("/admin/orders", "PUT", { id, status }, t),
  saveProducts: (t: string, list: Product[]) => request<Product[]>("/admin/products", "PUT", list, t),
  saveSettings: (t: string, s: Settings) => request<Settings>("/admin/settings", "PUT", s, t),
  image: (t: string, id: string, data: string) => request<{ ok: boolean }>("/admin/image", "POST", { id, data }, t),
};