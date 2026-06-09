"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAuth,
  useParents,
  addParent,
  deleteParent,
  updateParentStatus,
  useBureauProfile,
} from "../../lib/firebase";
import AppShell, { Icon } from "../../components/AppShell";
import StatusTag from "../../components/StatusTag";
import ShareLinks from "../../components/ShareLinks";
import { parentFormSchema } from "../../lib/validation";
import type { Parent, ParentStatus } from "../../lib/types";

export default function ParentsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const bureau = useBureauProfile(user?.uid);
  const { parents, loading: dataLoading } = useParents(user?.uid);

  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [revealedMobiles, setRevealedMobiles] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  const bureauName = bureau?.name ?? "My Bureau";

  // Actions handler
  const handleAddParent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const rawData: Omit<Parent, "id"> = {
      name: formData.get("name") as string,
      mobile: formData.get("mobile") as string,
      location: formData.get("location") as string,
      className: formData.get("className") as string,
      subjects: formData.get("subjects") as string,
      budget: formData.get("budget") as string,
      timing: formData.get("timing") as string,
      bureauId: user.uid,
      status: "New",
      source: "manual",
      notes: "",
      createdAt: "",
    };

    // Zod validation
    const result = parentFormSchema.safeParse(rawData);
    if (!result.success) {
      setFormError(result.error.issues[0].message);
      setIsSubmitting(false);
      return;
    }

    try {
      await addParent(user.uid, rawData);
      setShowAddForm(false);
      e.currentTarget.reset();
    } catch (err) {
      setFormError("Failed to add parent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteParent = async (parentId: string) => {
    if (confirm("Are you sure you want to delete this parent?")) {
      try {
        await deleteParent(user.uid, parentId);
      } catch (err) {
        alert("Error deleting parent");
      }
    }
  };

  const handleStatusChange = async (parentId: string, newStatus: ParentStatus) => {
    try {
      await updateParentStatus(user.uid, parentId, newStatus);
    } catch (err) {
      alert("Error updating status");
    }
  };

  const toggleMobile = (id: string) => {
    setRevealedMobiles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formatMobile = (mobile: string, id: string) => {
    if (revealedMobiles[id]) return mobile;
    return `******${mobile.slice(-4)}`;
  };

  // Filtering parents
  const filteredParents = parents.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.location.toLowerCase().includes(term) ||
      p.className.toLowerCase().includes(term) ||
      p.subjects.toLowerCase().includes(term)
    );
  });

  return (
    <AppShell
      active="parents"
      eyebrow="Parent leads"
      title="Parents Directory"
      bureauName={bureauName}
      actions={
        <button
          className="primary-button"
          onClick={() => setShowAddForm(!showAddForm)}
          type="button"
        >
          <Icon name="plus" />
          {showAddForm ? "Close Form" : "Add Parent"}
        </button>
      }
    >
      <div className="content-grid two-column">
        {/* Left Side: Parents List */}
        <section className="panel" style={{ gridColumn: showAddForm ? "span 1" : "span 2" }}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">Active Leads ({filteredParents.length})</p>
              <h3>Parent Requirements</h3>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <div className="chat-input" style={{ width: "240px", margin: 0, padding: "2px 8px" }}>
                <input
                  type="text"
                  placeholder="Search parents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ border: "none", outline: "none", width: "100%", background: "transparent" }}
                />
              </div>
            </div>
          </div>

          {dataLoading ? (
            <div style={{ padding: "40px", textAlign: "center" }}><div className="spinner" /></div>
          ) : filteredParents.length === 0 ? (
            <div className="empty-state">
              <Icon name="parent" />
              <p>No parents found. Share your public registration form!</p>
            </div>
          ) : (
            <div className="data-list">
              {filteredParents.map((parent) => {
                const isUrgent = parent.status === "Urgent";
                return (
                  <article className={`detail-card ${isUrgent ? "urgent" : ""}`} key={parent.id}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                        <strong style={{ fontSize: "16px" }}>{parent.name}</strong>
                        <StatusTag status={parent.status} />
                        {parent.source === "public-form" && (
                          <span className="live-badge" style={{ background: "var(--primary-glow)", color: "var(--primary)" }}>Public</span>
                        )}
                      </div>
                      
                      <div className="meta-details" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginTop: "10px", fontSize: "13px" }}>
                        <div>📍 <strong>Location:</strong> {parent.location}</div>
                        <div>🎓 <strong>Class:</strong> {parent.className}</div>
                        <div>📚 <strong>Subjects:</strong> {parent.subjects}</div>
                        <div>⏰ <strong>Timing:</strong> {parent.timing}</div>
                        <div>💰 <strong>Budget:</strong> Rs. {parent.budget}/mo</div>
                        <div>
                          📞 <strong>Mobile:</strong>{" "}
                          <span 
                            onClick={() => toggleMobile(parent.id)} 
                            style={{ cursor: "pointer", textDecoration: "underline", color: "var(--primary)", fontWeight: 600 }}
                          >
                            {formatMobile(parent.mobile, parent.id)}
                          </span>
                        </div>
                      </div>

                      {parent.notes && (
                        <p style={{ marginTop: "12px", fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>
                          Note: {parent.notes}
                        </p>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <select
                          className="secondary-button small"
                          value={parent.status}
                          onChange={(e) => handleStatusChange(parent.id, e.target.value as ParentStatus)}
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                        >
                          <option value="New">New</option>
                          <option value="Urgent">Urgent</option>
                          <option value="Matching">Matching</option>
                          <option value="Demo Done">Demo Done</option>
                          <option value="Joined">Joined</option>
                          <option value="Lost">Lost</option>
                        </select>
                        <button
                          className="secondary-button small"
                          onClick={() => handleDeleteParent(parent.id)}
                          style={{ color: "var(--danger)", borderColor: "var(--danger-soft)" }}
                          title="Delete Lead"
                        >
                          Delete
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                        <a href={`tel:${parent.mobile}`} className="icon-button" title="Call Parent">
                          <Icon name="phone" />
                        </a>
                        <a
                          href={`https://wa.me/91${parent.mobile}?text=Namaste%20${encodeURIComponent(parent.name)},%20this%20is%20${encodeURIComponent(bureauName)}.%20We%20received%20your%20requirement%20for%20${encodeURIComponent(parent.className)}.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-button"
                          style={{ background: "#25D366", borderColor: "#25D366", color: "white" }}
                          title="WhatsApp Parent"
                        >
                          <Icon name="whatsapp" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Side: Add Parent Form */}
        {showAddForm && (
          <aside className="panel" style={{ animation: "slideIn var(--duration) var(--ease)" }}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">New Lead Entry</p>
                <h3>Add Parent</h3>
              </div>
            </div>
            
            <form onSubmit={handleAddParent} style={{ display: "grid", gap: "12px" }}>
              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>PARENT NAME</span>
                <input name="name" placeholder="Enter parent name" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>MOBILE NUMBER</span>
                <input name="mobile" placeholder="10-digit mobile number" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>LOCATION</span>
                <input name="location" placeholder="e.g. Sector 15, Rohini" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>CLASS</span>
                  <input name="className" placeholder="e.g. Class 10" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>BUDGET (RS/MO)</span>
                  <input name="budget" placeholder="e.g. 5000" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
              </div>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>SUBJECTS REQUIRED</span>
                <input name="subjects" placeholder="e.g. Maths, Science" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>TIMING PREFERENCE</span>
                <input name="timing" placeholder="e.g. 5-7 PM" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              {formError && <p className="form-message error" style={{ margin: 0, padding: "8px", fontSize: "12px" }}>{formError}</p>}

              <button className="primary-button" type="submit" disabled={isSubmitting} style={{ marginTop: "10px" }}>
                {isSubmitting ? "Adding..." : "Save Lead"}
              </button>
            </form>

            <div style={{ marginTop: "24px", paddingTop: "24px", borderTop: "1px solid var(--line)" }}>
              <p className="eyebrow" style={{ marginBottom: "10px" }}>Public Enrollment Links</p>
              <ShareLinks bureauId={user.uid} type="parent" />
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  );
}
