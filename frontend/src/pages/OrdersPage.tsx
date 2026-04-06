import { useEffect, useState } from "react";
import { getOrderHistory } from "../api";
import { useAuth } from "../context/AuthContext";
import type { Order } from "../types";

export function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const history = await getOrderHistory(token);
        setOrders(history);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load orders");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [token]);

  if (loading) return <p>Loading orders...</p>;

  return (
    <section className="page-panel">
      <h2>Order History</h2>
      {error && <p className="error-text">{error}</p>}

      {orders.length === 0 ? (
        <p className="muted">No previous orders yet.</p>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article key={order.id} className="card">
              <div className="section-header">
                <h3>Order #{order.id}</h3>
                <strong>${order.total.toFixed(2)}</strong>
              </div>
              <p className="muted">{new Date(order.createdAt).toLocaleString()}</p>
              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    <span>{item.foodName}</span>
                    <span className="pill">{item.category}</span>
                    <span>Qty {item.quantity}</span>
                    <span>${item.priceAtPurchase.toFixed(2)} each</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
