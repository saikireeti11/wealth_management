"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

type ApiEnvelope<T> = {
  data: T;
  message: string;
  success: boolean;
};

type Paginated<T> = {
  data: T[];
  pagination: { total: number };
};

function JsonPreview({ value }: { value: unknown }) {
  return <pre className="jsonPreview">{JSON.stringify(value, null, 2)}</pre>;
}

function RowTable({ rows }: { rows: Record<string, unknown>[] }) {
  const columns = Object.keys(rows[0] ?? {}).slice(0, 6);

  if (!rows.length) {
    return <p className="hint">No records found.</p>;
  }

  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => <td key={column}>{String(row[column] ?? "")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function getData<T>(path: string): Promise<T> {
  const response = await apiClient.get<ApiEnvelope<T>>(path);
  return response.data.data;
}

export function UsersPanel() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [message, setMessage] = useState("");

  const load = async () => {
    const result = await getData<Paginated<Record<string, unknown>>>("/users");
    setRows(result.data);
  };

  const create = async () => {
    const email = `demo.user.${Date.now()}@uwip.local`;
    await apiClient.post("/users", { name: "Demo User", email, password: "Password@123" });
    setMessage(`Created ${email}`);
    await load();
  };

  useEffect(() => void load(), []);

  return (
    <section className="card">
      <div className="sectionHeader">
        <h2>Users</h2>
        <button className="btn" onClick={create}><Plus size={16} />Create demo user</button>
      </div>
      {message && <p className="status">{message}</p>}
      <RowTable rows={rows} />
    </section>
  );
}

export function RolesPanel() {
  const [roles, setRoles] = useState<Record<string, unknown>[]>([]);
  const [permissions, setPermissions] = useState<unknown[]>([]);

  const load = async () => {
    setRoles(await getData<Record<string, unknown>[]>("/roles"));
    setPermissions(await getData<unknown[]>("/permissions"));
  };

  useEffect(() => void load(), []);

  return (
    <section className="grid two">
      <div className="card">
        <h2>Roles</h2>
        <RowTable rows={roles} />
      </div>
      <div className="card">
        <h2>Permissions</h2>
        <JsonPreview value={permissions} />
      </div>
    </section>
  );
}

export function InvestorsPanel() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [selected, setSelected] = useState("UINV001");
  const [details, setDetails] = useState<unknown>(null);

  const load = async () => {
    const result = await getData<Paginated<Record<string, unknown>>>("/investors");
    setRows(result.data);
  };

  const loadDetails = async () => {
    setDetails(await getData(`/investors/${selected}/portfolio`));
  };

  useEffect(() => void load(), []);

  return (
    <section className="grid">
      <div className="card">
        <div className="sectionHeader">
          <h2>Investors</h2>
          <button className="btn secondary" onClick={load}><RefreshCw size={16} />Refresh</button>
        </div>
        <RowTable rows={rows} />
      </div>
      <div className="card">
        <h2>Investor portfolio lookup</h2>
        <div className="toolbar">
          <input value={selected} onChange={(event) => setSelected(event.target.value)} />
          <button className="btn" onClick={loadDetails}>Load portfolio</button>
        </div>
        {details !== null && <JsonPreview value={details} />}
      </div>
    </section>
  );
}

export function OperationsPanel() {
  const [serviceHealth, setServiceHealth] = useState<unknown>(null);
  const [sipFailures, setSipFailures] = useState<Record<string, unknown>[]>([]);
  const [failedRequests, setFailedRequests] = useState<unknown[]>([]);

  const load = async () => {
    setServiceHealth(await getData("/operations/service-health"));
    setSipFailures(await getData<Record<string, unknown>[]>("/operations/sip-failures"));
    setFailedRequests(await getData<unknown[]>("/operations/failed-requests"));
  };

  useEffect(() => void load(), []);

  return (
    <section className="grid">
      <div className="card">
        <div className="sectionHeader">
          <h2>Service Health</h2>
          <button className="btn secondary" onClick={load}><RefreshCw size={16} />Refresh</button>
        </div>
        <JsonPreview value={serviceHealth} />
      </div>
      <div className="grid two">
        <div className="card">
          <h2>SIP Failures</h2>
          <RowTable rows={sipFailures} />
        </div>
        <div className="card">
          <h2>Failed Requests</h2>
          <JsonPreview value={failedRequests} />
        </div>
      </div>
    </section>
  );
}

export function SystemPanel() {
  const [stats, setStats] = useState<unknown>(null);
  const [metrics, setMetrics] = useState<unknown>(null);

  const load = async () => {
    setStats(await getData("/admin/stats"));
    setMetrics(await getData("/admin/system-metrics"));
  };

  useEffect(() => void load(), []);

  return (
    <section className="grid two">
      <div className="card">
        <h2>Admin Stats</h2>
        <JsonPreview value={stats} />
      </div>
      <div className="card">
        <h2>System Metrics</h2>
        <JsonPreview value={metrics} />
      </div>
    </section>
  );
}
