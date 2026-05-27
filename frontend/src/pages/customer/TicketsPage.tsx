import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, LifeBuoy, ChevronRight, Search, Clock, MessageSquare } from 'lucide-react';
import { ticketService } from '../../services/ticket.service';
import { Button } from '../../components/ui/Button';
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
    case 'URGENT': return 'text-danger font-bold';
    default: return 'text-gray-500';
  }
};

export default function CustomerTicketsPage() {
  const { data: tickets, isLoading } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: ticketService.getMyTickets,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-dark">Support Tickets</h1>
          <p className="text-text-muted mt-1 text-sm">Kelola pertanyaan dan masalah terkait produk Anda.</p>
        </div>
        <Link to="/tickets/new">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Buat Ticket Baru
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Cari ticket..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none text-sm"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Tickets List */}
        {isLoading ? (
          <div className="p-8 text-center text-text-muted">
            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
            Memuat tiket...
          </div>
        ) : !tickets || tickets.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <LifeBuoy className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-text-dark mb-2">Belum ada Ticket</h3>
            <p className="text-text-muted text-sm max-w-md mx-auto mb-6">
              Jika Anda memiliki masalah aktivasi, pertanyaan, atau keluhan lainnya, jangan ragu untuk membuat Support Ticket.
            </p>
            <Link to="/tickets/new">
              <Button variant="outline">Buat Ticket Pertama</Button>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {tickets.map((ticket: any) => (
              <Link 
                key={ticket.id} 
                to={`/tickets/${ticket.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-6 hover:bg-gray-50 transition-colors group block"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className={cn('px-2.5 py-0.5 rounded-full text-[10px] font-bold border', getStatusColor(ticket.status))}>
                      {ticket.status.replace(/_/g, ' ')}
                    </span>
                    <span className={cn('text-xs', getPriorityColor(ticket.priority))}>
                      {ticket.priority} Priority
                    </span>
                    <span className="text-xs text-text-muted px-2 py-0.5 bg-gray-100 rounded-md">
                      {ticket.category.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-text-dark group-hover:text-primary transition-colors truncate">
                    {ticket.subject}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Updated {new Date(ticket.updatedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {ticket.orderId && (
                      <span>Order #{ticket.order?.orderNumber}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-1.5 text-xs text-text-muted bg-gray-100 px-3 py-1.5 rounded-lg">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Buka Chat
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
