import { useEffect, useState } from "react";
import { getCart, placeOrder, removeCartItem, updateCartItem } from "../api";
import { useAuth } from "../context/AuthContext";
import type { CartItem, FoodItem } from "../types";

export function CartPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [recommendations, setRecommendations] = useState<FoodItem[]>([]);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCart() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const cart = await getCart(token);
      setItems(cart.items);
      setTotal(cart.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cart");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
    // This effect should run once on page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleQuantityChange(cartId: number, quantity: number) {
    if (!token || quantity <= 0) return;
    try {
      const cart = await updateCartItem(token, cartId, quantity);
      setItems(cart.items);
      setTotal(cart.total);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update item");
    }
  }

  async function handleRemove(cartId: number) {
    if (!token) return;
    try {
      const cart = await removeCartItem(token, cartId);
      setItems(cart.items);
      setTotal(cart.total);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to remove item");
    }
  }

  async function handlePlaceOrder() {
    if (!token) return;
    setConfirmation("");
    setError("");
    try {
      const response = await placeOrder(token);
      setConfirmation(`${response.message}. Order #${response.order.id} confirmed.`);
      setRecommendations(response.recommendations);
      setItems([]);
      setTotal(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    }
  }

  if (loading) return <p>Loading cart...</p>;

  return (
    <section className="page-panel">
      <h2>Your Cart</h2>
      {error && <p className="error-text">{error}</p>}

      {items.length === 0 ? (
        <p className="muted">Your cart is empty.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.foodItem.name}</td>
                  <td>{item.foodItem.category}</td>
                  <td>${item.foodItem.price.toFixed(2)}</td>
                  <td>
                    <input
                      className="qty-input"
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, Number(e.target.value))}
                    />
                  </td>
                  <td>${(item.foodItem.price * item.quantity).toFixed(2)}</td>
                  <td>
                    <button className="button danger" onClick={() => handleRemove(item.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="cart-footer card">
        <h3>Total: ${total.toFixed(2)}</h3>
        <button className="button" disabled={items.length === 0} onClick={handlePlaceOrder}>
          Place Order
        </button>
      </div>

      {confirmation && <p className="success-text">{confirmation}</p>}

      {recommendations.length > 0 && (
        <div className="recommendations">
          <h3>Try these next time</h3>
          <div className="recommendation-list">
            {recommendations.map((item) => (
              <span key={item.id} className="pill">
                {item.name} (${item.price.toFixed(2)})
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
