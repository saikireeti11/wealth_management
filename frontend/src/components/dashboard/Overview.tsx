"use client";

import { PortfolioResponse, PropertyItem } from "@/types/api";
import { AllocationPie, PropertyBar } from "./Charts";
import { StatsCards } from "./StatsCards";

export function Overview({
  portfolio,
  properties,
}: {
  portfolio: PortfolioResponse | null;
  properties: PropertyItem[];
}) {
  return (
    <div className="grid">
      <StatsCards portfolio={portfolio} />
      <section className="grid two">
        <AllocationPie portfolio={portfolio} />
        <PropertyBar properties={properties} />
      </section>
      <section className="card">
        <h2>Downstream service status</h2>
        <div className="grid two">
          <p>
            Equity: <span className="status">{portfolio?.assets.equity.ok ? "OK" : "Partial"}</span>
          </p>
          <p>
            Mutual Funds: <span className="status">{portfolio?.assets.mutualFunds.ok ? "OK" : "Partial"}</span>
          </p>
        </div>
      </section>
    </div>
  );
}
