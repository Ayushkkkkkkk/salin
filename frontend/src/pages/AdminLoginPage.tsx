import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminLogin } from "../api";
import { useAuth } from "../context/AuthContext";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await adminLogin({ email, password });
      setAuth(response.token, response.user);
      navigate("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="centered-page">
      <div className="auth-shell">
        <section className="auth-visual card admin-visual">
          <p className="kicker">Admin Console</p>
          <h2>Control your platform, menu, and orders.</h2>
          <p className="muted">Admin login is separate and restricted to admin accounts only.</p>
          <div className="feature-list">
            <span>🛠️ Manage food items</span>
            <span>📈 Track revenue and orders</span>
            <span>👥 Monitor users</span>
          </div>
        </section>

        <form className="card form-card" onSubmit={handleSubmit}>
          <h2>Admin Login</h2>
          <p className="muted">Use your admin credentials to access the panel.</p>

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@foodhub.com"
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button className="button admin-button" type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Login as Admin"}
          </button>

          <Link className="auth-switch" to="/login/user">
            Back to user login
          </Link>
        </form>
      </div>
    </div>
  );
}
