"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAuth,
  useLedger,
  useParents,
  useTeachers,
  useBureauProfile,
  addLedgerEntry,
  markLedgerPaid,
} from "../../lib/firebase";
import AppShell, { Icon } from "../../components/AppShell";
import type { LedgerEntry, PaymentStatus } from "../../lib/types";

export default function KhatabookPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const bureau = useBureauProfile(user?.uid);
  const { ledger, loading: ledgerLoading } = useLedger(user?.uid);
  const { parents } = useParents(user?.uid);
  const { teachers } = useTeachers(user?.uid);

  // States
  const [showAddForm, setShowAddForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterPending, setFilterPending] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return <div className="loading-screen"><div className="spinner" /></div>;
  }

  const bureauName = bureau?.name ?? "My Bureau";

  // Calculations
  let totalParentAmount = 0;
  let totalTeacherAmount = 0;
  let totalCommission = 0;
  let pendingBalance = 0;

  ledger.forEach((entry) => {
    totalParentAmount += entry.parentAmount || 0;
    totalTeacherAmount += entry.teacherAmount || 0;
    totalCommission += entry.bureauShare || 0;
    pendingBalance += entry.balance || 0;
  });

  const handleAddPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const parentId = formData.get("parentId") as string;
    const teacherId = formData.get("teacherId") as string;

    const parentName = parents.find(p => p.id === parentId)?.name || "Custom Parent";
    const teacherName = teachers.find(t => t.id === teacherId)?.name || "Custom Teacher";

    const parentAmount = parseFloat(formData.get("parentAmount") as string) || 0;
    const teacherAmount = parseFloat(formData.get("teacherAmount") as string) || 0;
    const bureauShare = parseFloat(formData.get("bureauShare") as string) || 0;
    const dueDate = formData.get("dueDate") as string;

    if (!parentName || !teacherName) {
      setFormError("Please select a parent and a teacher.");
      setIsSubmitting(false);
      return;
    }

    try {
      const entryData: Omit<LedgerEntry, "id"> = {
        bureauId: user.uid,
        parentId,
        parentName,
        teacherId,
        teacherName,
        parentAmount,
        teacherAmount,
        bureauShare,
        paid: 0,
        balance: parentAmount,
        dueDate,
        status: "Pending",
        createdAt: "",
      };

      await addLedgerEntry(user.uid, entryData);
      setShowAddForm(false);
      e.currentTarget.reset();
    } catch (err) {
      setFormError("Failed to add ledger entry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkPaid = async (entry: LedgerEntry) => {
    const defaultAmount = entry.balance.toString();
    const paidAmtStr = prompt(`Enter paid amount for ${entry.parentName} tuition (Pending: Rs. ${entry.balance}):`, defaultAmount);
    if (paidAmtStr === null) return;
    const inputPaidAmt = parseFloat(paidAmtStr) || 0;
    
    // total paid amount is previous paid + new input paid
    const newPaidAmount = entry.paid + inputPaidAmt;

    if (newPaidAmount > entry.parentAmount) {
      alert("Error: Total paid amount cannot exceed total Parent Amount.");
      return;
    }

    try {
      await markLedgerPaid(user.uid, entry.id, newPaidAmount);
      alert("Payment updated successfully.");
    } catch (err) {
      alert("Error updating payment.");
    }
  };

  const filteredLedger = filterPending ? ledger.filter(e => e.status !== "Clear") : ledger;

  return (
    <AppShell
      active="khatabook"
      eyebrow="Payment book"
      title="Khatabook Ledger"
      bureauName={bureauName}
      actions={
        <button
          className="primary-button"
          onClick={() => setShowAddForm(!showAddForm)}
          type="button"
        >
          <Icon name="plus" />
          {showAddForm ? "Close Form" : "Add Payment"}
        </button>
      }
    >
      <div className="content-grid two-column">
        {/* Left: Ledger Records */}
        <section className="panel" style={{ gridColumn: showAddForm ? "span 1" : "span 2" }}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">Financial Accounts</p>
              <h3>Payment Ledger</h3>
            </div>
            <button
              className="secondary-button small"
              onClick={() => setFilterPending(!filterPending)}
              type="button"
            >
              {filterPending ? "Show All Entries" : "Pending First"}
            </button>
          </div>

          <div className="ledger-summary" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "24px" }}>
            <div style={{ background: "var(--soft)", padding: "16px", borderRadius: "var(--radius)" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>Total Parent Amount</span>
              <strong style={{ display: "block", fontSize: "20px", marginTop: "6px" }}>Rs. {totalParentAmount.toLocaleString()}</strong>
            </div>
            <div style={{ background: "var(--soft)", padding: "16px", borderRadius: "var(--radius)" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>Teacher Amount</span>
              <strong style={{ display: "block", fontSize: "20px", marginTop: "6px" }}>Rs. {totalTeacherAmount.toLocaleString()}</strong>
            </div>
            <div style={{ background: "var(--soft)", padding: "16px", borderRadius: "var(--radius)" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>Bureau Share (Comm.)</span>
              <strong style={{ display: "block", fontSize: "20px", marginTop: "6px", color: "var(--primary)" }}>Rs. {totalCommission.toLocaleString()}</strong>
            </div>
            <div style={{ background: pendingBalance > 0 ? "var(--danger-soft)" : "var(--success-soft)", padding: "16px", borderRadius: "var(--radius)" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: pendingBalance > 0 ? "var(--danger)" : "var(--success)", textTransform: "uppercase" }}>Pending Balance</span>
              <strong style={{ display: "block", fontSize: "20px", marginTop: "6px", color: pendingBalance > 0 ? "var(--danger)" : "var(--success)" }}>Rs. {pendingBalance.toLocaleString()}</strong>
            </div>
          </div>

          {ledgerLoading ? (
            <div style={{ padding: "40px", textAlign: "center" }}><div className="spinner" /></div>
          ) : filteredLedger.length === 0 ? (
            <div className="empty-state">
              <Icon name="wallet" />
              <p>No payment entries found. Match parent requirements to create accounts.</p>
            </div>
          ) : (
            <div className="ledger-table" style={{ display: "flex", flexDirection: "column", gap: "1px", background: "var(--line)", borderRadius: "var(--radius)", overflow: "hidden" }}>
              <div className="ledger-row ledger-head" style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1fr 1fr 1fr 1fr 1fr 1.2fr", padding: "12px", background: "var(--soft)", fontWeight: 700, fontSize: "12px" }}>
                <span>Parent</span>
                <span>Teacher</span>
                <span>Parent Amt</span>
                <span>Teacher Amt</span>
                <span>Commission</span>
                <span>Paid</span>
                <span>Balance</span>
                <span>Actions</span>
              </div>
              
              {filteredLedger.map((row) => {
                const isPaid = row.balance <= 0;
                // find parent mobile for whatsapp link
                const parentMobile = parents.find(p => p.id === row.parentId)?.mobile || "";
                
                return (
                  <div className="ledger-row" key={row.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 1.2fr 1fr 1fr 1fr 1fr 1fr 1.2fr", padding: "12px", background: "var(--surface)", alignItems: "center", fontSize: "13px" }}>
                    <strong>{row.parentName}</strong>
                    <span>{row.teacherName}</span>
                    <span>Rs. {row.parentAmount}</span>
                    <span>Rs. {row.teacherAmount}</span>
                    <span style={{ color: "var(--primary)", fontWeight: 600 }}>Rs. {row.bureauShare}</span>
                    <span style={{ color: "var(--success)" }}>Rs. {row.paid}</span>
                    <strong className={isPaid ? "clear" : "due"} style={{ color: isPaid ? "var(--success)" : "var(--danger)" }}>Rs. {row.balance}</strong>
                    
                    <div style={{ display: "flex", gap: "6px" }}>
                      {!isPaid && (
                        <button
                          className="primary-button small"
                          onClick={() => handleMarkPaid(row)}
                          style={{ padding: "4px 8px", fontSize: "11px" }}
                        >
                          Receive
                        </button>
                      )}
                      
                      {row.balance > 0 && parentMobile && (
                        <a
                          href={`https://wa.me/91${parentMobile}?text=Namaste%20${encodeURIComponent(row.parentName)},%20tuition%20payment%20of%20Rs.%20${row.balance}%20is%20pending.%20Please%20pay%20by%20${row.dueDate}.%20Thank%20you,%20${encodeURIComponent(bureauName)}.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-button small"
                          style={{ background: "#25D366", borderColor: "#25D366", color: "white", padding: "4px 8px" }}
                          title="Send Pending Reminder"
                        >
                          <Icon name="whatsapp" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Manual entry form */}
        {showAddForm && (
          <aside className="panel" style={{ animation: "slideIn var(--duration) var(--ease)" }}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">New Account Entry</p>
                <h3>Add Payment Record</h3>
              </div>
            </div>

            <form onSubmit={handleAddPayment} style={{ display: "grid", gap: "12px" }}>
              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>SELECT PARENT</span>
                <select name="parentId" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)", background: "var(--surface)" }}>
                  <option value="">-- Choose Parent --</option>
                  {parents.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.className})</option>
                  ))}
                </select>
              </label>

              <label className="input-group">
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>SELECT TEACHER</span>
                <select name="teacherId" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)", background: "var(--surface)" }}>
                  <option value="">-- Choose Teacher --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.qualification})</option>
                  ))}
                </select>
              </label>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>PARENT CHARGE (RS)</span>
                  <input name="parentAmount" placeholder="e.g. 5000" type="number" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>TEACHER SALARY (RS)</span>
                  <input name="teacherAmount" placeholder="e.g. 4000" type="number" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>BUREAU COMMISSION (RS)</span>
                  <input name="bureauShare" placeholder="e.g. 1000" type="number" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
                <label className="input-group">
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>PAYMENT DUE DATE</span>
                  <input name="dueDate" type="date" required style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--line)" }} />
                </label>
              </div>

              {formError && <p className="form-message error" style={{ margin: 0, padding: "8px", fontSize: "12px" }}>{formError}</p>}

              <button className="primary-button" type="submit" disabled={isSubmitting} style={{ marginTop: "10px" }}>
                {isSubmitting ? "Adding..." : "Save Record"}
              </button>
            </form>
          </aside>
        )}
      </div>
    </AppShell>
  );
}
