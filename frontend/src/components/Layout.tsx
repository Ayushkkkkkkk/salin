import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const baseNavItems = [
  { to: "/menu", label: "Menu", icon: "🍽️" },
  { to: "/cart", label: "Cart", icon: "🛒" },
  { to: "/orders", label: "Orders", icon: "🧾" }
];

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navItems =
    user?.role === "ADMIN"
      ? [...baseNavItems, { to: "/admin", label: "Admin", icon: "🛠️" }]
      : baseNavItems;

  return (
    <div className="app-shell">
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <header className="top-bar">
        <div className="title-wrap">
          <span className="kicker">Food Hub</span>
          <h1>Simple Food Ordering and Recommendation System</h1>
          <p className="muted">Welcome back, {user?.name}. Ready for your next meal?</p>
        </div>
        <button className="button secondary" onClick={logout}>
          Logout
        </button>
      </header>

      <nav className="nav">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={location.pathname === item.to ? "nav-link active" : "nav-link"}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
