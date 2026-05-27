import api from './api';
import type { ApiResponse } from '../types';

export interface DashboardStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalOrders: number;
  paidOrders: number;
  pendingPayments: number;
  refundRequests: number;
  activeUsers: number;
  totalProducts: number;
  lowStockProducts: any[];
}

export interface ChartDataPoint {
  date?: string;
  month?: string;
  revenue: number;
  orders: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface CategoryRevenue {
  category: string;
  revenue: number;
  orders: number;
}

export interface PaymentMethodUsage {
  method: string;
  count: number;
  total: number;
}

export interface BestSeller {
  id: string;
  name: string;
  slug: string;
  price: number;
  soldCount: number;
  ratingAverage: number;
  category: { name: string };
}

export interface RecentOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  grandTotal: number;
  status: string;
  createdAt: string;
  payment: { status: string; method: string } | null;
  items: { product: { name: string }; quantity: number }[];
}

export interface LowStockProduct {
  id: string;
  name: string;
  slug: string;
  totalStock: number;
  availableKeys: number;
  soldKeys: number;
}

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  details: string | null;
  createdAt: string;
  user: { name: string; email: string } | null;
}

export interface PendingPayment {
  id: string;
  amount: number;
  method: string;
  createdAt: string;
  order: {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    grandTotal: number;
    createdAt: string;
  };
}

export interface ReportFilter {
  startDate?: string;
  endDate?: string;
  category?: string;
  orderStatus?: string;
  paymentMethod?: string;
  format?: 'csv' | 'json';
}

const BASE = '/admin/reports';

export const adminService = {
  // Dashboard
  getDashboardStats: async (): Promise<DashboardStats> => {
    const res = await api.get<ApiResponse<DashboardStats>>(`${BASE}/dashboard`);
    return res.data.data;
  },

  // Charts
  getDailyRevenue: async (): Promise<ChartDataPoint[]> => {
    const res = await api.get<ApiResponse<ChartDataPoint[]>>(`${BASE}/charts/daily-revenue`);
    return res.data.data;
  },
  getMonthlyRevenue: async (): Promise<ChartDataPoint[]> => {
    const res = await api.get<ApiResponse<ChartDataPoint[]>>(`${BASE}/charts/monthly-revenue`);
    return res.data.data;
  },
  getOrdersByStatus: async (): Promise<StatusCount[]> => {
    const res = await api.get<ApiResponse<StatusCount[]>>(`${BASE}/charts/orders-by-status`);
    return res.data.data;
  },
  getRevenueByCategory: async (): Promise<CategoryRevenue[]> => {
    const res = await api.get<ApiResponse<CategoryRevenue[]>>(`${BASE}/charts/revenue-by-category`);
    return res.data.data;
  },
  getPaymentMethodUsage: async (): Promise<PaymentMethodUsage[]> => {
    const res = await api.get<ApiResponse<PaymentMethodUsage[]>>(`${BASE}/charts/payment-methods`);
    return res.data.data;
  },

  // Tables
  getBestSellers: async (): Promise<BestSeller[]> => {
    const res = await api.get<ApiResponse<BestSeller[]>>(`${BASE}/tables/best-sellers`);
    return res.data.data;
  },
  getRecentOrders: async (): Promise<RecentOrder[]> => {
    const res = await api.get<ApiResponse<RecentOrder[]>>(`${BASE}/tables/recent-orders`);
    return res.data.data;
  },
  getPendingPayments: async (): Promise<PendingPayment[]> => {
    const res = await api.get<ApiResponse<PendingPayment[]>>(`${BASE}/tables/pending-payments`);
    return res.data.data;
  },
  getLowStockProducts: async (): Promise<LowStockProduct[]> => {
    const res = await api.get<ApiResponse<LowStockProduct[]>>(`${BASE}/tables/low-stock`);
    return res.data.data;
  },
  getRecentAuditLogs: async (): Promise<AuditLogEntry[]> => {
    const res = await api.get<ApiResponse<AuditLogEntry[]>>(`${BASE}/tables/audit-logs`);
    return res.data.data;
  },

  // Export
  exportOrders: async (filter: ReportFilter): Promise<void> => {
    const params = new URLSearchParams();
    if (filter.startDate) params.append('startDate', filter.startDate);
    if (filter.endDate) params.append('endDate', filter.endDate);
    if (filter.category) params.append('category', filter.category);
    if (filter.orderStatus) params.append('orderStatus', filter.orderStatus);
    if (filter.paymentMethod) params.append('paymentMethod', filter.paymentMethod);
    params.append('format', filter.format || 'csv');

    const res = await api.get(`${BASE}/export/orders?${params.toString()}`, {
      responseType: filter.format === 'csv' ? 'blob' : 'json',
    });

    if (filter.format === 'csv') {
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `orders-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  },
};
