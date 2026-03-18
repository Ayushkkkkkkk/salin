import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register } from "../api";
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
        : await login({ email, password });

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
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>{isRegisterMode ? "Create Account" : "Login"}</h2>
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
      </form>
    </div>
  );
}
