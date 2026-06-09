"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signUp, saveBureauProfile, useAuth } from "../../lib/firebase";
import { loginSchema, bureauSignupSchema } from "../../lib/validation";
import { useEffect } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    setErrorMsg("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries()) as Record<string, string>;

    try {
      if (mode === "signup") {
        // Validate signup form
        const parsed = bureauSignupSchema.safeParse(data);
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0].message);
          setStatus("error");
          return;
        }

        // Create Firebase Auth account
        const cred = await signUp(parsed.data.email, parsed.data.password);

        // Save bureau profile
        await saveBureauProfile(cred.user.uid, {
          name: parsed.data.bureauName,
          ownerName: parsed.data.ownerName,
          city: parsed.data.city,
          createdAt: new Date().toISOString(),
        });
      } else {
        // Validate login form
        const parsed = loginSchema.safeParse(data);
        if (!parsed.success) {
          setErrorMsg(parsed.error.issues[0].message);
          setStatus("error");
          return;
        }

        await signIn(parsed.data.email, parsed.data.password);
      }

      router.replace("/");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      // Friendly error messages
      if (msg.includes("auth/email-already-in-use")) {
        setErrorMsg("Yeh email pehle se registered hai. Login karo.");
      } else if (msg.includes("auth/invalid-credential") || msg.includes("auth/wrong-password")) {
        setErrorMsg("Galat email ya password. Dobara try karo.");
      } else if (msg.includes("auth/user-not-found")) {
        setErrorMsg("Yeh email registered nahi hai. Sign up karo.");
      } else if (msg.includes("Firebase not configured")) {
        setErrorMsg("Firebase setup nahi hai. .env.local file check karo.");
      } else {
        setErrorMsg(msg);
      }
      setStatus("error");
    }
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="brand-mark" style={{ display: "grid", placeItems: "center" }}>
          TB
        </div>
        <h1>{mode === "login" ? "Welcome Back" : "Create Your Bureau"}</h1>
        <p className="subtitle">
          {mode === "login"
            ? "Login karke apna dashboard access karo"
            : "Free mein apna teaching bureau register karo"}
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label>
                Bureau Name
                <input name="bureauName" placeholder="e.g. Rohini Tutors" required />
              </label>
              <label>
                Owner Name
                <input name="ownerName" placeholder="Your full name" required />
              </label>
              <label>
                City
                <input name="city" placeholder="e.g. Delhi" required />
              </label>
            </>
          )}

          <label>
            Email
            <input name="email" type="email" placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <input name="password" type="password" placeholder="Min 6 characters" required />
          </label>

          {status === "error" && <p className="form-message error">{errorMsg}</p>}

          <button className="primary-button" type="submit" disabled={status === "saving"}>
            {status === "saving"
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Bureau — Free"}
          </button>
        </form>

        <div className="login-toggle">
          {mode === "login" ? (
            <>
              Naya bureau hai?{" "}
              <button type="button" onClick={() => { setMode("signup"); setStatus("idle"); setErrorMsg(""); }}>
                Free Sign Up
              </button>
            </>
          ) : (
            <>
              Pehle se account hai?{" "}
              <button type="button" onClick={() => { setMode("login"); setStatus("idle"); setErrorMsg(""); }}>
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
