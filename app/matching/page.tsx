"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAuth,
  useParents,
  useTeachers,
  useBureauProfile,
  addLedgerEntry,
  updateParentStatus,
} from "../../lib/firebase";
import AppShell, { Icon } from "../../components/AppShell";
import StatusTag from "../../components/StatusTag";
import type { Parent, Teacher, LedgerEntry } from "../../lib/types";

export default function MatchingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const bureau = useBureauProfile(user?.uid);
  const { parents, loading: parentsLoading } = useParents(user?.uid);
  const { teachers, loading: teachersLoading } = useTeachers(user?.uid);

  // Modal / match states
  const [matchingResults, setMatchingResults] = useState<any[]>([]);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  // Compute matches when parents/teachers load
  useEffect(() => {
    if (!parents || !teachers) return;

    // Filter parents that need matching
    const targetParents = parents.filter(
      (p) => p.status === "New" || p.status === "Urgent" || p.status === "Matching"
    );

    const matchesList = targetParents.map((parent) => {
      // Calculate scores for all teachers
      const options = teachers
        .filter((t) => t.status === "Ready")
        .map((teacher) => {
          // 1. Subject score (40%)
          const parentSubs = parent.subjects
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);
          const teacherSubs = teacher.subjects
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);

          const matchedSubs = parentSubs.filter((ps) =>
            teacherSubs.some((ts) => ts.includes(ps) || ps.includes(ts))
          );
          const subjectScore =
            parentSubs.length > 0 ? (matchedSubs.length / parentSubs.length) * 100 : 0;

          // 2. Location score (30%)
          const pLoc = parent.location.toLowerCase().trim();
          const tLoc = teacher.location.toLowerCase().trim();
          let locationScore = 0;
          if (pLoc === tLoc) {
            locationScore = 100;
          } else if (tLoc.includes(pLoc) || pLoc.includes(tLoc)) {
            locationScore = 75;
          } else {
            // Check word overlap
            const pWords = pLoc.split(/\s+/);
            const tWords = tLoc.split(/\s+/);
            const commonWords = pWords.filter((w) => tWords.includes(w) && w.length > 2);
            if (commonWords.length > 0) locationScore = 40;
          }

          // 3. Budget fit score (30%)
          const parentBudget = parseFloat(parent.budget.replace(/[^0-9.]/g, "")) || 0;
          const teacherFee = parseFloat(teacher.fees.replace(/[^0-9.]/g, "")) || 0;
          let budgetScore = 0;
          if (parentBudget > 0 && teacherFee > 0) {
            if (teacherFee <= parentBudget) {
              budgetScore = 100;
            } else {
              budgetScore = Math.max(0, 100 - ((teacherFee - parentBudget) / parentBudget) * 100);
            }
          }

          // Combined score
          const score = Math.round(subjectScore * 0.4 + locationScore * 0.3 + budgetScore * 0.3);

          // Build explanation
          const reasons = [];
          if (matchedSubs.length > 0) reasons.push(`${matchedSubs.join(", ")} matched`);
          if (locationScore >= 75) reasons.push("Close location");
          if (teacherFee <= parentBudget) reasons.push("In budget");

          return {
            teacher,
            score,
            reason: reasons.join(" • ") || "General match",
          };
        })
        .filter((option) => option.score > 20) // Only matches above 20%
        .sort((a, b) => b.score - a.score)
        .slice(0, 3); // Top 3 teachers

      return {
        parent,
        options,
      };
    });

    setMatchingResults(matchesList);
  }, [parents, teachers]);

  if (authLoading || !user) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  const bureauName = bureau?.name ?? "My Bureau";

  // Action: Approve Match (create Khatabook entry, mark parent as Joined)
  const handleApproveMatch = async (parent: Parent, teacher: Teacher) => {
    setApprovingId(`${parent.id}-${teacher.id}`);
    
    // Prompt parent budget & teacher fee to customize commission
    const pAmt = parseFloat(parent.budget.replace(/[^0-9.]/g, "")) || 0;
    const tAmt = parseFloat(teacher.fees.replace(/[^0-9.]/g, "")) || 0;
    
    const parentAmtStr = prompt(`Enter parent payment amount:`, pAmt.toString());
    if (parentAmtStr === null) {
      setApprovingId(null);
      return;
    }
    const finalParentAmt = parseFloat(parentAmtStr) || 0;

    const teacherAmtStr = prompt(`Enter teacher salary amount:`, tAmt.toString());
    if (teacherAmtStr === null) {
      setApprovingId(null);
      return;
    }
    const finalTeacherAmt = parseFloat(teacherAmtStr) || 0;

    const commStr = prompt(`Enter bureau share/commission:`, (finalParentAmt - finalTeacherAmt).toString());
    if (commStr === null) {
      setApprovingId(null);
      return;
    }
    const bureauShare = parseFloat(commStr) || 0;

    const dueDate = prompt(`Enter due date (YYYY-MM-DD):`, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    if (dueDate === null) {
      setApprovingId(null);
      return;
    }

    try {
      const ledgerData: Omit<LedgerEntry, "id"> = {
        bureauId: user.uid,
        parentId: parent.id,
        parentName: parent.name,
        teacherId: teacher.id,
        teacherName: teacher.name,
        parentAmount: finalParentAmt,
        teacherAmount: finalTeacherAmt,
        bureauShare,
        paid: 0,
        balance: finalParentAmt,
        dueDate,
        status: "Pending",
        createdAt: "",
      };

      // Create Ledger Entry
      await addLedgerEntry(user.uid, ledgerData);
      
      // Update Parent status to Joined
      await updateParentStatus(user.uid, parent.id, "Joined");

      alert(`Successfully matched ${parent.name} with ${teacher.name}! Khatabook entry created.`);
    } catch (err) {
      alert("Error approving match. Please try again.");
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <AppShell
      active="matching"
      eyebrow="AI engine"
      title="AI Matching Board"
      bureauName={bureauName}
    >
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Smart Matching Algorithm</p>
            <h3>Recommendation Engine</h3>
          </div>
          <span className="live-badge" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>AI Live</span>
        </div>

        {parentsLoading || teachersLoading ? (
          <div style={{ padding: "40px", textAlign: "center" }}><div className="spinner" /></div>
        ) : matchingResults.length === 0 ? (
          <div className="empty-state">
            <Icon name="spark" />
            <p>All active parents have been matched or no parent requirements found.</p>
          </div>
        ) : (
          <div className="matching-board">
            {matchingResults.map(({ parent, options }) => (
              <article className="match-group" key={parent.id} style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "24px", padding: "20px", borderBottom: "1px solid var(--line)", background: parent.status === "Urgent" ? "var(--danger-soft)" : "transparent" }}>
                
                {/* Left: Parent Info */}
                <div className="match-parent" style={{ display: "flex", gap: "12px" }}>
                  <span className="avatar" style={{ background: "var(--primary)", color: "white", width: "40px", height: "40px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>P</span>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <strong style={{ fontSize: "16px" }}>{parent.name}</strong>
                      <StatusTag status={parent.status} />
                    </div>
                    <p style={{ margin: "4px 0", fontSize: "13px", color: "var(--muted)" }}>
                      📚 <strong>Needs:</strong> {parent.subjects} for {parent.className}
                    </p>
                    <p style={{ margin: "4px 0", fontSize: "13px", color: "var(--muted)" }}>
                      📍 <strong>Location:</strong> {parent.location}
                    </p>
                    <p style={{ margin: "4px 0", fontSize: "13px", color: "var(--muted)" }}>
                      💰 <strong>Budget:</strong> Rs. {parent.budget}/mo
                    </p>
                  </div>
                </div>

                {/* Right: Matched Teacher Options */}
                <div className="teacher-options" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <p className="eyebrow" style={{ margin: 0 }}>Recommended Teachers</p>
                  {options.length === 0 ? (
                    <div style={{ fontSize: "13px", color: "var(--muted)", fontStyle: "italic" }}>
                      No ready teachers found matching locations or subjects.
                    </div>
                  ) : (
                    options.map(({ teacher, score, reason }: any) => {
                      const isApproving = approvingId === `${parent.id}-${teacher.id}`;
                      return (
                        <div 
                          key={teacher.id} 
                          style={{ 
                            background: "var(--soft)", 
                            padding: "12px", 
                            borderRadius: "var(--radius-sm)", 
                            display: "flex", 
                            justifyContent: "space-between", 
                            alignItems: "center",
                            borderLeft: "4px solid var(--primary)",
                            transition: "transform var(--duration) var(--ease)"
                          }}
                        >
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <strong>{teacher.name}</strong>
                              <span style={{ fontSize: "11px", background: "var(--primary-soft)", color: "var(--primary)", padding: "2px 6px", borderRadius: "10px", fontWeight: 700 }}>
                                {score}% Match
                              </span>
                            </div>
                            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--muted)" }}>
                              {teacher.qualification} • {teacher.experience} Exp • Rs. {teacher.fees}/mo
                            </p>
                            <p style={{ margin: "2px 0 0", fontSize: "11px", color: "var(--muted)", fontStyle: "italic" }}>
                              💡 {reason}
                            </p>
                          </div>
                          
                          <button
                            className="primary-button small"
                            onClick={() => handleApproveMatch(parent, teacher)}
                            disabled={isApproving}
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                          >
                            {isApproving ? "Matching..." : "Match"}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

              </article>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
