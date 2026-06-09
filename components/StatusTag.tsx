/* ──────────────────────────────────────────────
   StatusTag — Coloured badge for entity status
   Maps status strings to CSS modifier classes:
     • approved  → green  (Ready, Demo Done, Joined, Clear)
     • review    → blue   (Matching, Partial)
     • pending   → amber  (everything else: New, Urgent, etc.)
   ────────────────────────────────────────────── */

/* ─── Props ─────────────────────────────────── */
interface StatusTagProps {
  /** The status text to display, e.g. "Ready", "Matching", "Pending" */
  status: string;
}

/**
 * StatusTag renders a pill-shaped badge with colour coding.
 * Uses the .tag CSS class from globals.css plus a modifier class.
 */
export default function StatusTag({ status }: StatusTagProps) {
  // Determine which colour variant to apply
  const modifier = getStatusModifier(status);

  return <span className={`tag ${modifier}`}>{status}</span>;
}

/**
 * Maps a status string to its CSS modifier class name.
 * Grouped by intent so it's easy to extend later.
 */
function getStatusModifier(status: string): string {
  // Positive / completed states → green badge
  const approved = ["Ready", "Demo Done", "Joined", "Clear"];
  if (approved.includes(status)) return "approved";

  // In-progress / review states → blue badge
  const review = ["Matching", "Partial"];
  if (review.includes(status)) return "review";

  // Everything else (New, Urgent, Pending, Busy, etc.) → amber badge
  return "pending";
}
