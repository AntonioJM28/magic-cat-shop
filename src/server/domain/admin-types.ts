export interface DashboardData {
  summary: {
    currentRevenue: number;
    previousRevenue: number;
    currentSales: number;
    previousSales: number;
    activeProducts: number;
    criticalStock: number;
  };
  latestSales: Array<{
    id: number;
    clientName: string;
    date: string;
    total: number;
    saleStatus: string;
    paymentStatus: string;
  }>;
  topProducts: Array<{
    id: number;
    name: string;
    category: string;
    imageUrl: string | null;
    units: number;
    revenue: number;
  }>;
  inventoryAlerts: Array<{
    id: number;
    name: string;
    imageUrl: string | null;
    stock: number;
    minimumStock: number;
    criticality: "urgent" | "low";
  }>;
}

export type AnalyticsPeriod = "7d" | "30d" | "6m" | "1y" | "custom";
export type AnalyticsSort = "units" | "revenue";

export interface AnalyticsData {
  period: {
    start: string;
    end: string;
    bucket: "day" | "month";
    days: number;
  };
  summary: {
    revenue: number;
    sales: number;
    averageTicket: number;
    previousRevenue: number;
    previousSales: number;
  };
  trends: Array<{
    label: string;
    revenue: number;
    sales: number;
    previousRevenue: number;
    previousSales: number;
  }>;
  categories: Array<{
    id: number | null;
    name: string;
    units: number;
    revenue: number;
    participation: number;
  }>;
  products: Array<{
    id: number;
    name: string;
    category: string;
    imageUrl: string | null;
    units: number;
    revenue: number;
  }>;
  inventory: Array<{
    id: number;
    name: string;
    category: string;
    stock: number;
    units: number;
    averageDailySales: number;
    coverageDays: number | null;
    minimumStock: number;
    recommendation: string;
    criticality: "urgent" | "low" | "sufficient";
  }>;
}
