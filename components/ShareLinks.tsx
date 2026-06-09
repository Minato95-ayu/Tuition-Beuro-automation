"use client";

/* ──────────────────────────────────────────────
   ShareLinks — Share registration form links
   Generates a form URL for parent or teacher
   registration and provides:
     • WhatsApp share (opens wa.me with pre-filled message)
     • Copy to clipboard (with brief toast feedback)
   ────────────────────────────────────────────── */

import { useState, useCallback } from "react";
import { Icon } from "./AppShell";

/* ─── Props ─────────────────────────────────── */
interface ShareLinksProps {
  /** The bureau's unique ID (Firebase Auth UID) */
  bureauId: string;
  /** Which form to share — parent registration or teacher registration */
  type: "parent" | "teacher";
}

export default function ShareLinks({ bureauId, type }: ShareLinksProps) {
  const [copied, setCopied] = useState(false);

  /** Build the public form URL */
  const formUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/forms/${type}?bureau=${bureauId}`
      : `/forms/${type}?bureau=${bureauId}`;

  /** Friendly label for messages */
  const label = type === "parent" ? "Parent" : "Teacher";

  /**
   * Open WhatsApp with a pre-filled message containing the form link.
   * Uses the wa.me deep link so it works on mobile and desktop.
   */
  const handleWhatsAppShare = useCallback(() => {
    const message = encodeURIComponent(
      `Register as a ${label} on our bureau! Fill this form: ${formUrl}`
    );
    window.open(`https://wa.me/?text=${message}`, "_blank", "noopener");
  }, [formUrl, label]);

  /**
   * Copy the form URL to the clipboard.
   * Shows a brief "Copied!" toast that auto-dismisses after 2 seconds.
   */
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(formUrl);
      setCopied(true);
      // Auto-dismiss the toast after 2 seconds
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  }, [formUrl]);

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      {/* WhatsApp share button */}
      <button
        className="primary-button"
        type="button"
        onClick={handleWhatsAppShare}
        title={`Share ${label} form via WhatsApp`}
      >
        <Icon name="whatsapp" />
        WhatsApp
      </button>

      {/* Copy link button with toast feedback */}
      <button
        className="secondary-button"
        type="button"
        onClick={handleCopy}
        title={`Copy ${label} form link`}
      >
        <Icon name="copy" />
        {copied ? "Copied!" : "Copy Link"}
      </button>
    </div>
  );
}
