import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toast } from "@/lib/toast";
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

        // Order lookups are user-scoped and return 401 for guests.
        if (userId == null) return null;

        if (cartId != null) {
          const active = await cartService
            .getActiveOrderByCart(cartId)
            .catch(() => null);
          if (active) return active;
        }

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

      /** Loads an order by id, falling back to session/user lookups. */
      const loadOrder = async (
        orderId: number,
        sessionId: string,
        cartId: number | null,
        userId?: number | null,
      ): Promise<Order | null> => {
        const exact =
          userId != null
            ? await cartService.getOrderById(orderId).catch(() => null)
            : null;

        return exact ?? (await findOrder(sessionId, cartId, userId));
      };

      /** Only Pending (status 1) orders accept item changes and payment. */
      const ensurePendingOrder = async (
        userId?: number | null,
      ): Promise<number | null> => {
        const orderId = await ensureOrderId(userId);
        if (orderId == null) return null;

        const { cartId } = get();
        const order = await loadOrder(orderId, getSessionId(), cartId, userId);
        if (!order) return null;

        if (order.status === 1) {
          // The verified order can differ from the stored id: a session lookup
          // may return a newer pending order. Always use the one we verified.
          if (order.id !== orderId) {
            set({ orderId: order.id, cartId: order.shoppingCartId });
          }
          return order.id;
        }

        // The backend returns the existing pending order (or creates one) for
        // this cart, so an old paid/processing order can be replaced safely.
        const freshId = await cartService.createOrder(order.shoppingCartId);
        if (freshId != null) {
          set({ orderId: freshId, cartId: order.shoppingCartId });
        }

        return freshId ?? null;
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

          const order =
            orderId != null
              ? await loadOrder(orderId, sessionId, cartId, userId)
              : await findOrder(sessionId, cartId, userId);
          if (!order) return null;

          // A paid/processing order cannot be paid again; switch to the
          // pending order the backend returns for the same cart.
          if (order.status !== 1) {
            const freshId = await cartService
              .createOrder(order.shoppingCartId)
              .catch(() => null);
            if (freshId == null) return null;

            set({ orderId: freshId, cartId: order.shoppingCartId });
            return freshId;
          }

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

              // Items can only be changed on a Pending order.
              if (order && order.status !== 1) {
                const freshId = await cartService
                  .createOrder(order.shoppingCartId)
                  .catch(() => null);

                if (freshId != null) {
                  set({ orderId: freshId, cartId: order.shoppingCartId });
                  order = await loadOrder(
                    freshId,
                    sessionId,
                    order.shoppingCartId,
                    userId,
                  );
                } else {
                  set({ orderId: null });
                  order = null;
                }
              }

              const hasItems =
                !!order && order.orderItems.length > 0 && order.totalAmount > 0;

              if (userId != null) {
                const userCart = await cartService
                  .getCartByUser(userId)
                  .catch(() => null);
                const userOrder =
                  userCart?.id != null
                    ? await findOrder(
                        userCart.sessionId || sessionId,
                        userCart.id,
                        userId,
                      )
                    : null;
                const userOrderUsable =
                  !!userOrder &&
                  (userOrder.totalAmount > 0 ||
                    userOrder.orderItems.length === 0);

                // Prefer the user's own order when it can be paid; keep the
                // current one if the user only has an old, stale order.
                if (
                  userCart?.id != null &&
                  userCart.id !== cartId &&
                  (userOrderUsable || !hasItems)
                ) {
                  cartId = userCart.id;
                  if (userCart.sessionId) {
                    sessionId = userCart.sessionId;
                    setSessionId(sessionId);
                  }
                  order = userOrder;
                  set({ cartId, orderId: order?.id ?? null });
                } else if (hasItems && cartId != null) {
                  // Let a guest cart become editable for a user without one.
                  const currentCart = await cartService
                    .getCartBySession(sessionId)
                    .catch(() => null);
                  if (currentCart?.userId == null) {
                    await cartService
                      .linkUser(cartId, userId)
                      .catch(() => undefined);
                  }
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
              const orderId = await ensurePendingOrder();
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
