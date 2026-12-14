import { Link, NavLink } from "react-router-dom";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/links", label: "My Links" },
  { to: "/create", label: "Create Link" },
  { to: "/profile", label: "Profile" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Brand />

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <ThemeToggle />
          <Link to="/profile" className="avatar" aria-label="Open profile">
            AK
          </Link>
        </div>
      </div>
    </header>
  );
}
