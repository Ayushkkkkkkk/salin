import { FormEvent, useEffect, useState } from "react";
import {
  createAdminFood,
  deleteAdminFood,
  getAdminDashboard,
  getAdminFoods,
  getAdminOrders,
  getAdminUsers
} from "../api";
import { useAuth } from "../context/AuthContext";
import type { AdminOrder, AdminUser, FoodItem } from "../types";

export function AdminPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [stats, setStats] = useState({ users: 0, foods: 0, orders: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    isAvailable: true
  });

  async function loadAdminData() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [dashboard, allFoods, allOrders, allUsers] = await Promise.all([
        getAdminDashboard(token),
        getAdminFoods(token),
        getAdminOrders(token),
        getAdminUsers(token)
      ]);
      setStats(dashboard.stats);
      setFoods(allFoods);
      setOrders(allOrders);
      setUsers(allUsers);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
    // This effect should run once on page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCreateFood(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      await createAdminFood(token, {
        name: form.name,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        isAvailable: form.isAvailable
      });
      setForm({ name: "", description: "", category: "", price: "", isAvailable: true });
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create food item");
    }
  }

  async function handleDeleteFood(id: number) {
    if (!token) return;
    if (!window.confirm("Delete this food item?")) return;
    try {
      await deleteAdminFood(token, id);
      await loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete food item");
    }
  }

  if (loading) return <p>Loading admin panel...</p>;

  return (
    <section className="page-panel">
      <h2>Admin Panel</h2>
      <p className="muted">Manage menu, monitor users and review platform orders from one place.</p>
      {error && <p className="error-text">{error}</p>}

      <div className="admin-stats">
        <article className="card stat-card">
          <h3>Users</h3>
          <p>{stats.users}</p>
        </article>
        <article className="card stat-card">
          <h3>Food Items</h3>
          <p>{stats.foods}</p>
        </article>
        <article className="card stat-card">
          <h3>Orders</h3>
          <p>{stats.orders}</p>
        </article>
        <article className="card stat-card">
          <h3>Revenue</h3>
          <p>${stats.revenue.toFixed(2)}</p>
        </article>
      </div>

      <div className="admin-grid">
        <article className="card">
          <h3>Add Food Item</h3>
          <form className="admin-form" onSubmit={handleCreateFood}>
            <input
              placeholder="Food name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
            <input
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            />
            <input
              type="number"
              step="0.01"
              min={0.01}
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
            />
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
              />
              <span>Available</span>
            </label>
            <button className="button" type="submit">
              Create Food
            </button>
          </form>
        </article>

        <article className="card">
          <h3>Food Management</h3>
          <div className="admin-list">
            {foods.map((food) => (
              <div key={food.id} className="admin-list-row">
                <div>
                  <strong>{food.name}</strong>
                  <p className="muted">
                    {food.category} - ${food.price.toFixed(2)}
                  </p>
                </div>
                <button className="button danger" onClick={() => handleDeleteFood(food.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="admin-grid">
        <article className="card">
          <h3>Users</h3>
          <div className="admin-list">
            {users.map((user) => (
              <div key={user.id} className="admin-list-row">
                <div>
                  <strong>{user.name}</strong>
                  <p className="muted">{user.email}</p>
                </div>
                <span className="pill">{user.role}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <h3>Orders</h3>
          <div className="admin-list">
            {orders.slice(0, 10).map((order) => (
              <div key={order.id} className="admin-list-row">
                <div>
                  <strong>#{order.id}</strong>
                  <p className="muted">
                    {order.user.name} - {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span>${order.total.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
