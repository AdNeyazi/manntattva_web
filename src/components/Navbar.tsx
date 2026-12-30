import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./Navbar.css";

const DARK_OVERLAY = ["/login", "/signup"];

const LOGO_DEFAULT = "/manntatva_logo_transparent.png";
const LOGO_AUTH = "/manntattva-logo-transparent.png";

const MAIN_LINKS = [
  { to: "/#about", label: "About", match: null },
  { to: "/counsellors", label: "Counsellors", match: "/counsellors" },
  { to: "/events", label: "Events", match: "/events" },
  { to: "/blogs", label: "Insights", match: "/blogs" },
  { to: "/verify", label: "Verify", match: "/verify" },
  { to: "/booking?segment=heartbreak", label: "Book session", className: "btn btn-sm btn-gold nav-book", match: "/booking?segment=heartbreak" },
] as const;

function isBandRoute(pathname: string): boolean {
  if (pathname === "/counsellors" || pathname === "/booking" || pathname === "/dashboard") return true;
  if (pathname.startsWith("/counsellors/")) return true;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  if (pathname === "/my" || pathname.startsWith("/my/")) return true;
  if (pathname === "/blogs" || pathname.startsWith("/blogs/")) return true;
  if (pathname === "/events" || pathname.startsWith("/events/")) return true;
  if (pathname === "/verify") return true;
  return false;
}

function linkActive(pathname: string, match: string | null): boolean {
  if (!match) return false;
  if (match === "/counsellors") {
    return pathname === "/counsellors" || pathname.startsWith("/counsellors/");
  }
  return pathname === match || pathname.startsWith(`${match}/`);
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const setMenuOpen = (next: boolean | ((open: boolean) => boolean)) => {
    const value = typeof next === "function" ? next(menuOpen) : next;
    setMenuPath(value ? pathname : null);
  };

  const dark = DARK_OVERLAY.includes(pathname);
  const home = pathname === "/";
  const band = !dark && !home && isBandRoute(pathname);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const navClass = ["nav", home ? "nav--home" : "", dark ? "nav--dark" : "", band ? "nav--band" : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={navClass}>
      <div className="nav-inner">
        <Link className="logo" to="/" onClick={() => setMenuOpen(false)}>
          <img
            src={dark ? LOGO_AUTH : LOGO_DEFAULT}
            alt="Manntattva"
            className={`navbar-logo${dark ? " navbar-logo--auth" : ""}`}
          />
        </Link>

        <nav className="nav-links" aria-label="Main">
          {MAIN_LINKS.map(({ to, label, match }) => (
            <Link
              key={to}
              to={to}
              className={linkActive(pathname, match) ? "nav-link--active" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              {user.role === "counsellor" && (
                <Link className="btn btn-sm btn-gold nav-book" to="/my">Dashboard</Link>
              )}
              {user.role === "admin" && (
                <Link className="link-quiet" to="/admin">Admin console</Link>
              )}
              <Link className="btn btn-sm btn-line" to="/dashboard">My account</Link>
              <button type="button" className="btn btn-sm btn-line" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <Link className="link-quiet" to="/login">Log in</Link>
          )}

          <button
            type="button"
            className="nav-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="nav-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div id="nav-drawer" className={`nav-drawer${menuOpen ? " nav-drawer--open" : ""}`}>
        <div className="nav-drawer-inner">
          {MAIN_LINKS.map(({ to, label, match }) => (
            <Link
              key={to}
              to={to}
              className={linkActive(pathname, match) ? "nav-link--active" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link to="/booking?segment=heartbreak" onClick={() => setMenuOpen(false)}>
            Book session
          </Link>
          {!user && (
            <Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
          )}
          {user && (
            <>
              {user.role === "counsellor" && (
                <Link to="/my" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin console</Link>
              )}
              <Link to="/dashboard" onClick={() => setMenuOpen(false)}>My account</Link>
              <button
                type="button"
                className="nav-drawer-logout"
                onClick={() => {
                  setMenuOpen(false);
                  void handleLogout();
                }}
              >
                Log out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
