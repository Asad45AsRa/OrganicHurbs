export interface Product { id: string; name: string; category: string; size: string; price: number; oldPrice?: number; image: string; }
export interface CartItem { product: Product; qty: number; }
export interface Customer { name: string; phone: string; address: string; city: string; notes: string; }
export interface OrderPayload { customer: Customer; items: { productId: string; qty: number }[]; paymentMethod: "COD"; }
export const rs = (n: number) => "Rs. " + n.toLocaleString("en-PK");
