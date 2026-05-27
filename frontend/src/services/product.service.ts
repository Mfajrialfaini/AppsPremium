import api from './api';
import type { Product, PaginatedResponse } from '../types';

export interface ProductFilter {
  keyword?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  platform?: string;
  licenseType?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export const productService = {
  getProducts: async (filters: ProductFilter = {}): Promise<PaginatedResponse<Product>> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, String(value));
      }
    });

    const res = await api.get(`/products?${params.toString()}`);
    return res.data;
  },

  getProductBySlug: async (slug: string): Promise<Product> => {
    const res = await api.get(`/products/${slug}`);
    return res.data?.data || res.data;
  },

  getFeatured: async (): Promise<Product[]> => {
    const res = await api.get('/products/featured');
    return res.data?.data || res.data || [];
  },

  getBestSellers: async (): Promise<Product[]> => {
    const res = await api.get('/products/best-sellers');
    return res.data?.data || res.data || [];
  },

  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data?.data || res.data || [];
  },
};
