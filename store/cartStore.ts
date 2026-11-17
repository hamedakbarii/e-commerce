import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { productService } from "@/services/productService";
import {
  cartService,
  getSessionId,
  type Order,
  type OrderItem,
} from "@/services/cartService";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  /** Server-side identifier used for update/delete. */
  orderItemId?: number;
  /** True when the item could not be synced and only lives locally. */
  pendingSync?: boolean;
}

interface CartStore {
  items: CartItem[];
  cartId: number | null;
  orderId: number | null;
  isSyncing: boolean;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  initialize: (userId?: number | null) => Promise<void>;
  addItem: (item: CartItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

interface ProductSummary {
  title?: string;
  image?: string;
}

function extractProduct(response: unknown): ProductSummary | null {
  if (!response || typeof response !== "object") return null;

  const value = response as {
    data?: ProductSummary & { item?: ProductSummary; result?: ProductSummary };
    item?: ProductSummary;
    result?: ProductSummary;
    title?: string;
  };

  if (value.data) {
    if (value.data.item) return value.data.item;
    if (value.data.result) return value.data.result;
    return value.data;
  }
  if (value.item) return value.item;
  if (value.result) return value.result;
  return value.title ? value : null;
}

async function resolveProduct(productId: number): Promise<ProductSummary | null> {
  try {
    return extractProduct(await productService.getProduct(productId));
  } catch {
    return null;
  }
}

async function toCartItems(
  order: Order,
  existing: CartItem[],
): Promise<CartItem[]> {
  const known = new Map(existing.map((item) => [item.id, item]));

  return Promise.all(
    order.orderItems.map(async (orderItem: OrderItem) => {
      const previous = known.get(String(orderItem.productId));
      let name = previous?.name;
      let image = previous?.image;

      if (!name || !image) {
        const product = await resolveProduct(orderItem.productId);
        name = name ?? product?.title;
        image = image ?? product?.image;
      }

      return {
        id: String(orderItem.productId),
        name: name ?? `محصول #${orderItem.productId}`,
        price: orderItem.unitPrice,
        quantity: orderItem.quantity,
        image: image ?? "",
        orderItemId: orderItem.id,
      };
    }),
  );
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => {
      // Serializes every server mutation. Without this, `initialize` can run
      // while an add/update is in flight and push the same product twice.
      let queue: Promise<unknown> = Promise.resolve();
      const runExclusive = <T>(task: () => Promise<T>): Promise<T> => {
        const result = queue.then(task, task);
        queue = result.then(
          () => undefined,
          () => undefined,
        );
        return result;
      };

      /** Ensures a shopping cart + order exist for the current session. */
      const ensureOrderId = async (userId?: number | null): Promise<number | null> => {
        const sessionId = getSessionId();
        if (!sessionId) return null;

        let { cartId, orderId } = get();

        if (cartId == null) {
          const cart = await cartService.getCartBySession(sessionId);
          cartId = cart?.id ?? null;

          if (cartId == null) {
            cartId = await cartService.createCart(sessionId, userId ?? null);
          }

          set({ cartId });
        }

        if (userId != null && cartId != null) {
          await cartService.linkUser(cartId, userId).catch(() => undefined);
        }

        if (orderId == null && cartId != null) {
          const order = await cartService.getOrderBySession(sessionId);
          orderId = order?.id ?? null;

          if (orderId == null) {
            orderId = await cartService.createOrder(cartId);
          }

          set({ orderId });
        }

        return orderId;
      };

      const refreshFromServer = async () => {
        const sessionId = getSessionId();
        if (!sessionId) return;

        const order = await cartService.getOrderBySession(sessionId);
        if (!order) return;

        const serverItems = await toCartItems(order, get().items);
        const serverIds = new Set(serverItems.map((item) => item.id));
        // Keep items that still need syncing and are not on the server yet.
        const pending = get().items.filter(
          (item) => item.pendingSync && !serverIds.has(item.id),
        );

        set({
          items: [...serverItems, ...pending],
          orderId: order.id,
          cartId: order.shoppingCartId,
        });
      };

      /** Flags an item as local-only after a failed server sync. */
      const markPending = (item: CartItem) => {
        const items = get().items;
        const exists = items.some((entry) => entry.id === item.id);

        set({
          items: exists
            ? items.map((entry) =>
                entry.id === item.id ? { ...entry, pendingSync: true } : entry,
              )
            : [...items, { ...item, pendingSync: true }],
        });
      };

      return {
        items: [],
        cartId: null,
        orderId: null,
        isSyncing: false,
        hasHydrated: false,
        setHasHydrated: (value) => set({ hasHydrated: value }),

        initialize: async (userId) => {
          if (typeof window === "undefined") return;

          set({ isSyncing: true });

          try {
            await runExclusive(async () => {
              const orderId = await ensureOrderId(userId);
              if (orderId == null) return;

              const sessionId = getSessionId();
              const order = await cartService.getOrderBySession(sessionId);
              if (!order) return;

              // Push items that only exist locally (e.g. added while offline).
              const serverProductIds = new Set(
                order.orderItems.map((item) => item.productId),
              );
              const pending = get().items.filter(
                (item) =>
                  item.pendingSync && !serverProductIds.has(Number(item.id)),
              );

              for (const item of pending) {
                await cartService
                  .addItem(order.id, Number(item.id), item.quantity)
                  .catch(() => undefined);
              }

              await refreshFromServer();
            });
          } catch (error) {
            console.error("cart initialize error:", error);
          } finally {
            set({ isSyncing: false });
          }
        },

        addItem: async (item) => {
          const { items } = get();
          const existing = items.find((entry) => entry.id === item.id);

          if (existing) {
            set({
              items: items.map((entry) =>
                entry.id === item.id
                  ? { ...entry, quantity: entry.quantity + item.quantity }
                  : entry,
              ),
            });
          } else {
            set({ items: [...items, item] });
          }

          try {
            await runExclusive(async () => {
              const orderId = await ensureOrderId();
              if (orderId == null) return;

              await cartService.addItem(orderId, Number(item.id), item.quantity);
              await refreshFromServer();
            });
          } catch (error) {
            console.error("cart addItem error:", error);
            markPending(item);
            toast.error("اتصال به سرور برقرار نشد؛ سبد به‌صورت محلی ذخیره شد");
          }
        },

        removeItem: async (id) => {
          const item = get().items.find((entry) => entry.id === id);
          if (!item) return;

          set({ items: get().items.filter((entry) => entry.id !== id) });

          if (item.orderItemId == null) return;

          try {
            await runExclusive(() => cartService.removeItem(item.orderItemId!));
          } catch (error) {
            console.error("cart removeItem error:", error);
            toast.error("حذف از سرور ناموفق بود");
          }
        },

        updateQuantity: async (id, quantity) => {
          if (quantity <= 0) {
            await get().removeItem(id);
            return;
          }

          const item = get().items.find((entry) => entry.id === id);
          if (!item) return;

          set({
            items: get().items.map((entry) =>
              entry.id === id ? { ...entry, quantity } : entry,
            ),
          });

          if (item.orderItemId == null) return;

          try {
            await runExclusive(async () => {
              const orderId = get().orderId;
              if (orderId == null) return;
              await cartService.updateItem(orderId, item.orderItemId!, quantity);
            });
          } catch (error) {
            console.error("cart updateQuantity error:", error);
            toast.error("بروزرسانی سرور ناموفق بود");
          }
        },

        clearCart: async () => {
          const items = get().items;
          set({ items: [] });

          const serverItemIds = items
            .filter((item) => item.orderItemId != null)
            .map((item) => item.orderItemId!);

          if (!serverItemIds.length) return;

          try {
            await runExclusive(() =>
              Promise.all(serverItemIds.map((id) => cartService.removeItem(id))),
            );
          } catch (error) {
            console.error("cart clearCart error:", error);
            toast.error("خالی کردن سبد روی سرور ناموفق بود");
          }
        },

        getTotalItems: () => {
          return get().items.reduce((total, item) => total + item.quantity, 0);
        },

        getTotalPrice: () => {
          return get().items.reduce(
            (total, item) => total + item.price * item.quantity,
            0,
          );
        },
      };
    },
    {
      name: "cart-storage", // persists in localStorage
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
