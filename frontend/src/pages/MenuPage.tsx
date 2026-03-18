import { useEffect, useState } from "react";
import { addToCart, getCategories, getMenu, getRecommendations } from "../api";
import { useAuth } from "../context/AuthContext";
import type { FoodItem } from "../types";

export function MenuPage() {
  const { token } = useAuth();
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<FoodItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadData(category = "") {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [menuData, categoriesData, recommendationData] = await Promise.all([
        getMenu(category || undefined),
        getCategories(),
        getRecommendations(token)
      ]);
      setFoodItems(menuData);
      setCategories(categoriesData);
      setRecommendations(recommendationData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // This effect should run once on page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleCategoryChange(category: string) {
    setSelectedCategory(category);
    await loadData(category);
  }

  async function handleAddToCart(foodItemId: number) {
    if (!token) return;
    try {
      await addToCart(token, foodItemId, 1);
      alert("Item added to cart");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add item");
    }
  }

  if (loading) return <p>Loading menu...</p>;

  return (
    <section>
      <div className="section-header">
        <h2>Menu</h2>
        <select value={selectedCategory} onChange={(e) => handleCategoryChange(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="grid">
        {foodItems.map((item) => (
          <article key={item.id} className="card">
            <h3>{item.name}</h3>
            <p className="muted">{item.description}</p>
            <p>
              <strong>Category:</strong> {item.category}
            </p>
            <p>
              <strong>Price:</strong> ${item.price.toFixed(2)}
            </p>
            <button className="button" onClick={() => handleAddToCart(item.id)}>
              Add to cart
            </button>
          </article>
        ))}
      </div>

      <div className="recommendations">
        <h3>Recommended for you</h3>
        {recommendations.length === 0 ? (
          <p className="muted">Place an order to get personalized recommendations.</p>
        ) : (
          <div className="recommendation-list">
            {recommendations.map((item) => (
              <span key={item.id} className="pill">
                {item.name} ({item.category})
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
