import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import "../styles/header.css";

const navigation = [
  { label: "Statistiche", path: "/" },
  { label: "Hi-Lo", path: "/hi-lo" },
  { label: "Hi-Opt I", path: "/hi-opt-1" },
  { label: "Hi-Opt II", path: "/hi-opt-2" },
  { label: "Zen Count", path: "/zen-count" },
  { label: "Allenamento", path: "/allenamento" },
  { label: "Impostazioni", path: "/impostazioni" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header
      className="header"
      onKeyDown={(event) => {
        if (event.key === "Escape") closeMenu();
      }}
    >
      <div className="header-container container">
        <Link
          to="/"
          className="header-brand"
          onClick={closeMenu}
          aria-label="21 - Homepage"
        >
          <img src="/logo.png" alt="21" className="header-logo" />
        </Link>

        <button
          type="button"
          className={`header-toggle ${menuOpen ? "is-open" : ""}`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
          aria-expanded={menuOpen}
          aria-controls="header-navigation"
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="header-navigation"
          className={`header-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Navigazione principale"
        >
          {navigation.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={closeMenu}
              className={({ isActive }) =>
                `header-nav-link ${isActive ? "active" : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
