import "server-only";
import { apiClient } from "./client";

export type DashboardMetrics = {
  revenue: { value: number; change: number };
  orders: { value: number; change: number };
  customers: { value: number; change: number };
  refunds: { value: number; change: number };
};

export type RevenuePoint = { month: string; revenue: number };

export type RecentOrder = {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: string;
  placedAt: string;
};

export type LowStockItem = { name: string; stock: number; threshold: number };

export type DashboardData = {
  metrics: DashboardMetrics;
  revenueByMonth: RevenuePoint[];
  recentOrders: RecentOrder[];
  lowStock: LowStockItem[];
};

export async function fetchDashboard(): Promise<DashboardData> {
  return apiClient<DashboardData>("/admin/analytics/dashboard", { auth: "owner", revalidate: 0 });
}
