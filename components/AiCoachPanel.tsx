"use client";

/* ──────────────────────────────────────────────
   AiCoachPanel — Smart suggestion panel
   Analyses live parent & teacher data to produce
   three actionable tips.  Falls back to generic
   coaching advice when data is empty.
   ────────────────────────────────────────────── */

import { useState } from "react";
import { Icon } from "./AppShell";
import type { Parent, Teacher } from "../lib/types";

/* ─── Props ─────────────────────────────────── */
interface AiCoachPanelProps {
  /** All parents belonging to this bureau */
  parents: Parent[];
  /** All teachers belonging to this bureau */
  teachers: Teacher[];
}

/* ─── Suggestion shape ──────────────────────── */
interface Suggestion {
  title: string;
  body: string;
}

/**
 * Build smart suggestions from real data.
 * Returns up to 3 tips prioritised by urgency.
 */
function generateSuggestions(parents: Parent[], teachers: Teacher[]): Suggestion[] {
  const tips: Suggestion[] = [];

  // 1. Urgent parents that need immediate follow-up
  const urgentParents = parents.filter((p) => p.status === "Urgent");
  if (urgentParents.length > 0) {
    const names = urgentParents
      .slice(0, 3)
      .map((p) => p.name)
      .join(", ");
    tips.push({
      title: "Call urgent leads first",
      body: `${urgentParents.length} parent${urgentParents.length > 1 ? "s" : ""} need${urgentParents.length === 1 ? "s" : ""} immediate attention: ${names}. Follow up today to avoid losing them.`,
    });
  }

  // 2. Teachers that are ready and can be assigned
  const readyTeachers = teachers.filter((t) => t.status === "Ready");
  if (readyTeachers.length > 0) {
    const names = readyTeachers
      .slice(0, 3)
      .map((t) => t.name)
      .join(", ");
    tips.push({
      title: "List available teachers",
      body: `${readyTeachers.length} teacher${readyTeachers.length > 1 ? "s are" : " is"} ready for new demos: ${names}. Match them to open leads.`,
    });
  }

  // 3. Parents with Demo Done — likely pending payment
  const demoDone = parents.filter((p) => p.status === "Demo Done");
  if (demoDone.length > 0) {
    const names = demoDone
      .slice(0, 3)
      .map((p) => p.name)
      .join(", ");
    tips.push({
      title: "Collect pending payments",
      body: `${demoDone.length} parent${demoDone.length > 1 ? "s have" : " has"} completed demos but haven't paid yet: ${names}. Send a polite payment reminder.`,
    });
  }

  return tips;
}

/**
 * Generic fallback tips when there's no data to analyse.
 */
const fallbackTips: Suggestion[] = [
  {
    title: "Add your first parents",
    body: "Import or manually add parent leads to start building your matching pipeline.",
  },
  {
    title: "Onboard teachers",
    body: "Share the teacher registration form link so tutors can sign up directly.",
  },
  {
    title: "Explore AI Matching",
    body: "Once you have parents and teachers, the AI engine will suggest the best matches automatically.",
  },
];

export default function AiCoachPanel({ parents, teachers }: AiCoachPanelProps) {
  const [chatInput, setChatInput] = useState("Suggest today's best actions");

  // Build data-driven suggestions; fall back to generic tips
  const dataTips = generateSuggestions(parents, teachers);
  const suggestions = dataTips.length > 0 ? dataTips.slice(0, 3) : fallbackTips;

  return (
    <aside className="panel ai-panel">
      {/* Panel header with Live badge */}
      <div className="panel-header">
        <div>
          <p className="eyebrow">Happy assistant</p>
          <h3>Bureau AI Coach</h3>
        </div>
        <span className="live-badge">Live</span>
      </div>

      {/* Suggestion cards */}
      <div className="advice-list">
        {suggestions.map((item) => (
          <article key={item.title}>
            <strong>{item.title}</strong>
            <p>{item.body}</p>
          </article>
        ))}
      </div>

      {/* Chat input — cosmetic for now */}
      <div className="chat-input">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          aria-label="AI prompt"
          placeholder="Ask your AI coach…"
        />
        <button className="icon-button" type="button" aria-label="Send" title="Send">
          <Icon name="send" />
        </button>
      </div>
    </aside>
  );
}
