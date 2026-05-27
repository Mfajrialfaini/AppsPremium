import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Filter, MessageSquare, AlertCircle } from 'lucide-react';
import { ticketService } from '../../services/ticket.service';
import { cn } from '../../utils/cn';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'OPEN': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'IN_PROGRESS': return 'bg-warning/10 text-warning border-warning/20';
    case 'WAITING_CUSTOMER': return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'RESOLVED': return 'bg-success/10 text-success border-success/20';
    case 'CLOSED': return 'bg-gray-100 text-gray-600 border-gray-200';
    default: return 'bg-gray-100 text-gray-600 border-gray-200';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'LOW': return 'text-gray-500';
    case 'MEDIUM': return 'text-blue-500';
    case 'HIGH': return 'text-warning';
    case 'URGENT': return 'bg-danger text-white px-2 py-0.5 rounded text-xs font-bold';
    default: return 'text-gray-500';
  }
};

export default function AdminTicketsInboxPage() {
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    keyword: '',
  });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['admin-tickets', filters],
    queryFn: () => ticketService.getAllTickets(filters),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tickets Inbox</h1>
          <p className="text-slate-500 mt-1 text-sm">Kelola semua keluhan dan pertanyaan pelanggan.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Cari subjek, nama, email..."
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none text-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Filter className="w-4 h-4" />
              <span>Filter:</span>
            </div>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            >
              <option value="">Semua Status</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING_CUSTOMER">Waiting Customer</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>

            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            >
              <option value="">Semua Priority</option>
              <option value="URGENT">Urgent</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-center">Priority</th>
                <th className="px-6 py-4 text-right">Updated At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-2" />
                    Memuat data tiket...
                  </td>
                </tr>
              ) : !tickets || tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    Tidak ada tiket yang ditemukan
                  </td>
                </tr>
              ) : (
                tickets.map((ticket: any) => (
                  <tr key={ticket.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{ticket.user?.name}</div>
                      <div className="text-xs text-slate-500">{ticket.user?.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/admin/tickets/${ticket.id}`} className="block group-hover:text-primary transition-colors">
                        <div className="font-medium text-slate-800 flex items-center gap-2">
                          {ticket.subject}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {ticket.category.replace(/_/g, ' ')} {ticket.orderId && `• Order #${ticket.order?.orderNumber}`}
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold border', getStatusColor(ticket.status))}>
                        {ticket.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={cn(ticket.priority !== 'URGENT' ? 'text-xs font-semibold' : '', getPriorityColor(ticket.priority))}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="text-slate-600">{new Date(ticket.updatedAt).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-400">{new Date(ticket.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
