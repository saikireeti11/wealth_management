"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { canMutateAssets, Role } from "@/constants/roles";
import { api } from "@/lib/api";
import { PropertyItem } from "@/types/api";

const money = (value: string | number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value));

export function PropertiesPanel({
  properties,
  roles,
  onReload,
}: {
  properties: PropertyItem[];
  roles: Role[];
  onReload: () => Promise<void>;
}) {
  const mutable = canMutateAssets(roles);
  const [form, setForm] = useState({
    unifiedInvestorId: "UINV001",
    propertyName: "Lake View Office",
    propertyType: "Commercial",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    purchasePrice: 2500000,
    currentMarketValue: 3100000,
    purchaseDate: "2024-05-01",
    ownershipPercentage: 100,
    monthlyRentalIncome: 42000,
    status: "ACTIVE",
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [amount, setAmount] = useState(35000);
  const create = async () => {
    await api.createProperty(form);
    await onReload();
  };

  const remove = async (id: number) => {
    await api.deleteProperty(id);
    await onReload();
  };

  const addValuation = async () => {
    if (!selected) return;
    await api.addValuation(selected, {
      valuationAmount: amount,
      valuationDate: new Date().toISOString().slice(0, 10),
      valuationSource: "Dashboard",
      notes: "Manual dashboard update",
    });
    await onReload();
  };

  const addRental = async () => {
    if (!selected) return;
    await api.addRental(selected, {
      amount,
      receivedDate: new Date().toISOString().slice(0, 10),
      paymentStatus: "RECEIVED",
      tenantName: "Dashboard Tenant",
      notes: "Recorded from frontend",
    });
    await onReload();
  };
  return (
    <section className="grid">
      <div className="card">
        <div className="sectionHeader">
          <h2>Real estate properties</h2>
          {mutable && (
            <button className="btn secondary" onClick={create}>
              <Plus size={16} />
              Quick add
            </button>
          )}
        </div>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>City</th>
                <th>Value</th>
                <th>Rent</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p.id}>
                  <td>{p.property_name}</td>
                  <td>{p.city}</td>
                  <td>{money(p.current_market_value)}</td>
                  <td>{money(p.monthly_rental_income)}</td>
                  <td>
                    <span className="status">{p.status}</span>
                  </td>
                  <td>
                    <button
                      className="btn ghost"
                      onClick={() => setSelected(p.id)}
                    >
                      Select
                    </button>
                    {mutable && (
                      <button
                        className="btn ghost"
                        onClick={() => remove(p.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {mutable && (
        <div className="card">
          <h3>Property operations</h3>
          <div className="inlineForm">
            <div className="field">
              <label>Property name</label>
              <input
                value={form.propertyName}
                onChange={(e) =>
                  setForm({ ...form, propertyName: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Market value</label>
              <input
                type="number"
                value={form.currentMarketValue}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currentMarketValue: Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="field">
              <label>Monthly rent</label>
              <input
                type="number"
                value={form.monthlyRentalIncome}
                onChange={(e) =>
                  setForm({
                    ...form,
                    monthlyRentalIncome: Number(e.target.value),
                  })
                }
              />
            </div>
          </div>
          <div className="modalLite inlineForm">
            <div className="field">
              <label>Selected property ID</label>
              <input
                value={selected ?? ""}
                onChange={(e) => setSelected(Number(e.target.value))}
              />
            </div>
            <div className="field">
              <label>Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>
            <button className="btn" onClick={addValuation}>
              Add valuation
            </button>
            <button className="btn secondary" onClick={addRental}>
              Add rental
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
