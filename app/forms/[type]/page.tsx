"use client";

import { FormEvent, useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { submitPublicForm } from "../../../lib/firebase";
import { parentFormSchema, teacherFormSchema } from "../../../lib/validation";

type FormType = "parent" | "teacher";

const parentFields = [
  { name: "name", label: "Parent Name", placeholder: "Parent full name" },
  { name: "mobile", label: "Mobile Number", placeholder: "10-digit mobile number" },
  { name: "location", label: "Location/Area", placeholder: "e.g. Rohini Sector 15, Delhi" },
  { name: "className", label: "Class/Grade", placeholder: "e.g. Class 10" },
  { name: "subjects", label: "Subjects Required", placeholder: "e.g. Maths, Physics" },
  { name: "budget", label: "Monthly Budget (Rs.)", placeholder: "e.g. 5000" },
  { name: "timing", label: "Preferred Timing", placeholder: "e.g. 5 PM - 7 PM" }
];

const teacherFields = [
  { name: "name", label: "Teacher Name", placeholder: "Teacher full name" },
  { name: "mobile", label: "Mobile Number", placeholder: "10-digit mobile number" },
  { name: "qualification", label: "Qualification", placeholder: "e.g. B.Tech, M.Sc, B.Ed" },
  { name: "subjects", label: "Subjects You Teach", placeholder: "e.g. Maths, Physics, Chemistry" },
  { name: "experience", label: "Experience", placeholder: "e.g. 3 years" },
  { name: "location", label: "Preferred Locations/Areas", placeholder: "e.g. Rohini, Pitampura" },
  { name: "fees", label: "Expected Fees (Rs./month)", placeholder: "e.g. 4500" }
];

export default function BureauFormPage() {
  const params = useParams<{ type: string }>();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const formType = params?.type as FormType;
  const bureauId = searchParams.get("bureau") || "";

  const fields = useMemo(() => {
    return formType === "teacher" ? teacherFields : parentFields;
  }, [formType]);

  if (!bureauId) {
    return (
      <main className="form-page">
        <section className="form-shell" style={{ padding: "24px", color: "var(--danger)" }}>
          <h3>Invalid Form Link</h3>
          <p>Bureau ID is missing. Please contact your administrator to get the correct registration link.</p>
        </section>
      </main>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setErrorMessage(null);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries()) as Record<string, string>;

    // Local Schema Validation based on type
    const schema = formType === "teacher" ? teacherFormSchema : parentFormSchema;
    const result = schema.safeParse(data);

    if (!result.success) {
      setStatus("error");
      setErrorMessage(result.error.issues[0].message);
      return;
    }

    try {
      await submitPublicForm(
        formType === "teacher" ? "teachers" : "parents",
        bureauId,
        data
      );
      event.currentTarget.reset();
      setStatus("saved");
    } catch (err) {
      setStatus("error");
      setErrorMessage("Save nahi hua. Connectivity, Firebase config ya server error check karein.");
    }
  }

  return (
    <main className="form-page">
      <section className="form-shell">
        <div className="form-intro">
          <span className="brand-mark">{bureauId.substring(0, 2).toUpperCase()}</span>
          <p className="eyebrow">Public Enrollment Portal</p>
          <h1>{formType === "teacher" ? "Teacher Registration" : "Parent Tuition Requirement"}</h1>
          <p>
            Details submit karte hi bureau owner ke system mein direct save ho jayegi. Aapki contact details private aur safe rahengi.
          </p>
        </div>

        <form className="public-form" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <label key={field.name} className="input-group" style={{ gridColumn: "span 2" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                {field.label}
              </span>
              <input 
                name={field.name} 
                placeholder={field.placeholder} 
                required 
                style={{ width: "100%", padding: "10px", borderRadius: "var(--radius-sm)", border: "1px solid var(--line)", marginTop: "4px" }}
              />
            </label>
          ))}

          <button 
            className="primary-button" 
            disabled={status === "saving"} 
            type="submit"
            style={{ gridColumn: "span 2", marginTop: "16px", minHeight: "46px" }}
          >
            {status === "saving" ? "Submitting..." : "Submit Form"}
          </button>

          {status === "saved" && (
            <p className="form-message success" style={{ gridColumn: "span 2", background: "var(--success-soft)", color: "var(--success)", padding: "10px", borderRadius: "4px", marginTop: "12px", textAlign: "center" }}>
              ✅ Sabhi details save ho gayi hain. Bureau owner aapse jaldi hi contact karenge!
            </p>
          )}
          {status === "error" && (
            <p className="form-message error" style={{ gridColumn: "span 2", background: "var(--danger-soft)", color: "var(--danger)", padding: "10px", borderRadius: "4px", marginTop: "12px", textAlign: "center" }}>
              ❌ {errorMessage || "Form submit nahi ho saka. Kripya check karein."}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
