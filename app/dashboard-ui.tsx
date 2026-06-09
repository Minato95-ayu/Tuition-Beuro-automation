import type { CSSProperties, ReactNode } from "react";

type PersonStatus = "Urgent" | "Matching" | "Demo Done" | "Ready" | "Busy";
type IconName = "grid" | "parent" | "teacher" | "spark" | "wallet" | "plus" | "bolt" | "send";

export const metrics = [
  { label: "Open Parent Leads", value: "31", note: "7 new today", icon: "parent" as const },
  { label: "Available Teachers", value: "118", note: "23 ready for demo", icon: "teacher" as const },
  { label: "Match Pipeline", value: "46", note: "12 high priority", icon: "spark" as const },
  { label: "Net Collection", value: "Rs. 84k", note: "Rs. 18.5k pending", icon: "wallet" as const }
];

export const advice = [
  { title: "Do this first", body: "Call Priya Sharma and offer Amit + Kavita. Both are nearby and inside budget." },
  { title: "Improve revenue", body: "Ask 5 approved Maths teachers for premium listing. Demand is high this week." },
  { title: "Reduce pending amount", body: "Send polite reminder to 3 parents whose demo is completed but commission is unpaid." }
];

export const funnel = [
  { label: "New Leads", value: 96, bar: 96 },
  { label: "Demo Scheduled", value: 58, bar: 64 },
  { label: "Teacher Joined", value: 34, bar: 42 },
  { label: "Payment Collected", value: 27, bar: 34 }
];

export const parents = [
  {
    name: "Priya Sharma",
    details: "Class 10 Maths | Rohini | Budget Rs. 4,000 | Timing 6-8 PM",
    note: "Mobile hidden until owner approval | Status: needs demo today",
    status: "Urgent" as const,
    urgent: true
  },
  {
    name: "Neha Gupta",
    details: "Class 8 Science | Pitampura | Budget Rs. 5,500 | Evening",
    note: "Requirement: female tutor preferred | Status: matching",
    status: "Matching" as const
  },
  {
    name: "Amit Bansal",
    details: "Class 12 Economics | Dwarka | Budget Rs. 6,000 | Weekend",
    note: "Demo done with 1 teacher | Status: payment follow-up",
    status: "Demo Done" as const
  }
];

export const teachers = [
  {
    name: "Amit Verma",
    details: "Maths | Rohini | Fee Rs. 3,500 | Exp 6 years",
    note: "Available: Mon-Sat evening | Docs verified",
    status: "Ready" as const
  },
  {
    name: "Kavita Jain",
    details: "Maths, Science | Rohini | Fee Rs. 4,000 | Exp 4 years",
    note: "Available for home tuition | Good demo rating",
    status: "Ready" as const
  },
  {
    name: "Ritika Saini",
    details: "Science | Pitampura | Fee Rs. 5,000 | Exp 5 years",
    note: "Female tutor | Parent feedback strong",
    status: "Busy" as const
  }
];

export const matches = [
  {
    parent: "Priya Sharma",
    requirement: "Class 10 Maths, Rohini, Rs. 4,000",
    options: [
      { name: "Amit Verma", score: "96% fit", reason: "Nearby, fee lower than budget" },
      { name: "Kavita Jain", score: "91% fit", reason: "Strong demo rating, same area" },
      { name: "Rahul Mehta", score: "82% fit", reason: "Online backup option" }
    ]
  },
  {
    parent: "Neha Gupta",
    requirement: "Class 8 Science, Pitampura, female tutor",
    options: [
      { name: "Ritika Saini", score: "94% fit", reason: "Female tutor, nearby, science expert" },
      { name: "Sana Khan", score: "87% fit", reason: "Good for junior classes" }
    ]
  }
];

export const ledger = [
  {
    parent: "Priya Sharma",
    teacher: "Amit Verma",
    parentAmount: "Rs. 4,000",
    teacherAmount: "Rs. 3,500",
    bureauShare: "Rs. 500",
    paid: "Rs. 0",
    balance: "Rs. 4,000",
    dueDate: "10 Jun"
  },
  {
    parent: "Amit Bansal",
    teacher: "Ritika Saini",
    parentAmount: "Rs. 6,000",
    teacherAmount: "Rs. 4,500",
    bureauShare: "Rs. 1,500",
    paid: "Rs. 3,000",
    balance: "Rs. 3,000",
    dueDate: "12 Jun"
  },
  {
    parent: "Neha Gupta",
    teacher: "Kavita Jain",
    parentAmount: "Rs. 5,500",
    teacherAmount: "Rs. 4,000",
    bureauShare: "Rs. 1,500",
    paid: "Rs. 5,500",
    balance: "Clear",
    dueDate: "Paid",
    clear: true
  }
];

const navItems: Array<{ label: string; href: string; icon: IconName; key: string }> = [
  { label: "Dashboard", href: "/", icon: "grid", key: "dashboard" },
  { label: "Parents", href: "/parents", icon: "parent", key: "parents" },
  { label: "Teachers", href: "/teachers", icon: "teacher", key: "teachers" },
  { label: "AI Matching", href: "/matching", icon: "spark", key: "matching" },
  { label: "Khatabook", href: "/khatabook", icon: "wallet", key: "khatabook" }
];

export function Icon({ name }: { name: IconName }) {
  return <span className="icon" data-icon={name} aria-hidden="true" />;
}

export function StatusTag({ status }: { status: PersonStatus }) {
  const className = status === "Ready" || status === "Demo Done" ? "approved" : status === "Matching" ? "review" : "pending";
  return <span className={`tag ${className}`}>{status}</span>;
}

export function AppShell({ active, title, eyebrow, actions, children }: {
  active: string;
  title: string;
  eyebrow: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary">
        <a className="brand" href="/">
          <span className="brand-mark">TB</span>
          <span>
            <strong>Rohini Tutors</strong>
            <small>Bureau Dashboard</small>
          </span>
        </a>
        <nav className="nav-list">
          {navItems.map((item) => (
            <a className={`nav-item ${active === item.key ? "active" : ""}`} href={item.href} key={item.href}>
              <Icon name={item.icon} />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="status-dot" />
          <p>Today: 7 new leads, 4 matches ready, Rs. 18,500 payment pending.</p>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
          {actions && <div className="top-actions">{actions}</div>}
        </header>
        {children}
      </main>
    </div>
  );
}

export function MetricsGrid() {
  return (
    <section className="metric-grid" aria-label="Business analytics">
      {metrics.map((metric) => (
        <article className="metric-card" key={metric.label}>
          <Icon name={metric.icon} />
          <p>{metric.label}</p>
          <strong>{metric.value}</strong>
          <small>{metric.note}</small>
        </article>
      ))}
    </section>
  );
}

export function AiCoachPanel() {
  return (
    <aside className="panel ai-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Happy assistant</p>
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
  );
}

export function FunnelPanel() {
  return (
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
  );
}
