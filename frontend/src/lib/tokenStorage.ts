import { Role } from "@/constants/roles";
const ACCESS_KEY = "uwip_access_token";
const REFRESH_KEY = "uwip_refresh_token";
const ROLES_KEY = "uwip_roles";
export const tokenStorage = {
  getAccess: () =>
    typeof window === "undefined" ? null : localStorage.getItem(ACCESS_KEY),
  getRefresh: () =>
    typeof window === "undefined" ? null : localStorage.getItem(REFRESH_KEY),
  getRoles: (): Role[] => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(ROLES_KEY) ?? "[]");
    } catch {
      return [];
    }
  },
  set: (accessToken: string, refreshToken: string, roles: Role[]) => {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
    localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(ROLES_KEY);
  },
};
