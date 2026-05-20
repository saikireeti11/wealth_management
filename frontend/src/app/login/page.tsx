"use client";

import Link from "next/link";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@uwip.local");
  const [password, setPassword] = useState("Password@123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await login({ email, password });
    } catch {
      setError("Login failed. Check credentials and backend status.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="authPage">
      <section className="authPanel">
        <div className="authCard">
          <div className="brandMark">UW</div>
          <h1>Sign in to wealth intelligence</h1>
          <p>
            Access unified portfolio, property, SIP, and audit insights from one
            secure dashboard.
          </p>
          <form className="form" onSubmit={submit}>
            {error && <div className="errorBox">{error}</div>}
            <div className="field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button className="btn" disabled={loading}>
              <LogIn size={18} />
              {loading ? "Signing in..." : "Sign in"}
            </button>
            <p className="hint">
              Need a user? <Link href="/register">Create account</Link>
            </p>
          </form>
        </div>
      </section>
      <section className="authVisual">
        <h2>Unified wealth decisions, without scattered systems.</h2>
        <p>
          Portfolio composition, real estate cash flow, SIP risk and audit
          visibility are stitched into a single operational workspace.
        </p>
      </section>
    </main>
  );
}
