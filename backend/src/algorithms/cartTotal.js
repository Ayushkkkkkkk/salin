// Algorithm 1: Cart total calculation
// 1) for each cart item calculate price multiplied by quantity
// 2) add all subtotals
// 3) return grand total
export function calculateCartTotal(cartItems) {
  return cartItems.reduce((grandTotal, item) => {
    const subtotal = item.foodItem.price * item.quantity;
    return grandTotal + subtotal;
  }, 0);
}
