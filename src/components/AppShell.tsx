import { useLayoutEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { gameCatalog, learningModules } from "../data/content";
import { useProgress } from "../context/ProgressContext";
import { getNextJourneyTarget } from "../lib/progress";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/learn/budget-basics", label: "Journey" },
  { to: "/community", label: "Community" },
];

export function AppShell() {
  const location = useLocation();
  const { progress } = useProgress();
  const nextTarget = getNextJourneyTarget(learningModules, gameCatalog, progress);
  const isHome = location.pathname === "/";

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const scrollToTop = () => {
      const activeElement = document.activeElement;
      const previousScrollBehavior = document.documentElement.style.scrollBehavior;

      if (activeElement instanceof HTMLElement) {
        activeElement.blur();
      }

      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    };
    const timeouts = [80, 350, 700].map((delay) =>
      window.setTimeout(scrollToTop, delay),
    );

    scrollToTop();
    window.requestAnimationFrame(scrollToTop);

    return () => timeouts.forEach((timeout) => window.clearTimeout(timeout));
  }, [location.pathname, location.search, location.hash]);

  return (
    <div className={isHome ? "app-shell app-shell-home" : "app-shell"}>
      <header className={isHome ? "topbar topbar-home" : "topbar"}>
        <NavLink to="/" className="brand">
          <strong>Finance Basics</strong>
        </NavLink>

        {!isHome ? (
          <nav className="desktop-nav" aria-label="Primary">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive ? "nav-link nav-link-active" : "nav-link"
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        ) : (
          <div className="topbar-home-spacer" aria-hidden="true" />
        )}

        <NavLink to={nextTarget.to} className="quick-start-pill">
          {nextTarget.kind === "community" ? "Finish the run" : "Continue"}
        </NavLink>
      </header>

      <main className={isHome ? "page-shell page-shell-home" : "page-shell"}>
        <Outlet />
      </main>

      <footer className="site-disclaimer" aria-label="Disclaimer">
        <strong>Disclaimer</strong>
        <p>
          Finance Basics is for general learning and informational purposes only.
          It is not financial, investment, tax, legal, or professional advice.
          Some content may be incomplete, outdated, or incorrect, and AI tools
          helped create parts of this website. Always do your own research and
          consider speaking with a qualified professional before making financial
          decisions.
        </p>
      </footer>

      {!isHome ? (
        <nav className="mobile-nav" aria-label="Mobile">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive ? "mobile-link mobile-link-active" : "mobile-link"
              }
            >
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
