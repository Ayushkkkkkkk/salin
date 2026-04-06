import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register, userLogin } from "../api";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = isRegisterMode
        ? await register({ name, email, password })
        : await userLogin({ email, password });

      setAuth(response.token, response.user);
      navigate("/menu");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="centered-page">
      <div className="auth-shell">
        <section className="auth-visual card">
          <p className="kicker">Smart Dining</p>
          <h2>Order faster. Discover better meals.</h2>
          <p className="muted">
            One clean dashboard for menu browsing, cart management, and personalized recommendations.
          </p>
          <div className="feature-list">
            <span>⚡ Fast checkout</span>
            <span>🎯 Smart suggestions</span>
            <span>🌙 Modern dark UI</span>
          </div>
        </section>

        <form className="card form-card" onSubmit={handleSubmit}>
          <h2>{isRegisterMode ? "Create User Account" : "User Login"}</h2>
          <p className="muted">Start ordering your favorite food quickly.</p>

          {isRegisterMode && (
            <label className="form-field">
              <span>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
            </label>
          )}

          <label className="form-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
            />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button className="button" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegisterMode ? "Register" : "Login"}
          </button>

          <button
            className="button secondary"
            type="button"
            onClick={() => setIsRegisterMode((prev) => !prev)}
          >
            {isRegisterMode ? "Already have an account? Login" : "New user? Register"}
          </button>

          <Link className="auth-switch" to="/login/admin">
            Login as admin
          </Link>
        </form>
      </div>
    </div>
  );
}
