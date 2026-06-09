/* ──────────────────────────────────────────────
   FunnelPanel — Lead conversion funnel chart
   Calculates five funnel stages from real data:
     New Leads → Matching → Demo Done → Joined → Payment Collected
   Uses the CSS var(--bar) pattern for bar width.
   ────────────────────────────────────────────── */

import type { CSSProperties } from "react";
import type { Parent, LedgerEntry } from "../lib/types";

/* ─── Props ─────────────────────────────────── */
interface FunnelPanelProps {
  /** All parents belonging to this bureau */
  parents: Parent[];
  /** All ledger entries belonging to this bureau */
  ledger: LedgerEntry[];
}

/* ─── Funnel row shape ──────────────────────── */
interface FunnelRow {
  label: string;
  value: number;
  /** Bar width as a percentage (0–100) */
  bar: number;
}

/**
 * Build funnel rows from live data.
 * Each stage is a subset of the previous one, showing progressive conversion.
 */
function buildFunnel(parents: Parent[], ledger: LedgerEntry[]): FunnelRow[] {
  // Count parents at each status (cumulative funnel)
  const totalLeads = parents.length;
  const matching = parents.filter(
    (p) => p.status === "Matching" || p.status === "Demo Done" || p.status === "Joined"
  ).length;
  const demoDone = parents.filter(
    (p) => p.status === "Demo Done" || p.status === "Joined"
  ).length;
  const joined = parents.filter((p) => p.status === "Joined").length;

  // Payments collected = ledger entries marked Clear
  const paymentCollected = ledger.filter((e) => e.status === "Clear").length;

  // The max value anchors the bar at 100%
  const max = Math.max(totalLeads, 1); // avoid division by zero

  return [
    { label: "New Leads",          value: totalLeads,        bar: Math.round((totalLeads / max) * 100) },
    { label: "Matching",           value: matching,          bar: Math.round((matching / max) * 100) },
    { label: "Demo Done",          value: demoDone,          bar: Math.round((demoDone / max) * 100) },
    { label: "Joined",             value: joined,            bar: Math.round((joined / max) * 100) },
    { label: "Payment Collected",  value: paymentCollected,  bar: Math.round((paymentCollected / max) * 100) },
  ];
}

export default function FunnelPanel({ parents, ledger }: FunnelPanelProps) {
  const rows = buildFunnel(parents, ledger);

  return (
    <div className="panel">
      {/* Panel header */}
      <div className="panel-header">
        <div>
          <p className="eyebrow">Quick analytics</p>
          <h3>Lead Conversion</h3>
        </div>
        <button className="secondary-button small" type="button">
          This Month
        </button>
      </div>

      {/* Funnel rows */}
      <div className="funnel-list">
        {rows.map((row) => (
          <div className="funnel-row" key={row.label}>
            {/* Stage label */}
            <span>{row.label}</span>

            {/* Numeric count */}
            <strong>{row.value}</strong>

            {/*
              Progress bar — uses the CSS var(--bar) pattern.
              The <i> element draws a gradient that fills to --bar%.
            */}
            <i style={{ "--bar": `${row.bar}%` } as CSSProperties} />
          </div>
        ))}
      </div>
    </div>
  );
}
