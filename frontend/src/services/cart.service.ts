import api from './api';
import type { Cart, Order, Payment } from '../types';

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const res = await api.get('/cart');
    return res.data?.data || res.data;
  },

  addItem: async (productId: string, quantity: number = 1): Promise<Cart> => {
    const res = await api.post('/cart/items', { productId, quantity });
    return res.data?.data || res.data;
  },

  updateItem: async (itemId: string, quantity: number): Promise<Cart> => {
    const res = await api.patch(`/cart/items/${itemId}`, { quantity });
    return res.data?.data || res.data;
  },

  removeItem: async (itemId: string): Promise<Cart> => {
    const res = await api.delete(`/cart/items/${itemId}`);
    return res.data?.data || res.data;
  },

  clearCart: async (): Promise<void> => {
    await api.delete('/cart');
  },
};

export const checkoutService = {
  checkout: async (data: {
    customerName: string;
    customerEmail: string;
    customerWhatsapp?: string;
    paymentMethod: string;
    promoCode?: string;
  }): Promise<{ order: Order; payment: Payment }> => {
    const res = await api.post('/orders/checkout', data);
    return res.data?.data || res.data;
  },

  // Temporary testing endpoint
  simulatePayment: async (orderId: string): Promise<Payment> => {
    const res = await api.post(`/payments/${orderId}/simulate`);
    return res.data?.data || res.data;
  },
};
