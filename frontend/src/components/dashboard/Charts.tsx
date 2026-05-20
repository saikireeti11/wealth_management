"use client";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PortfolioResponse, PropertyItem } from "@/types/api";
const COLORS = ["#165dff", "#12a594", "#172033"];
export const AllocationPie = ({
  portfolio,
}: {
  portfolio: PortfolioResponse | null;
}) => {
  const allocation = portfolio?.summary.assetAllocation;
  const data = allocation
    ? Object.entries(allocation).map(([name, value]) => ({ name, value }))
    : [];
  return (
    <div className="card">
      <h2>Asset allocation</h2>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            outerRadius={92}
            label
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => String(v) + "%"} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
export const PropertyBar = ({ properties }: { properties: PropertyItem[] }) => {
  const data = properties.map((p) => ({
    name: p.property_name,
    value: Number(p.current_market_value),
  }));
  return (
    <div className="card">
      <h2>Property value split</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis
            tickFormatter={(v) => String(Math.round(Number(v) / 100000)) + "L"}
          />
          <Tooltip />
          <Bar dataKey="value" fill="#12a594" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
