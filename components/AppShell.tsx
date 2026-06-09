"use client";

/* ──────────────────────────────────────────────
   AppShell — Layout shell with sidebar + topbar
   Provides the main chrome for every dashboard page.
   - Dark navy sidebar with nav links & status note
   - Topbar with eyebrow, title, optional action buttons
   - Icon component using CSS clip-path via data-icon
   ────────────────────────────────────────────── */

import type { ReactNode } from "react";
import { signOut } from "../lib/firebase";

/* ─── Icon names supported by clip-path rules ── */
export type IconName =
  | "grid"
  | "parent"
  | "teacher"
  | "spark"
  | "wallet"
  | "plus"
  | "bolt"
  | "send"
  | "logout"
  | "search"
  | "phone"
  | "whatsapp"
  | "copy"
  | "qr";

/**
 * Icon — Renders an inline icon using CSS clip-path.
 * The actual shape is defined via [data-icon="…"] rules in globals.css.
 * For icons not yet in globals.css we inject inline clip-path styles.
 */
export function Icon({ name }: { name: IconName }) {
  // Extra icons that may not be in globals.css yet —
  // define their clip-paths inline so the component is self-contained.
  const extraClipPaths: Partial<Record<IconName, string>> = {
    logout:
      "polygon(0 20%, 60% 20%, 60% 0, 100% 50%, 60% 100%, 60% 80%, 0 80%)",
    search:
      "polygon(42% 0, 70% 0, 70% 6%, 56% 6%, 72% 28%, 100% 28%, 100% 100%, 72% 100%, 72% 40%, 56% 18%, 42% 6%, 28% 18%, 18% 40%, 18% 60%, 28% 82%, 42% 94%, 56% 82%, 62% 72%, 72% 82%, 62% 94%, 42% 100%, 22% 88%, 8% 68%, 8% 32%, 22% 12%)",
    phone:
      "polygon(30% 0, 70% 0, 70% 100%, 30% 100%, 30% 0, 38% 8%, 38% 84%, 62% 84%, 62% 8%, 38% 8%, 44% 90%, 56% 90%, 56% 96%, 44% 96%)",
    whatsapp:
      "polygon(50% 0, 78% 8%, 96% 30%, 100% 56%, 92% 80%, 76% 94%, 56% 100%, 34% 98%, 16% 90%, 0 100%, 8% 80%, 2% 62%, 4% 38%, 16% 16%, 36% 4%)",
    copy:
      "polygon(24% 0, 100% 0, 100% 76%, 76% 76%, 76% 100%, 0 100%, 0 24%, 24% 24%, 24% 0, 32% 8%, 32% 32%, 8% 32%, 8% 92%, 68% 92%, 68% 76%, 32% 76%, 32% 32%, 92% 32%, 92% 8%, 32% 8%)",
    qr:
      "polygon(0 0, 40% 0, 40% 40%, 0 40%, 0 0, 8% 8%, 8% 32%, 32% 32%, 32% 8%, 8% 8%, 60% 0, 100% 0, 100% 40%, 60% 40%, 60% 0, 68% 8%, 68% 32%, 92% 32%, 92% 8%, 68% 8%, 0 60%, 40% 60%, 40% 100%, 0 100%, 0 60%, 8% 68%, 8% 92%, 32% 92%, 32% 68%, 8% 68%, 60% 60%, 100% 60%, 100% 100%, 60% 100%, 60% 60%, 68% 68%, 68% 92%, 92% 92%, 92% 68%, 68% 68%)",
  };

  const extraStyle = extraClipPaths[name]
    ? { clipPath: extraClipPaths[name] }
    : undefined;

  return (
    <span
      className="icon"
      data-icon={name}
      aria-hidden="true"
      style={extraStyle}
    />
  );
}

/* ─── Sidebar navigation items ──────────────── */
const navItems: Array<{ label: string; href: string; icon: IconName; key: string }> = [
  { label: "Dashboard",   href: "/",          icon: "grid",    key: "dashboard" },
  { label: "Parents",     href: "/parents",   icon: "parent",  key: "parents" },
  { label: "Teachers",    href: "/teachers",  icon: "teacher", key: "teachers" },
  { label: "AI Matching", href: "/matching",  icon: "spark",   key: "matching" },
  { label: "Khatabook",   href: "/khatabook", icon: "wallet",  key: "khatabook" },
];

/* ─── Props ─────────────────────────────────── */
interface AppShellProps {
  /** Key of the active nav item (e.g. "dashboard", "parents") */
  active: string;
  /** Page title displayed in the topbar */
  title: string;
  /** Small accent text above the title */
  eyebrow: string;
  /** Bureau display name shown in the sidebar brand area */
  bureauName: string;
  /** Optional action buttons rendered in the topbar */
  actions?: ReactNode;
  /** Page content */
  children: ReactNode;
}

export default function AppShell({
  active,
  title,
  eyebrow,
  bureauName,
  actions,
  children,
}: AppShellProps) {
  /** Handle logout — calls Firebase signOut then redirects */
  const handleLogout = async () => {
    try {
      await signOut();
      window.location.href = "/";
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="app-shell">
      {/* ── Sidebar ────────────────────────────── */}
      <aside className="sidebar" aria-label="Primary navigation">
        {/* Brand / bureau identity */}
        <a className="brand" href="/">
          <span className="brand-mark">
            {bureauName.charAt(0).toUpperCase()}
          </span>
          <span>
            <strong>{bureauName}</strong>
            <small>Bureau Dashboard</small>
          </span>
        </a>

        {/* Navigation links */}
        <nav className="nav-list">
          {navItems.map((item) => (
            <a
              className={`nav-item ${active === item.key ? "active" : ""}`}
              href={item.href}
              key={item.href}
            >
              <Icon name={item.icon} />
              {item.label}
            </a>
          ))}
        </nav>

        {/* Live status note */}
        <div className="sidebar-note">
          <span className="status-dot" />
          <p>
            Your bureau is live. Use the AI Coach to find today&apos;s best
            actions.
          </p>
        </div>

        {/* Logout button pinned at bottom */}
        <button
          className="nav-item"
          onClick={handleLogout}
          type="button"
          style={{ marginTop: "auto", border: "none", background: "transparent" }}
          aria-label="Sign out"
        >
          <Icon name="logout" />
          Logout
        </button>
      </aside>

      {/* ── Main content area ──────────────────── */}
      <main className="main">
        {/* Topbar with eyebrow + title + optional actions */}
        <header className="topbar">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
          {actions && <div className="top-actions">{actions}</div>}
        </header>

        {/* Page body */}
        {children}
      </main>
    </div>
  );
}
