import { api } from "./client";
import type {
  AnalyticsData,
  AnalyticsPeriod,
  AnalyticsSort,
  DashboardData,
} from "@/server/domain/admin-types";
import type { AdminUser } from "@/server/domain/types";

export const adminApi = {
  me: (signal?: AbortSignal) => api<{ user: AdminUser | null }>("/api/admin/auth/me", { signal }),
  login: (email: string, password: string) =>
    api<{ user: AdminUser }>("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => api<{ ok: true }>("/api/admin/auth/logout", { method: "POST" }),
  dashboard: (signal?: AbortSignal) =>
    api<{ data: DashboardData }>("/api/admin/dashboard", { signal }),
  analytics: (filters: {
    period: AnalyticsPeriod;
    start?: string;
    end?: string;
    limit: 5 | 10 | 20;
    sort: AnalyticsSort;
    signal?: AbortSignal;
  }) => {
    const params = new URLSearchParams({
      period: filters.period,
      limit: String(filters.limit),
      sort: filters.sort,
    });
    if (filters.start) params.set("start", filters.start);
    if (filters.end) params.set("end", filters.end);
    return api<{ data: AnalyticsData }>(`/api/admin/analytics?${params.toString()}`, {
      signal: filters.signal,
    });
  },
};
