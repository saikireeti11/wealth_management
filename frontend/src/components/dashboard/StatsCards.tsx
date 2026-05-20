"use client";

import { PortfolioResponse } from "@/types/api";

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export function StatsCards({
  portfolio,
}: {
  portfolio: PortfolioResponse | null;
}) {
  const s = portfolio?.summary;
  const eq = portfolio?.assets.equity.data.totalValue ?? 0;
  const mf = portfolio?.assets.mutualFunds.data.totalValue ?? 0;

  return (
    <section className="grid stats">
      <div className="card metric">
        <span>Total wealth</span>
        <strong>{money(s?.totalWealth ?? 0)}</strong>
      </div>
      <div className="card metric">
        <span>Equity value</span>
        <strong>{money(eq)}</strong>
      </div>
      <div className="card metric">
        <span>MF value</span>
        <strong>{money(mf)}</strong>
      </div>
      <div className="card metric">
        <span>Rental income</span>
        <strong>{money(s?.rentalIncome ?? 0)}</strong>
      </div>
    </section>
  );
}
