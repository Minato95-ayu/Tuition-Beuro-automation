"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAuth,
  useTeachers,
  addTeacher,
  deleteTeacher,
  updateTeacherStatus,
  useBureauProfile,
} from "../../lib/firebase";
import AppShell, { Icon } from "../../components/AppShell";
import StatusTag from "../../components/StatusTag";
import ShareLinks from "../../components/ShareLinks";
import { teacherFormSchema } from "../../lib/validation";
import type { Teacher, TeacherStatus } from "../../lib/types";

export default function TeachersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const bureau = useBureauProfile(user?.uid);
  const { teachers, loading: dataLoading } = useTeachers(user?.uid);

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
  const handleAddTeacher = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const rawData: Omit<Teacher, "id"> = {
      name: formData.get("name") as string,
      mobile: formData.get("mobile") as string,
      qualification: formData.get("qualification") as string,
      subjects: formData.get("subjects") as string,
      experience: formData.get("experience") as string,
      location: formData.get("location") as string,
      fees: formData.get("fees") as string,
      bureauId: user.uid,
      status: "Ready",
      source: "manual",
      notes: "",
      createdAt: "",
    };

    // Zod validation
    const result = teacherFormSchema.safeParse(rawData);
    if (!result.success) {
      setFormError(result.error.issues[0].message);
      setIsSubmitting(false);
      return;
    }

    try {
      await addTeacher(user.uid, rawData);
      setShowAddForm(false);
      e.currentTarget.reset();
    } catch (err) {
      setFormError("Failed to add teacher. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTeacher = async (teacherId: string) => {
    if (confirm("Are you sure you want to delete this teacher?")) {
      try {
        await deleteTeacher(user.uid, teacherId);
      } catch (err) {
        alert("Error deleting teacher");
      }
    }
  };

  const handleStatusChange = async (teacherId: string, newStatus: TeacherStatus) => {
    try {
      await updateTeacherStatus(user.uid, teacherId, newStatus);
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

  // Filtering teachers
  const filteredTeachers = teachers.filter((t) => {
    const term = searchTerm.toLowerCase();
    return (
      t.name.toLowerCase().includes(term) ||
      t.qualification.toLowerCase().includes(term) ||
      t.location.toLowerCase().includes(term) ||
      t.subjects.toLowerCase().includes(term)
    );
  });

  return (
    <AppShell
      active="teachers"
      eyebrow="Teacher database"
      title="Teachers Directory"
      bureauName={bureauName}
      actions={
        <button
          className="primary-button"
          onClick={() => setShowAddForm(!showAddForm)}
          type="button"
        >
          <Icon name="plus" />
          {showAddForm ? "Close Form" : "Add Teacher"}
        </button>
      }
    >
      <div className="content-grid two-column">
        {/* Left Side: Teachers List */}
        <section className="panel" style={{ gridColumn: showAddForm ? "span 1" : "span 2" }}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">Active Registry ({filteredTeachers.length})</p>
              <h3>Teacher Profiles</h3>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <div className="chat-input" style={{ width: "240px", margin: 0, padding: "2px 8px" }}>
                <input
                  type="text"
                  placeholder="Search teachers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ border: "none", outline: "none", width: "100%", background: "transparent" }}
                />
              </div>
            </div>
          </div>

          {dataLoading ? (
            <div style={{ padding: "40px", textAlign: "center" }}><div className="spinner" /></div>
          ) : filteredTeachers.length === 0 ? (
            <div className="empty-state">
              <Icon name="teacher" />
              <p>No teachers found. Share the public registration form to grow your bureau!</p>
            </div>
          ) : (
            <div className="data-list">
              {filteredTeachers.map((teacher) => {
                const isBlocked = teacher.status === "Blocked";
                return (
                  <article className={`detail-card ${isBlocked ? "blocked" : ""}`} key={teacher.id}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                        <strong style={{ fontSize: "16px" }}>{teacher.name}</strong>
                        <StatusTag status={teacher.status} />
                        {teacher.source === "public-form" && (
                          <span className="live-badge" style={{ background: "var(--primary-glow)", color: "var(--primary)" }}>Public</span>
                        )}
                      </div>

                      <div className="meta-details" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginTop: "10px", fontSize: "13px" }}>
                        <div>🎓 <strong>Qualification:</strong> {teacher.qualification}</div>
                        <div>📅 <strong>Experience:</strong> {teacher.experience}</div>
                        <div>📚 <strong>Subjects:</strong> {teacher.subjects}</div>
                        <div>📍 <strong>Locations:</strong> {teacher.location}</div>
                        <div>💰 <strong>Expected Fees:</strong> Rs. {teacher.fees}/mo</div>
                        <div>
                          📞 <strong>Mobile:</strong>{" "}
                          <span 
                            onClick={() => toggleMobile(teacher.id)} 
                            style={{ cursor: "pointer", textDecoration: "underline", color: "var(--primary)", fontWeight: 600 }}
                          >
                            {formatMobile(teacher.mobile, teacher.id)}
                          </span>
                        </div>
                      </div>

                      {teacher.notes && (
                        <p style={{ marginTop: "12px", fontSize: "12px", color: "var(--muted)", fontStyle: "italic" }}>
                          Note: {teacher.notes}
                        </p>
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <select
                          className="secondary-button small"
                          value={teacher.status}
                          onChange={(e) => handleStatusChange(teacher.id, e.target.value as TeacherStatus)}
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                        >
                          <option value="Ready">Ready</option>
                          <option value="Busy">Busy</option>
                          <option value="On Leave">On Leave</option>
                          <option value="Blocked">Blocked</option>
                        </select>
                        <button
                          className="secondary-button small"
                          onClick={() => handleDeleteTeacher(teacher.id)}
                          style={{ color: "var(--danger)", borderColor: "var(--danger-soft)" }}
                          title="Delete Profile"
                        >
                          Delete
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                        <a href={`tel:${teacher.mobile}`} className="icon-button" title="Call Teacher">
                          <Icon name="phone" />
                        </a>
                        <a
                          href={`https://wa.me/91${teacher.mobile}?text=Namaste%20${encodeURIComponent(teacher.name)},%20this%20is%20${encodeURIComponent(bureauName)}.%20Are%20you%20available%20for%20a%20new%20home%20tuition%20requirement?`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-button"
                          style={{ background: "#25D366", borderColor: "#25D366", color: "white" }}
                          title="WhatsApp Teacher"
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

        {/* Right Side: Add Teacher Form */}
        {showAddForm && (
          <aside className="panel" style={{ animation: "slideIn var(--duration) var(--ease)" }}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">New Teacher Entry</p>
                <h3>Add Teacher</h3>
              </div>
            </div>

            <form onSubmit={handleAddTeacher} style={{ display: "grid", gap: "12px" }}>
              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>TEACHER NAME</span>
                <input name="name" placeholder="Enter teacher name" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>MOBILE NUMBER</span>
                <input name="mobile" placeholder="10-digit mobile number" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>QUALIFICATION</span>
                  <input name="qualification" placeholder="e.g. B.Tech, M.Sc" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>EXPERIENCE</span>
                  <input name="experience" placeholder="e.g. 3 years" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
              </div>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>SUBJECTS SPECIALIZATION</span>
                <input name="subjects" placeholder="e.g. Mathematics, Physics, Chemistry" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>PREFERRED LOCATIONS</span>
                <input name="location" placeholder="e.g. Rohini, Pitampura, Dwarka" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>EXPECTED MONTHLY FEES (RS)</span>
                <input name="fees" placeholder="e.g. 4500" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
              </label>

              {formError && <p className="form-message error" style={{ margin: 0, padding: "8px", fontSize: "12px" }}>{formError}</p>}

              <button className="primary-button" type="submit" disabled={isSubmitting} style={{ marginTop: "10px" }}>
                {isSubmitting ? "Adding..." : "Save Teacher"}
              </button>
            </form>

            <div style={{ marginTop: "24px", paddingTop: "24px", borderTop: "1px solid var(--line)" }}>
              <p className="eyebrow" style={{ marginBottom: "10px" }}>Public Registration Links</p>
              <ShareLinks bureauId={user.uid} type="teacher" />
            </div>
          </aside>
        )}
      </div>
    </AppShell>
  );
}
