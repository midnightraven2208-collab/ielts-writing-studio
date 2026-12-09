import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BookMarked,
  Command,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { STUDIO_ROUTES } from "../../data/navigation";
import { useStudio } from "../../hooks/useStudio";
import { ToastViewport } from "../ui";
import { CommandPalette } from "./CommandPalette";
import { NotebookDrawer } from "./NotebookDrawer";
import { StudioFooter } from "./StudioFooter";

export function StudioLayout({ children }: { children: React.ReactNode }) {
  const {
    settings,
    toggleTheme,
    notebook,
    setNotebookOpen,
    setCommandOpen,
    toasts,
    dismissToast,
  } = useStudio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const mainRoutes = STUDIO_ROUTES.filter(
    (r) => r.path !== "/settings" && r.path !== "/privacy",
  );
  const settingsRoute = STUDIO_ROUTES.find((r) => r.path === "/settings");
  const privacyRoute = STUDIO_ROUTES.find((r) => r.path === "/privacy");
  const mobileBarRoutes = STUDIO_ROUTES.slice(0, 3); // Home, Arena, Anatomy Lab

  return (
    <div className="min-h-screen bg-[var(--bg-ivory)] text-[var(--text-charcoal)] flex flex-col md:flex-row overflow-x-clip">
      {/* Skip to content */}
      <a
        href="#studio-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--primary-forest)] focus:text-[var(--primary-forest-ink)] focus:text-sm"
      >
        Skip to content
      </a>

      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Studio navigation"
        className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 border-r border-[var(--border-hairline)] bg-[var(--surface-cream)]/45 sticky top-0 h-screen"
      >
        <div className="px-6 pt-7 pb-5 border-b border-[var(--border-hairline)]">
          <NavLink
            to="/"
            className="font-serif-display text-2xl tracking-tight text-[var(--text-charcoal)] block whitespace-nowrap"
          >
            IELTS Writing Studio
          </NavLink>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Guest workspace · Saved locally
          </p>
        </div>

        <div className="px-4 pt-4">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <Command className="w-3.5 h-3.5" />
              Jump anywhere
            </span>
            <span className="font-mono-num text-[11px] opacity-80">⌘K</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {mainRoutes.map((route) => {
            const Icon = route.icon;
            return (
              <NavLink
                key={route.path}
                to={route.path}
                end={route.path === "/"}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] font-medium border border-[var(--border-hairline)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] border border-transparent"
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate whitespace-nowrap">
                    {route.label}
                  </span>
                </span>
                {route.status === "upcoming" && (
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                    Next
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-hairline)] space-y-2">
          <button
            type="button"
            onClick={() => setNotebookOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-sm text-[var(--text-charcoal)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <BookMarked className="w-4 h-4 text-[var(--primary-forest)]" />
              Notebook
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {notebook.length} · N
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {settingsRoute && (
              <NavLink
                to={settingsRoute.path}
                className={({ isActive }) =>
                  `flex-1 flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                    isActive
                      ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] font-medium border border-[var(--border-hairline)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] border border-transparent"
                  }`
                }
              >
                <settingsRoute.icon className="w-3.5 h-3.5 shrink-0" />
                <span>Settings</span>
              </NavLink>
            )}

            {privacyRoute && (
              <NavLink
                to={privacyRoute.path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                    isActive
                      ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] font-medium border border-[var(--border-hairline)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] border border-transparent"
                  }`
                }
              >
                <privacyRoute.icon className="w-3.5 h-3.5 shrink-0" />
                <span>Privacy</span>
              </NavLink>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                settings.theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
              title={
                settings.theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
              className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)] transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            >
              {settings.theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-16 md:pb-0">
        {/* Compact Mobile Top Strip (scrolls with page so sticky height stays well under 15%) */}
        <header className="md:hidden flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-ivory)]">
          <NavLink
            to="/"
            className="font-serif-display text-xl text-[var(--text-charcoal)] whitespace-nowrap"
          >
            IELTS Writing Studio
          </NavLink>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                settings.theme === "light"
                  ? "Switch to dark theme"
                  : "Switch to light theme"
              }
              className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              {settings.theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
              className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <Command className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main id="studio-main" className="flex-1">
          {children}
        </main>

        <StudioFooter />
      </div>

      {/* Mobile Bottom Navigation Bar (single compact 56px bar < 8% of viewport) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[var(--surface-elevated)] border-t border-[var(--border-hairline)] grid grid-cols-5 items-center px-1"
      >
        {mobileBarRoutes.map((route) => {
          const Icon = route.icon;
          const active = location.pathname === route.path;
          return (
            <button
              key={route.path}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(route.path);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] cursor-pointer ${
                active
                  ? "text-[var(--primary-forest)] font-medium"
                  : "text-[var(--text-muted)]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[64px]">
                {route.path === "/" ? "Home" : route.label.replace("The ", "")}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setNotebookOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-0.5 h-full text-[11px] text-[var(--text-muted)] cursor-pointer"
        >
          <BookMarked className="w-4 h-4" />
          <span>Notebook</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] cursor-pointer ${
            mobileMenuOpen
              ? "text-[var(--primary-forest)] font-medium"
              : "text-[var(--text-muted)]"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4" />
          ) : (
            <Menu className="w-4 h-4" />
          )}
          <span>Studio</span>
        </button>
      </nav>

      {/* Mobile Full Studio Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bottom-14 z-30 bg-black/40 flex items-end"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setMobileMenuOpen(false);
            }
          }}
        >
          <div className="w-full rounded-t-2xl border-t border-[var(--border-strong)] bg-[var(--surface-elevated)] p-5 space-y-2 max-h-[75vh] overflow-y-auto">
            <p className="text-xs font-medium text-[var(--text-muted)] px-2 pb-1">
              All Studio Rooms
            </p>
            {STUDIO_ROUTES.map((route) => {
              const Icon = route.icon;
              const active = location.pathname === route.path;
              return (
                <button
                  key={route.path}
                  type="button"
                  onClick={() => {
                    navigate(route.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-lg text-sm text-left cursor-pointer ${
                    active
                      ? "bg-[var(--surface-cream)] text-[var(--text-charcoal)] font-medium"
                      : "text-[var(--text-charcoal)]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-[var(--primary-forest)]" />
                    <span>{route.label}</span>
                  </span>
                  {route.status === "upcoming" && (
                    <span className="text-xs text-[var(--text-muted)]">
                      Next stage
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <NotebookDrawer />
      <CommandPalette />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
