"use client";

import { AuditLog } from "@/types/api";

export function AuditPanel({ logs }: { logs: AuditLog[] }) {
  return (
    <section className="card">
      <h2>Audit logs</h2>
      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              <th>Action</th>
              <th>Entity</th>
              <th>Entity ID</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{log.action}</td>
                <td>{log.entity_type}</td>
                <td>{log.entity_id}</td>
                <td>{String(log.created_at).slice(0, 19).replace("T", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
