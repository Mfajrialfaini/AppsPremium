import api from './api';
import type { Product } from '../types';

export interface CustomerDashboardStats {
  activeLicenses: number;
  totalOrders: number;
  expiringLicenses: number;
  totalSpent: number;
}

export const customerService = {
  getDashboardStats: async (): Promise<CustomerDashboardStats> => {
    // Aggregate from existing endpoints
    const [ordersRes, licensesRes] = await Promise.all([
      api.get('/orders/my-orders'),
      api.get('/license-keys/my-licenses'),
    ]);

    const orders = ordersRes.data;
    const licenses = licensesRes.data;

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const activeLicenses = licenses.filter(
      (l: any) => l.status === 'SOLD' && (!l.expiredAt || new Date(l.expiredAt) > now)
    ).length;

    const expiringLicenses = licenses.filter((l: any) => {
      if (!l.expiredAt || l.status !== 'SOLD') return false;
      const exp = new Date(l.expiredAt);
      return exp > now && exp <= thirtyDaysFromNow;
    }).length;

    const totalSpent = orders.reduce(
      (sum: number, o: any) => sum + (o.payment?.status === 'PAID' ? Number(o.grandTotal) : 0),
      0
    );

    return {
      activeLicenses,
      totalOrders: orders.length,
      expiringLicenses,
      totalSpent,
    };
  },

  getRecommendedProducts: async (): Promise<Product[]> => {
    const res = await api.get('/products/featured');
    return res.data?.data || res.data || [];
  },
};
