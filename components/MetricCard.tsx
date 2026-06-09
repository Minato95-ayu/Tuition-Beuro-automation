/* ──────────────────────────────────────────────
   MetricCard — Single KPI metric card
   Shows an icon, label, headline value, and
   a small context note underneath.
   ────────────────────────────────────────────── */

import { Icon } from "./AppShell";
import type { IconName } from "./AppShell";

/* ─── Props ─────────────────────────────────── */
interface MetricCardProps {
  /** Descriptive label, e.g. "Open Parent Leads" */
  label: string;
  /** Headline number / text, e.g. "31" or "₹84k" */
  value: string;
  /** Small contextual note, e.g. "7 new today" */
  note: string;
  /** Icon name for the card's visual, e.g. "parent" */
  icon: string;
}

/**
 * MetricCard renders a compact analytics tile.
 * Uses the .metric-card CSS class from globals.css.
 */
export default function MetricCard({ label, value, note, icon }: MetricCardProps) {
  return (
    <article className="metric-card">
      {/* Card icon — cast to IconName for type safety */}
      <Icon name={icon as IconName} />

      {/* Label (muted text above the value) */}
      <p>{label}</p>

      {/* Main numeric / text value */}
      <strong>{value}</strong>

      {/* Contextual note below the value */}
      <small>{note}</small>
    </article>
  );
}
