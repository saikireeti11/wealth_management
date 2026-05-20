import { Role } from '@/constants/roles';

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  roles: Role[];
}

export interface PortfolioResponse {
  investor: unknown;
  mapping: {
    unified_investor_id: string;
    equity_investor_id: string | null;
    mf_customer_id: string | null;
  } | null;
  summary: {
    unifiedInvestorId: string;
    totalWealth: number;
    rentalIncome: number;
    assetAllocation: Record<'EQUITY' | 'MUTUAL_FUND' | 'REAL_ESTATE', number>;
  };
  assets: {
    equity: {
      ok: boolean;
      data: { holdings: unknown[]; transactions: unknown[]; totalValue: number };
      error?: string;
    };
    mutualFunds: {
      ok: boolean;
      data: { holdings: unknown[]; transactions: unknown[]; sips: unknown[]; totalValue: number };
      error?: string;
    };
    realEstate: {
      totalValue: number;
      rentalIncome: number;
    };
  };
  partial: boolean;
}

export interface PropertyItem {
  id: number;
  unified_investor_id: string;
  property_name: string;
  property_type: string | null;
  city: string | null;
  state: string | null;
  current_market_value: string;
  monthly_rental_income: string;
  status: string;
  purchase_price: string;
  ownership_percentage: string;
}

export interface Paginated<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface AuditLog {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
  metadata: unknown;
}

export interface SipFailureRow {
  customer_ref?: string;
  scheme_code?: string;
  sip_status?: string;
  next_due_date?: string;
}

export interface InactiveInvestorRow {
  unified_investor_id?: string;
  full_name?: string;
  last_activity_at?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  roles?: Role[];
}
