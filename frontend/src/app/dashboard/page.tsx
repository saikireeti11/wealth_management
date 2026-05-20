"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";
import { PrivateRoute } from "@/components/auth/PrivateRoute";
import { AuditPanel } from "@/components/dashboard/AuditPanel";
import { InvestorsPanel, OperationsPanel, RolesPanel, SystemPanel, UsersPanel } from "@/components/dashboard/ManagementPanels";
import { MappingPanel } from "@/components/dashboard/MappingPanel";
import { Overview } from "@/components/dashboard/Overview";
import { PropertiesPanel } from "@/components/dashboard/PropertiesPanel";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { canViewAudit, hasRole, isAdmin, isInvestor, isOperations, isSuperAdmin, ROLES } from "@/constants/roles";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { apiClient } from "@/lib/apiClient";
import { AuditLog, InactiveInvestorRow, PortfolioResponse, PropertyItem, SipFailureRow } from "@/types/api";

export default function DashboardPage() {
  const { roles, logout } = useAuth();
  const [active, setActive] = useState("overview");
  const [investorId, setInvestorId] = useState("UINV001");
  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [sipFailures, setSipFailures] = useState<SipFailureRow[]>([]);
  const [inactiveInvestors, setInactiveInvestors] = useState<InactiveInvestorRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const canLoadAllProperties = isAdmin(roles) || hasRole(roles, [ROLES.RELATIONSHIP_MANAGER]);
      const canLoadOperations = isOperations(roles);

      const [portfolioData, propertyData, sips, inactive] = await Promise.all([
        api.portfolio(investorId),
        canLoadAllProperties
          ? api.properties()
          : apiClient.get(`/properties/investor/${investorId}`).then((res) => ({ data: res.data.data })),
        canLoadOperations ? api.sipFailures() : Promise.resolve([]),
        canLoadOperations ? api.inactiveInvestors() : Promise.resolve([]),
      ]);
      setPortfolio(portfolioData);
      setProperties(propertyData.data);
      setSipFailures(sips);
      setInactiveInvestors(inactive);
      if (canViewAudit(roles)) {
        const logs = await api.auditLogs();
        setAuditLogs(logs.data);
      }
    } catch (e) {
      setError("Unable to load dashboard data. Check backend and token.");
    } finally {
      setLoading(false);
    }
  }, [investorId, roles]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (active === "users" && !isAdmin(roles)) setActive("overview");
    if (active === "roles" && !isSuperAdmin(roles)) setActive("overview");
    if (active === "operations" && !isOperations(roles)) setActive("overview");
    if (active === "audit" && !canViewAudit(roles)) setActive("overview");
    if ((active === "myPortfolio" || active === "myProperties") && !isInvestor(roles)) setActive("overview");
  }, [active, roles]);

  const tabs: Record<string, ReactNode> = {
    overview: <Overview portfolio={portfolio} properties={properties} />,
    users: <UsersPanel />,
    roles: <RolesPanel />,
    investors: <InvestorsPanel />,
    properties: <PropertiesPanel properties={properties} roles={roles} onReload={load} />,
    myPortfolio: <Overview portfolio={portfolio} properties={properties} />,
    myProperties: <PropertiesPanel properties={properties} roles={roles} onReload={load} />,
    mapping: <MappingPanel roles={roles} />,
    operations: <OperationsPanel />,
    insights: <OperationsPanel />,
    audit: <AuditPanel logs={auditLogs} />,
    system: <SystemPanel />
  };

  return (
    <PrivateRoute>
      <main className="appShell">
        <Sidebar active={active} onChange={setActive} roles={roles} onLogout={logout} />
        <section className="mainArea">
          <Topbar investorId={investorId} setInvestorId={setInvestorId} onRefresh={load} loading={loading} />
          {error && <div className="errorBox">{error}</div>}
          {tabs[active] ?? tabs.overview}
        </section>
      </main>
    </PrivateRoute>
  );
}
