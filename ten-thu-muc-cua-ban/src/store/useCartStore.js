import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { normalizeStockQuantity } from '../utils/stockAvailability';

const toSafeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizeQty = (qty, stock = null) => {
  const maxQty = stock == null || stock <= 0 ? 10 : Math.min(10, stock);
  return Math.max(1, Math.min(maxQty, Math.round(toSafeNumber(qty, 1))));
};

const buildCartItemId = ({ productId = '', storageId = '', colorId = '' }) =>
  `${productId}::${storageId}::${colorId}`;

const normalizeCartItem = (item = {}) => {
  const normalizedProductId = String(item.productId || item.id || '').trim();
  const normalizedStorageId = String(item.storageId || 'standard').trim();
  const normalizedColorId = String(item.colorId || 'default').trim();
  const normalizedStock = normalizeStockQuantity(item.stock ?? item.stockAvailable);

  return {
    cartItemId: buildCartItemId({
      productId: normalizedProductId,
      storageId: normalizedStorageId,
      colorId: normalizedColorId,
    }),
    productId: normalizedProductId,
    name: String(item.name || 'Sản phẩm'),
    brand: String(item.brand || ''),
    series: String(item.series || ''),
    category: String(item.category || ''),
    imageUrl: String(item.imageUrl || ''),
    detailPath: String(item.detailPath || `/product/${normalizedProductId}`),
    storageId: normalizedStorageId,
    storageLabel: String(item.storageLabel || 'Phiên bản tiêu chuẩn'),
    colorId: normalizedColorId,
    colorName: String(item.colorName || 'Màu mặc định'),
    sku: String(item.sku || ''),
    price: Math.max(0, toSafeNumber(item.price, 0)),
    stock: normalizedStock,
    qty: normalizeQty(item.qty, normalizedStock),
  };
};

const getPersistStorage = () => {
  if (typeof window === 'undefined') {
    return undefined;
  }

  return createJSONStorage(() => window.localStorage);
};

const useCartStore = create(
  persist(
    (set, get) => ({
      cartItems: [],
      checkoutItems: [],
      checkoutSource: null,

      addToCart: (itemPayload) => {
        const normalized = normalizeCartItem(itemPayload);
        if (!normalized.productId || normalized.stock === 0) {
          return false;
        }

        set((state) => {
          const existingIndex = state.cartItems.findIndex(
            (item) => item.cartItemId === normalized.cartItemId
          );

          if (existingIndex === -1) {
            return {
              cartItems: [...state.cartItems, normalized],
            };
          }

          const nextItems = [...state.cartItems];
          const mergedStock = normalized.stock ?? nextItems[existingIndex].stock;
          const mergedQty = normalizeQty(nextItems[existingIndex].qty + normalized.qty, mergedStock);

          nextItems[existingIndex] = {
            ...nextItems[existingIndex],
            ...normalized,
            stock: mergedStock,
            qty: mergedQty,
          };

          return { cartItems: nextItems };
        });

        return true;
      },

      removeFromCart: (cartItemId) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.cartItemId !== cartItemId),
        })),

      updateCartItemQuantity: (cartItemId, nextQty) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.cartItemId === cartItemId
              ? { ...item, qty: normalizeQty(nextQty, item.stock) }
              : item
          ),
        })),

      clearCart: () => set({ cartItems: [] }),

      startCheckoutFromCart: () =>
        set((state) => ({
          checkoutItems: state.cartItems.map((item) => ({ ...item })),
          checkoutSource: 'cart',
        })),

      startCheckoutFromSingleItem: (itemPayload) => {
        const normalized = normalizeCartItem(itemPayload);

        if (!normalized.productId || normalized.stock === 0) {
          return false;
        }

        set({
          checkoutItems: [normalized],
          checkoutSource: 'buy-now',
        });

        return true;
      },

      clearCheckoutState: () =>
        set({
          checkoutItems: [],
          checkoutSource: null,
        }),

      consumeCheckoutSuccess: () => {
        const { checkoutSource, checkoutItems, cartItems } = get();

        if (checkoutSource === 'cart') {
          set({
            cartItems: [],
            checkoutItems: [],
            checkoutSource: null,
          });
          return;
        }

        if (checkoutSource === 'buy-now') {
          const checkoutIdSet = new Set(checkoutItems.map((item) => item.cartItemId));
          set({
            cartItems: cartItems.filter((item) => !checkoutIdSet.has(item.cartItemId)),
            checkoutItems: [],
            checkoutSource: null,
          });
          return;
        }

        set({
          checkoutItems: [],
          checkoutSource: null,
        });
      },
    }),
    {
      name: 'luxury-phone-cart-store',
      storage: getPersistStorage(),
      partialize: (state) => ({
        cartItems: state.cartItems,
        checkoutItems: state.checkoutItems,
        checkoutSource: state.checkoutSource,
      }),
    }
  )
);

export default useCartStore;
