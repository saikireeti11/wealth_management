"use client";

import { InactiveInvestorRow, SipFailureRow } from "@/types/api";

export function InsightsPanel({
  sipFailures,
  inactiveInvestors,
}: {
  sipFailures: SipFailureRow[];
  inactiveInvestors: InactiveInvestorRow[];
}) {
  return (
    <section className="grid two">
      <div className="card">
        <h2>SIP failure detection</h2>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Scheme</th>
                <th>Status</th>
                <th>Due date</th>
              </tr>
            </thead>
            <tbody>
              {sipFailures.map((row, index) => (
                <tr key={index}>
                  <td>{row.customer_ref}</td>
                  <td>{row.scheme_code}</td>
                  <td>{row.sip_status}</td>
                  <td>{row.next_due_date ? String(row.next_due_date).slice(0, 10) : "NA"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Inactive investors</h2>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Investor</th>
                <th>Name</th>
                <th>Last activity</th>
              </tr>
            </thead>
            <tbody>
              {inactiveInvestors.map((row, index) => (
                <tr key={index}>
                  <td>{row.unified_investor_id}</td>
                  <td>{row.full_name}</td>
                  <td>{row.last_activity_at ? String(row.last_activity_at).slice(0, 10) : "NA"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
