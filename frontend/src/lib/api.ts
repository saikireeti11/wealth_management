import { apiClient } from './apiClient';
import {
  ApiEnvelope,
  AuthTokens,
  AuditLog,
  InactiveInvestorRow,
  LoginPayload,
  Paginated,
  PortfolioResponse,
  PropertyItem,
  RegisterPayload,
  SipFailureRow
} from '@/types/api';

export const api = {
  async login(payload: LoginPayload) {
    const response = await apiClient.post<ApiEnvelope<AuthTokens>>('/auth/login', payload);
    return response.data.data;
  },

  async register(payload: RegisterPayload) {
    const response = await apiClient.post<ApiEnvelope<AuthTokens>>('/auth/signup', payload);
    return response.data.data;
  },

  async refresh(refreshToken: string) {
    const response = await apiClient.post<ApiEnvelope<AuthTokens>>('/auth/refresh', { refreshToken });
    return response.data.data;
  },

  async portfolio(investorId: string) {
    const response = await apiClient.get<ApiEnvelope<PortfolioResponse>>(`/portfolio/${investorId}`);
    return response.data.data;
  },

  async mapInvestor(payload: { unifiedInvestorId: string; equityInvestorId?: string; mfCustomerId?: string }) {
    const response = await apiClient.post<ApiEnvelope<unknown>>('/investors/map', payload);
    return response.data;
  },

  async properties() {
    const response = await apiClient.get<ApiEnvelope<Paginated<PropertyItem>>>('/real-estate/properties');
    return response.data.data;
  },

  async createProperty(payload: Record<string, unknown>) {
    const response = await apiClient.post<ApiEnvelope<PropertyItem>>('/real-estate/properties', payload);
    return response.data.data;
  },

  async updateProperty(id: number, payload: Record<string, unknown>) {
    const response = await apiClient.patch<ApiEnvelope<PropertyItem>>(`/real-estate/properties/${id}`, payload);
    return response.data.data;
  },

  async deleteProperty(id: number) {
    return apiClient.delete(`/real-estate/properties/${id}`);
  },

  async valuations(propertyId: number) {
    const response = await apiClient.get<ApiEnvelope<unknown[]>>(`/real-estate/properties/${propertyId}/valuations`);
    return response.data.data;
  },

  async addValuation(propertyId: number, payload: Record<string, unknown>) {
    const response = await apiClient.post<ApiEnvelope<unknown>>(`/real-estate/properties/${propertyId}/valuations`, payload);
    return response.data.data;
  },

  async rentals(propertyId: number) {
    const response = await apiClient.get<ApiEnvelope<unknown[]>>(`/real-estate/properties/${propertyId}/rentals`);
    return response.data.data;
  },

  async addRental(propertyId: number, payload: Record<string, unknown>) {
    const response = await apiClient.post<ApiEnvelope<unknown>>(`/real-estate/properties/${propertyId}/rentals`, payload);
    return response.data.data;
  },

  async auditLogs() {
    const response = await apiClient.get<ApiEnvelope<Paginated<AuditLog>>>('/audit-logs');
    return response.data.data;
  },

  async sipFailures() {
    const response = await apiClient.get<ApiEnvelope<SipFailureRow[]>>('/insights/sip-failures');
    return response.data.data;
  },

  async inactiveInvestors() {
    const response = await apiClient.get<ApiEnvelope<InactiveInvestorRow[]>>('/insights/inactive-investors');
    return response.data.data;
  }
};
