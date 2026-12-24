// Product unit price
export const calculateUnitPrice = (item) => {
  const basePrice = Number(item.final_price) || 0;

  const extrasMap = new Map(
    (item.product_extras || []).map((extra) => [extra.extra_id, extra])
  );

  const extrasTotal = (item.selected_extras || []).reduce(
    (sum, id) => sum + (Number(extrasMap.get(id)?.extra_price) || 0),
    0
  );

  return basePrice + extrasTotal;
};

// Product total after quantity
export const calculateItemTotal = (item) => {
  return calculateUnitPrice(item) * (Number(item.product_qty) || 0);
};

// Cart total
export const calculateCartTotal = (cartItems) => {
  return cartItems.reduce((sum, item) => sum + calculateItemTotal(item), 0);
};
