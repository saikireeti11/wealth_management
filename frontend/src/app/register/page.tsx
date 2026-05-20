"use client";

import Link from "next/link";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Role, ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("New Operator");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("Password@123");
  const [role, setRole] = useState<Role>(ROLES.RELATIONSHIP_MANAGER);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !email || !password) {
      setError("Full name, email and password are required.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await register({ fullName, email, password, roles: [role] });
    } catch {
      setError("Registration failed. The email may already exist.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="authPage">
      <section className="authPanel">
        <div className="authCard">
          <div className="brandMark">UW</div>
          <h1>Create secure access</h1>
          <p>
            Register a dashboard user and assign a role for role-based actions.
          </p>
          <form className="form" onSubmit={submit}>
            {error && <div className="errorBox">{error}</div>}
            <div className="field">
              <label>Full name</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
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
            <div className="field">
              <label>Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                {Object.values(ROLES).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn" disabled={loading}>
              <UserPlus size={18} />
              {loading ? "Creating..." : "Create account"}
            </button>
            <p className="hint">
              Already registered? <Link href="/login">Sign in</Link>
            </p>
          </form>
        </div>
      </section>
      <section className="authVisual">
        <h2>Operations, compliance and advisory views in one place.</h2>
        <p>
          Roles shape which actions appear, while every protected request
          carries a trace ID.
        </p>
      </section>
    </main>
  );
}
