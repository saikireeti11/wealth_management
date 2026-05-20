"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { canMutateAssets, Role } from "@/constants/roles";
import { api } from "@/lib/api";

export function MappingPanel({ roles }: { roles: Role[] }) {
  const [payload, setPayload] = useState({
    unifiedInvestorId: "UINV001",
    equityInvestorId: "INV1001",
    mfCustomerId: "CUST-1001",
  });
  const [message, setMessage] = useState("");
  const allowed = canMutateAssets(roles);

  const submit = async () => {
    const res = await api.mapInvestor(payload);
    setMessage(res.message);
  };
  return (
    <section className="card">
      <h2>Investor identity mapping</h2>
      <p className="hint">
        Map unified investor IDs to downstream equity and mutual fund systems.
      </p>
      <div className="inlineForm">
        <div className="field">
          <label>Unified ID</label>
          <input
            value={payload.unifiedInvestorId}
            onChange={(e) =>
              setPayload({ ...payload, unifiedInvestorId: e.target.value })
            }
          />
        </div>
        <div className="field">
          <label>Equity ID</label>
          <input
            value={payload.equityInvestorId}
            onChange={(e) =>
              setPayload({ ...payload, equityInvestorId: e.target.value })
            }
          />
        </div>
        <div className="field">
          <label>MF customer ID</label>
          <input
            value={payload.mfCustomerId}
            onChange={(e) =>
              setPayload({ ...payload, mfCustomerId: e.target.value })
            }
          />
        </div>
      </div>
      <div className="modalLite">
        <button className="btn" onClick={submit} disabled={!allowed}>
          <Link2 size={16} />
          Save mapping
        </button>
        {!allowed && (
          <p className="hint">
            Your role can view analytics but cannot change identity mapping.
          </p>
        )}
        {message && <p className="status">{message}</p>}
      </div>
    </section>
  );
}
