import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

type CartCategory = 'food' | 'local_market' | 'general';

type ID = string | number;

interface CartVariantOption {
  option_id: ID | null;
  option_name: string;
  option_price: number;
}

interface CartVariantGroup {
  group_id: ID | null;
  group_name: string;
  multi_select: boolean;
  options: CartVariantOption[];
}

// General products use an object-based variant structure.
interface GeneralVariantOption {
  id?: ID;
  name?: string;
  price?: number | string;
  [key: string]: unknown;
}

interface GeneralVariantGroup {
  options?: GeneralVariantOption[];
  [key: string]: unknown;
}

type GeneralVariants = Record<string, GeneralVariantGroup>;

type SelectedVariants = CartVariantGroup[] | GeneralVariants;

interface CartItem {
  cart_id: string;
  cart_type: CartCategory;

  store_id: ID;
  business_id?: string | null;

  store_name?: string;
  store_category?: string;
  store_latitude?: number;
  store_longitude?: number;
  store_phone_num?: string;
  store_image?: string;
  store_description?: string;

  product_id: ID;
  product_name?: string;
  product_images?: unknown;

  product_price: number;
  final_price: number;
  product_qty: number;
  total_price: number;

  product_notes?: string;
  variant_groups?: unknown;

  selected_variants: SelectedVariants;

  store_province?: string;
  opentime?: string;
  closing_time?: string;
  store_location?: string;
  selected_extras?: unknown;

  business_product_id?: ID;
  product_description?: string;
  product_status?: boolean | string;
  product_category?: string;
  markup_percent?: number;
  city_town?: string;
}

interface CartState {
  cartItems: CartItem[];
  modalVisible: boolean;
  quantity: number;
}

interface AddItemPayload {
  business_id: string | null;
  store_id?: string | null;
  product_id?: string | null;

  product_name?: string;
  store_name?: string;
  store_category?: string;

  product_images?: unknown;
  store_latitude?: number;
  store_longitude?: number;
  store_phone_num?: string;
  store_image?: string;
  store_description?: string;

  variant_groups?: unknown;
  selected_variants?: SelectedVariants;

  product_price?: number;
  final_price?: number;
  product_qty?: number;
  product_notes?: string;

  store_province?: string;
  opentime?: string;
  closing_time?: string;
  store_location?: string;
  selected_extras?: unknown;

  business_product_id?: ID;
  product_description?: string;
  product_status?: boolean | string;
  product_category?: string;
  markup_percent?: number;
  city_town?: string;
}

interface UpdateItemPayload {
  cart_id?: string;
  store_id?: string | null;
  product_id?: string | null;

  business_id: string | null;
  product_qty?: number;
  selected_variants?: SelectedVariants;

  product_price?: number;
  final_price?: number;
  product_notes?: string;
}

type CartItemIdentifier =
  | string
  | number
  | {
      cart_id?: string;
      store_id?: string | null;
      product_id?: string | null;
    };

interface CartAddPayload extends AddItemPayload {}

/*
|--------------------------------------------------------------------------
| Initial State
|--------------------------------------------------------------------------
*/

const initialState: CartState = {
  cartItems: [],
  modalVisible: false,
  quantity: 1,
};

/*
|--------------------------------------------------------------------------
| Normalize Food and Local Market Variants
|--------------------------------------------------------------------------
*/

const normalizeArrayVariants = (
  variants: CartVariantGroup[] = []
): CartVariantGroup[] => {
  return variants
    .filter(Boolean)
    .map((group) => ({
      group_id: group.group_id,
      group_name: group.group_name ?? '',
      multi_select: group.multi_select ?? false,

      options: [...(group.options ?? [])]
        .map((option) => ({
          option_id: option.option_id,
          option_name: option.option_name ?? '',
          option_price: Number(option.option_price) || 0,
        }))
        .sort((a, b) => String(a.option_id).localeCompare(String(b.option_id))),
    }))
    .sort((a, b) => String(a.group_id).localeCompare(String(b.group_id)));
};

/*
|--------------------------------------------------------------------------
| Normalize General Product Variants
|--------------------------------------------------------------------------
*/

const normalizeObjectVariants = (
  variants: GeneralVariants = {}
): GeneralVariants => {
  const normalized: GeneralVariants = {};

  Object.keys(variants)
    .sort()
    .forEach((key) => {
      const group = variants[key] ?? {};

      normalized[key] = {
        ...group,
        options: [...(group.options ?? [])].sort((a, b) =>
          String(a.id).localeCompare(String(b.id))
        ),
      };
    });

  return normalized;
};

/*
|--------------------------------------------------------------------------
| Calculate Food and Local Market Variant Price
|--------------------------------------------------------------------------
*/

const calculateArrayVariantPrice = (
  basePrice: number,
  variants: CartVariantGroup[]
): number => {
  let price = Number(basePrice) || 0;

  variants.forEach((group) => {
    group.options.forEach((option) => {
      price += Number(option.option_price) || 0;
    });
  });

  return price;
};

/*
|--------------------------------------------------------------------------
| Generate Cart Item ID
|--------------------------------------------------------------------------
*/

const createCartItemId = (
  category: CartCategory,
  storeId: ID,
  productId: ID,
  variants: SelectedVariants
): string => {
  return `${category}:${String(storeId)}:${String(productId)}:${JSON.stringify(variants)}`;
};

/*
|--------------------------------------------------------------------------
| Find Cart Item
|--------------------------------------------------------------------------
*/

const findCartItem = (
  items: CartItem[],
  identifier: CartItemIdentifier,
  category?: CartCategory
): CartItem | undefined => {
  const matchesCategory = (item: CartItem) =>
    !category || item.cart_type === category;

  if (typeof identifier === 'string' || typeof identifier === 'number') {
    return items.find(
      (item) =>
        matchesCategory(item) &&
        (item.cart_id === identifier || item.product_id === identifier)
    );
  }

  if (identifier.cart_id) {
    return items.find(
      (item) => matchesCategory(item) && item.cart_id === identifier.cart_id
    );
  }

  if (identifier.product_id !== undefined) {
    return items.find(
      (item) =>
        matchesCategory(item) &&
        item.product_id === identifier.product_id &&
        (identifier.store_id === undefined ||
          item.store_id === identifier.store_id)
    );
  }

  return undefined;
};

/*
|--------------------------------------------------------------------------
| Reset Cart
|--------------------------------------------------------------------------
*/

const resetCart = (state: CartState): void => {
  state.cartItems = [];
};

const resetCartIfEmpty = (state: CartState): void => {
  if (state.cartItems.length === 0) {
    resetCart(state);
  }
};

/*
|--------------------------------------------------------------------------
| Add Item
|--------------------------------------------------------------------------
*/

const addToCart = (
  state: CartState,
  payload: CartAddPayload,
  category: CartCategory
): void => {
  const { store_id, business_id, product_id, product_qty = 1 } = payload;

  if (
    store_id === undefined ||
    store_id === null ||
    product_id === undefined ||
    product_id === null
  ) {
    return;
  }

  // Food has a single-store restriction.
  // General Products and Local Market support multiple stores.
  if (category === 'food') {
    const categoryItems = state.cartItems.filter(
      (item) => item.cart_type === 'food'
    );

    if (categoryItems.length > 0 && categoryItems[0].store_id !== store_id) {
      return;
    }
  }

  const quantity = Math.max(1, Number(product_qty) || 1);

  const isGeneral = category === 'general';

  const selectedVariants: SelectedVariants = isGeneral
    ? normalizeObjectVariants(
        (payload.selected_variants as GeneralVariants) ?? {}
      )
    : normalizeArrayVariants(
        (payload.selected_variants as CartVariantGroup[]) ?? []
      );

  const basePrice =
    Number(payload.final_price ?? payload.product_price ?? 0) || 0;

  const calculatedFinalPrice = isGeneral
    ? basePrice
    : calculateArrayVariantPrice(
        basePrice,
        selectedVariants as CartVariantGroup[]
      );

  const cart_id = createCartItemId(
    category,
    store_id,
    product_id,
    selectedVariants
  );

  const existing = state.cartItems.find((item) => item.cart_id === cart_id);

  if (existing) {
    existing.product_qty += quantity;
    existing.total_price = existing.product_qty * existing.final_price;
    return;
  }

  const newItem: CartItem = {
    ...payload,
    cart_id,
    cart_type: category,
    store_id,
    business_id,
    product_id,
    selected_variants: selectedVariants,
    product_price: Number(payload.product_price) || 0,
    final_price: calculatedFinalPrice,
    product_qty: quantity,
    total_price: calculatedFinalPrice * quantity,
  };

  state.cartItems.push(newItem);
};

/*
|--------------------------------------------------------------------------
| Update Item
|--------------------------------------------------------------------------
*/

const updateCartItem = (
  state: CartState,
  payload: UpdateItemPayload,
  category: CartCategory
): void => {
  const item = findCartItem(
    state.cartItems,
    payload.cart_id
      ? { cart_id: payload.cart_id }
      : {
          product_id: payload.product_id!,
          store_id: payload.store_id,
        },
    category
  );

  if (!item) return;

  if (
    category !== 'general' &&
    payload.store_id !== undefined &&
    payload.store_id !== item.store_id
  ) {
    return;
  }

  const variantsProvided = payload.selected_variants !== undefined;

  const selectedVariants: SelectedVariants = variantsProvided
    ? category === 'general'
      ? normalizeObjectVariants(payload.selected_variants as GeneralVariants)
      : normalizeArrayVariants(payload.selected_variants as CartVariantGroup[])
    : item.selected_variants;

  const basePrice =
    Number(payload.final_price ?? item.product_price ?? item.final_price) || 0;

  let calculatedFinalPrice = item.final_price;

  if (variantsProvided && category !== 'general') {
    calculatedFinalPrice = calculateArrayVariantPrice(
      basePrice,
      selectedVariants as CartVariantGroup[]
    );
  } else if (payload.final_price !== undefined) {
    calculatedFinalPrice = Number(payload.final_price) || 0;
  }

  const quantity = Math.max(
    1,
    Number(payload.product_qty ?? item.product_qty) || 1
  );

  Object.assign(item, {
    business_id: payload.business_id ?? item.business_id,
    selected_variants: selectedVariants,
    product_price: payload.product_price ?? item.product_price,
    final_price: calculatedFinalPrice,
    product_qty: quantity,
    product_notes: payload.product_notes ?? item.product_notes,
    total_price: calculatedFinalPrice * quantity,
  });
};

/*
|--------------------------------------------------------------------------
| Unified Cart Slice
|--------------------------------------------------------------------------
*/

const cartSlice = createSlice({
  name: 'cart',
  initialState,

  reducers: {
    // FOOD
    addItem: (state, action: PayloadAction<AddItemPayload>) => {
      addToCart(state, action.payload, 'food');
    },

    updateItem: (state, action: PayloadAction<UpdateItemPayload>) => {
      updateCartItem(state, action.payload, 'food');
    },

    // FOOD
    increaseQty: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'food');

      if (!item) return;

      item.product_qty += 1;
      item.total_price = item.product_qty * item.final_price;
    },

    decreaseQty: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'food');

      if (!item) return;

      if (item.product_qty > 1) {
        item.product_qty -= 1;
        item.total_price = item.product_qty * item.final_price;
      }
    },

    removeItem: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'food');

      if (!item) return;

      state.cartItems = state.cartItems.filter(
        (i) => i.cart_id !== item.cart_id
      );

      resetCartIfEmpty(state);
    },

    // GENERAL PRODUCTS
    increaseOthersQty: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'general');

      if (!item) return;

      item.product_qty += 1;
      item.total_price = item.product_qty * item.final_price;
    },

    decreaseOthersQty: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'general');

      if (!item) return;

      if (item.product_qty > 1) {
        item.product_qty -= 1;
        item.total_price = item.product_qty * item.final_price;
      }
    },

    removeOthersItem: (state, action: PayloadAction<CartItemIdentifier>) => {
      const item = findCartItem(state.cartItems, action.payload, 'general');

      if (!item) return;

      state.cartItems = state.cartItems.filter(
        (i) => i.cart_id !== item.cart_id
      );

      resetCartIfEmpty(state);
    },

    // LOCAL MARKET
    increaseLocalMarketQty: (
      state,
      action: PayloadAction<CartItemIdentifier>
    ) => {
      const item = findCartItem(
        state.cartItems,
        action.payload,
        'local_market'
      );

      if (!item) return;

      item.product_qty += 1;
      item.total_price = item.product_qty * item.final_price;
    },

    decreaseLocalMarketQty: (
      state,
      action: PayloadAction<CartItemIdentifier>
    ) => {
      const item = findCartItem(
        state.cartItems,
        action.payload,
        'local_market'
      );

      if (!item) return;

      if (item.product_qty > 1) {
        item.product_qty -= 1;
        item.total_price = item.product_qty * item.final_price;
      }
    },

    removeLocalMarketItem: (state, action: PayloadAction<string>) => {
      state.cartItems = state.cartItems.filter(
        (item) =>
          !(
            item.cart_type === 'local_market' && item.cart_id === action.payload
          )
      );
      resetCartIfEmpty(state);
    },

    clearCart: (state) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.cart_type !== 'food'
      );
      resetCartIfEmpty(state);
    },

    clearOthersCart: (state) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.cart_type !== 'general'
      );
      resetCartIfEmpty(state);
    },

    clearLocalMarketCart: (state) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.cart_type !== 'local_market'
      );
      resetCartIfEmpty(state);
    },

    // GENERAL PRODUCTS
    addOthersItem: (state, action: PayloadAction<AddItemPayload>) => {
      addToCart(state, action.payload, 'general');
    },

    updateOthersItem: (state, action: PayloadAction<UpdateItemPayload>) => {
      updateCartItem(state, action.payload, 'general');
    },

    // LOCAL MARKET
    addLocalMarketItem: (state, action: PayloadAction<AddItemPayload>) => {
      addToCart(state, action.payload, 'local_market');
    },

    updateLocalMarketItem: (
      state,
      action: PayloadAction<UpdateItemPayload>
    ) => {
      updateCartItem(state, action.payload, 'local_market');
    },

    // SHARED UI STATE

    setCartModalVisible: (state, action: PayloadAction<boolean>) => {
      state.modalVisible = action.payload;
    },

    setCartQuantity: (state, action: PayloadAction<number>) => {
      state.quantity = action.payload;
    },
  },
});

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

export const {
  addItem,
  updateItem,
  increaseQty,
  decreaseQty,
  removeItem,
  clearCart,

  addOthersItem,
  updateOthersItem,
  increaseOthersQty,
  decreaseOthersQty,
  removeOthersItem,
  clearOthersCart,

  addLocalMarketItem,
  updateLocalMarketItem,
  increaseLocalMarketQty,
  decreaseLocalMarketQty,
  removeLocalMarketItem,
  clearLocalMarketCart,

  setCartModalVisible,
  setCartQuantity,
} = cartSlice.actions;

export default cartSlice.reducer;
