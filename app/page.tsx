"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useParents, useTeachers, useLedger, useBureauProfile } from "../lib/firebase";
import type { CSSProperties } from "react";

/* ──────────────────────────────────────────────
   Dashboard — Main Page
   Shows overview metrics, AI coach, and funnel
   ────────────────────────────────────────────── */

function Icon({ name }: { name: string }) {
  return <span className="icon" data-icon={name} aria-hidden="true" />;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const bureau = useBureauProfile(user?.uid);
  const { parents } = useParents(user?.uid);
  const { teachers } = useTeachers(user?.uid);
  const { ledger } = useLedger(user?.uid);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  const bureauName = bureau?.name ?? "My Bureau";

  // Live metrics
  const todayStr = new Date().toISOString().slice(0, 10);
  const newToday = parents.filter((p) => p.createdAt?.startsWith(todayStr)).length;
  const readyTeachers = teachers.filter((t) => t.status === "Ready").length;
  const matchingCount = parents.filter((p) => p.status === "Matching" || p.status === "Urgent").length;
  const pendingAmount = ledger.reduce((sum, e) => sum + (e.parentAmount - e.paid), 0);

  // AI suggestions based on real data
  const urgentParents = parents.filter((p) => p.status === "Urgent");
  const advice = [
    urgentParents.length > 0
      ? { title: "Urgent Leads", body: `${urgentParents.length} urgent lead${urgentParents.length > 1 ? "s" : ""} pending. ${urgentParents[0]?.name} ko sabse pehle call karo.` }
      : { title: "Sab sorted!", body: "Koi urgent lead nahi hai. Naye leads laane ke liye form link share karo." },
    readyTeachers > 0
      ? { title: "Teachers available", body: `${readyTeachers} teacher${readyTeachers > 1 ? "s" : ""} ready hai${readyTeachers > 1 ? "n" : ""}. Inhe matching mein use karo.` }
      : { title: "More teachers needed", body: "Ready teachers kam hain. Teacher form link share karo." },
    pendingAmount > 0
      ? { title: "Payments pending", body: `Rs. ${pendingAmount.toLocaleString("en-IN")} pending hai. Khatabook mein jaake reminder bhejo.` }
      : { title: "All clear!", body: "Koi pending payment nahi hai. Great job!" },
  ];

  // Funnel data from real counts
  const totalLeads = parents.length;
  const matchingLeads = parents.filter((p) => ["Matching", "Demo Done", "Joined"].includes(p.status)).length;
  const demoLeads = parents.filter((p) => ["Demo Done", "Joined"].includes(p.status)).length;
  const joinedLeads = parents.filter((p) => p.status === "Joined").length;
  const maxFunnel = Math.max(totalLeads, 1);

  const funnel = [
    { label: "New Leads", value: totalLeads, bar: (totalLeads / maxFunnel) * 100 },
    { label: "Matching", value: matchingLeads, bar: (matchingLeads / maxFunnel) * 100 },
    { label: "Demo Done", value: demoLeads, bar: (demoLeads / maxFunnel) * 100 },
    { label: "Joined", value: joinedLeads, bar: (joinedLeads / maxFunnel) * 100 },
  ];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar" aria-label="Primary">
        <a className="brand" href="/">
          <span className="brand-mark">TB</span>
          <span>
            <strong>{bureauName}</strong>
            <small>Bureau Dashboard</small>
          </span>
        </a>
        <nav className="nav-list">
          <a className="nav-item active" href="/"><Icon name="grid" />Dashboard</a>
          <a className="nav-item" href="/parents"><Icon name="parent" />Parents</a>
          <a className="nav-item" href="/teachers"><Icon name="teacher" />Teachers</a>
          <a className="nav-item" href="/matching"><Icon name="spark" />AI Matching</a>
          <a className="nav-item" href="/khatabook"><Icon name="wallet" />Khatabook</a>
        </nav>
        <div className="sidebar-note">
          <span className="status-dot" />
          <p>Today: {newToday} new lead{newToday !== 1 ? "s" : ""}, {readyTeachers} teacher{readyTeachers !== 1 ? "s" : ""} ready, Rs. {pendingAmount.toLocaleString("en-IN")} pending.</p>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Bureau owner workspace</p>
            <h1>Business Dashboard</h1>
          </div>
          <div className="top-actions">
            <a className="secondary-button" href={`/forms/parent?bureau=${user.uid}`}>Parent Form Link</a>
            <a className="primary-button" href={`/forms/teacher?bureau=${user.uid}`}>
              <Icon name="plus" />
              Teacher Form Link
            </a>
          </div>
        </header>

        {/* Hero */}
        <section className="hero-band">
          <div className="hero-copy">
            <p className="eyebrow">How business is running</p>
            <h2>Clear numbers, pending work, and daily cash position.</h2>
            <div className="hero-actions">
              <a className="primary-button" href="/parents">Call Urgent Leads</a>
              <a className="secondary-button" href="/khatabook" style={{ background: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }}>
                Open Payment Book
              </a>
            </div>
          </div>
          <div className="hero-panel" aria-label="AI business summary">
            <div className="priority-row">
              <Icon name="bolt" />
              <div>
                <strong>AI Business Tip</strong>
                <p>{advice[0].body}</p>
              </div>
            </div>
            <div className="match-score">
              <span>{totalLeads > 0 ? Math.round((joinedLeads / totalLeads) * 100) || 0 : 0}%</span>
              <small>conversion rate</small>
            </div>
          </div>
        </section>

        {/* Metrics */}
        <section className="metric-grid" aria-label="Business analytics">
          {[
            { label: "Open Parent Leads", value: String(parents.length), note: `${newToday} new today`, icon: "parent" },
            { label: "Available Teachers", value: String(teachers.length), note: `${readyTeachers} ready for demo`, icon: "teacher" },
            { label: "Match Pipeline", value: String(matchingCount), note: `${urgentParents.length} urgent`, icon: "spark" },
            { label: "Net Collection", value: `₹${pendingAmount > 0 ? pendingAmount.toLocaleString("en-IN") : "0"}`, note: `${ledger.length} entries`, icon: "wallet" },
          ].map((m) => (
            <article className="metric-card" key={m.label}>
              <Icon name={m.icon} />
              <p>{m.label}</p>
              <strong>{m.value}</strong>
              <small>{m.note}</small>
            </article>
          ))}
        </section>

        {/* AI Coach + Funnel */}
        <section className="content-grid">
          {/* AI Coach */}
          <aside className="panel ai-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Smart assistant</p>
                <h3>Bureau AI Coach</h3>
              </div>
              <span className="live-badge">Live</span>
            </div>
            <div className="advice-list">
              {advice.map((item) => (
                <article key={item.title}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <div className="chat-input">
              <input type="text" defaultValue="Suggest today's best actions" aria-label="AI prompt" />
              <button className="icon-button" type="button" aria-label="Send" title="Send">
                <Icon name="send" />
              </button>
            </div>
          </aside>

          {/* Funnel */}
          <div className="panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Quick analytics</p>
                <h3>Lead Conversion</h3>
              </div>
              <button className="secondary-button small" type="button">This Month</button>
            </div>
            <div className="funnel-list">
              {funnel.map((row) => (
                <div className="funnel-row" key={row.label}>
                  <span>{row.label}</span>
                  <strong>{row.value}</strong>
                  <i style={{ "--bar": `${row.bar}%` } as CSSProperties} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
