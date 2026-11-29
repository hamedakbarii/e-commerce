const API = "/api/cart";
const SESSION_KEY = "cart-session-id";

export interface ShoppingCart {
  id: number;
  sessionId: string;
  userId: number | null;
  createdAt: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  unitPrice: number;
  quantity: number;
  discountValue: number | null;
  totalPrice: number;
  createdAt: string;
}

export interface Order {
  id: number;
  shoppingCartId: number;
  totalAmount: number;
  status: number;
  taxAmount: number;
  termsAccepted: boolean;
  shippingAddress: string | null;
  mobileNumber: string | null;
  trackingNumber: string | null;
  displayId: number;
  createdAt: string;
  orderItems: OrderItem[];
}

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function getSessionId(): string {
  if (typeof window === "undefined") return "";

  let sessionId = window.localStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = createSessionId();
    window.localStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
}

export function setSessionId(sessionId: string) {
  if (typeof window !== "undefined" && sessionId) {
    window.localStorage.setItem(SESSION_KEY, sessionId);
  }
}

function getErrorMessage(data: unknown, fallback: string) {
  if (!data || typeof data !== "object") return fallback;
  const body = data as { message?: string; error?: string; errors?: unknown };

  if (Array.isArray(body.errors) && typeof body.errors[0] === "string") {
    return body.errors[0];
  }

  return body.message || body.error || fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const response = await fetch(`${API}/${path}`, {
    ...init,
    headers: init?.body
      ? { "Content-Type": "application/json", ...init.headers }
      : init?.headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "خطا در ارتباط با سبد خرید"));
  }

  return (data?.data ?? null) as T | null;
}

async function requestOrNull<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API}/${path}`);
  const data = await response.json().catch(() => null);

  // The backend responds with 400 when no cart/order exists for the session yet.
  if (response.status === 400) return null;

  if (!response.ok) {
    throw new Error(getErrorMessage(data, "خطا در ارتباط با سبد خرید"));
  }

  return (data?.data ?? null) as T | null;
}

export const cartService = {
  getCartBySession: (sessionId: string) =>
    requestOrNull<ShoppingCart>(`ShoppingCart/session/${sessionId}`),

  getCartByUser: (userId: number) =>
    requestOrNull<ShoppingCart>(`ShoppingCart/user/${userId}`),

  createCart: (sessionId: string, userId: number | null) =>
    request<number>("ShoppingCart", {
      method: "POST",
      body: JSON.stringify({ sessionId, userId }),
    }),

  linkUser: (cartId: number, userId: number) =>
    request<null>(`ShoppingCart/${cartId}/link-user`, {
      method: "PUT",
      body: JSON.stringify({ cartId, userId }),
    }),

  getOrderBySession: (sessionId: string) =>
    requestOrNull<Order>(`Order/session/${sessionId}`),

  getOrderById: (orderId: number) => requestOrNull<Order>(`Order/${orderId}`),

  getActiveOrderByCart: (cartId: number) =>
    requestOrNull<Order>(`Order/cart/${cartId}/active`),

  getOrders: () => requestOrNull<Order[]>("Order"),

  createOrder: (shoppingCartId: number) =>
    request<number>("Order", {
      method: "POST",
      body: JSON.stringify({
        shoppingCartId,
        shippingAddress: null,
        mobileNumber: null,
      }),
    }),

  addItem: (orderId: number, productId: number, quantity: number) =>
    request<null>(`Order/${orderId}/items`, {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    }),

  updateItem: (orderId: number, itemId: number, quantity: number) =>
    request<null>(`Order/${orderId}/items`, {
      method: "PUT",
      body: JSON.stringify({ id: itemId, quantity }),
    }),

  removeItem: (itemId: number) =>
    request<null>(`Order/items/${itemId}`, { method: "DELETE" }),
};