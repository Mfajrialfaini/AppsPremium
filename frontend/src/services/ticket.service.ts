import api from './api';

export interface CreateTicketData {
  subject: string;
  category: string;
  message: string;
  orderId?: string;
  productId?: string;
  priority?: string;
}

export interface ReplyTicketData {
  message: string;
  attachment?: string;
  isInternal?: boolean;
}

export const ticketService = {
  // Customer Methods
  createTicket: async (data: CreateTicketData) => {
    const res = await api.post('/tickets', data);
    return res.data?.data || res.data;
  },

  getMyTickets: async () => {
    const res = await api.get('/tickets');
    return res.data?.data || res.data;
  },

  getTicketDetail: async (id: string) => {
    const res = await api.get(`/tickets/${id}`);
    return res.data?.data || res.data;
  },

  replyTicket: async (id: string, data: ReplyTicketData) => {
    const res = await api.post(`/tickets/${id}/reply`, data);
    return res.data?.data || res.data;
  },

  // Admin Methods
  getAllTickets: async (filters: any = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    
    const res = await api.get(`/admin/tickets?${params.toString()}`);
    return res.data?.data || res.data;
  },

  updateTicketStatus: async (id: string, status: string, priority?: string) => {
    const data: any = { status };
    if (priority) data.priority = priority;
    
    const res = await api.patch(`/admin/tickets/${id}`, data);
    return res.data?.data || res.data;
  },
};
