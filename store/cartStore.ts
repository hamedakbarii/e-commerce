import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "sonner";
import { productService } from "@/services/productService";
import {
  cartService,
  getSessionId,
  setSessionId,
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
  /** Resolves an existing order with GET requests only (never creates one). */
  verifyOrder: (userId?: number | null) => Promise<number | null>;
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

      /** Finds an existing order before creating a new one. */
      const findOrder = async (
        sessionId: string,
        cartId: number | null,
        userId?: number | null,
      ): Promise<Order | null> => {
        const bySession = await cartService
          .getOrderBySession(sessionId)
          .catch(() => null);
        if (bySession) return bySession;

        // GET /api/Order is user-scoped and returns 401 for guests; only call
        // it when we actually have a logged-in user.
        if (userId == null) return null;

        const orders = await cartService.getOrders().catch(() => null);
        if (orders && cartId != null) {
          const match = orders.find((order) => order.shoppingCartId === cartId);
          if (match) return match;
        }

        return null;
      };

      /** Resolves the cart + order ids, preferring existing server records. */
      const ensureOrderId = async (
        userId?: number | null,
      ): Promise<number | null> => {
        let { cartId, orderId } = get();
        if (orderId != null) return orderId;

        let sessionId = getSessionId();
        if (!sessionId) return null;

        if (cartId == null && userId != null) {
          const userCart = await cartService
            .getCartByUser(userId)
            .catch(() => null);

          if (userCart?.id != null) {
            cartId = userCart.id;
            if (userCart.sessionId) {
              sessionId = userCart.sessionId;
              setSessionId(sessionId);
            }
            set({ cartId });
          }
        }

        if (cartId == null) {
          const cart = await cartService
            .getCartBySession(sessionId)
            .catch(() => null);
          cartId = cart?.id ?? null;

          if (cartId == null) {
            cartId = await cartService.createCart(sessionId, userId ?? null);
          }

          set({ cartId });
        }

        if (cartId == null) return null;

        if (userId != null) {
          await cartService.linkUser(cartId, userId).catch(() => undefined);
        }

        const order = await findOrder(sessionId, cartId, userId);
        if (order) {
          orderId = order.id;
          set({ orderId, cartId: order.shoppingCartId });
        } else {
          orderId = await cartService.createOrder(cartId);
          set({ orderId });
        }

        return orderId;
      };

      /** Pushes local-only items into the server order before refreshing. */
      const syncLocalItems = async (order: Order) => {
        const serverProductIds = new Set(
          order.orderItems.map((item) => item.productId),
        );
        const missing = get().items.filter(
          (item) => !serverProductIds.has(Number(item.id)) && item.pendingSync,
        );

        for (const item of missing) {
          await cartService
            .addItem(order.id, Number(item.id), item.quantity)
            .catch(() => undefined);
        }
      };

      const refreshFromServer = async (
        existing?: Order | null,
        userId?: number | null,
      ) => {
        const sessionId = getSessionId();
        if (!sessionId) return;

        const order =
          existing ?? (await findOrder(sessionId, get().cartId, userId));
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

        verifyOrder: async (userId) => {
          let sessionId = getSessionId();
          let { cartId } = get();
          const { orderId } = get();

          if (userId != null && cartId == null) {
            const userCart = await cartService
              .getCartByUser(userId)
              .catch(() => null);

            if (userCart?.id != null) {
              cartId = userCart.id;
              if (userCart.sessionId) {
                sessionId = userCart.sessionId;
                setSessionId(sessionId);
              }
            }
          }

          if (orderId != null && userId != null) {
            // Order/{id} is user-scoped; calling it as a guest yields 401.
            const exact = await cartService
              .getOrderById(orderId)
              .catch(() => null);

            if (exact) {
              set({ orderId: exact.id, cartId: exact.shoppingCartId });
              return exact.id;
            }
          }

          // GET-only fallback: never create a new order while paying.
          const order = await findOrder(sessionId, cartId, userId);
          if (!order) return null;

          set({ orderId: order.id, cartId: order.shoppingCartId });
          return order.id;
        },

        initialize: async (userId) => {
          if (typeof window === "undefined") return;

          set({ isSyncing: true });

          try {
            await runExclusive(async () => {
              let sessionId = getSessionId();
              let { cartId } = get();
              const { orderId } = get();

              // Verify the stored id with GET before considering a new order.
              // Order/{id} needs a token, so guests go straight to session lookup.
              let exact: Order | null = null;
              if (orderId != null && userId != null) {
                exact = await cartService
                  .getOrderById(orderId)
                  .catch(() => null);
              }
              let order: Order | null =
                exact ??
                (orderId != null
                  ? await findOrder(sessionId, cartId, userId)
                  : null);

              const hasItems =
                !!order && order.orderItems.length > 0 && order.totalAmount > 0;

              // Only fall back to the user's older cart when the current order
              // cannot be paid (empty or stale); otherwise keep its real id.
              if (userId != null && !hasItems) {
                const userCart = await cartService
                  .getCartByUser(userId)
                  .catch(() => null);

                if (userCart?.id != null && userCart.id !== cartId) {
                  cartId = userCart.id;
                  if (userCart.sessionId) {
                    sessionId = userCart.sessionId;
                    setSessionId(sessionId);
                  }
                  order = await findOrder(sessionId, cartId, userId);
                  set({ cartId, orderId: order?.id ?? null });
                }
              }

              if (order) {
                set({ orderId: order.id, cartId: order.shoppingCartId });
                await syncLocalItems(order);
                await refreshFromServer(order, userId);
                return;
              }

              // Stale id: drop it so a later add can create a fresh order.
              // Checkout itself must not POST.
              set({ orderId: null });

              const resolved = await ensureOrderId(userId);
              if (resolved == null) return;

              const freshExact =
                userId != null
                  ? await cartService.getOrderById(resolved).catch(() => null)
                  : null;
              const fresh =
                freshExact ??
                (await findOrder(getSessionId(), get().cartId, userId));
              if (!fresh) return;

              await syncLocalItems(fresh);
              await refreshFromServer(fresh, userId);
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
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        orderId: state.orderId,
      }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
