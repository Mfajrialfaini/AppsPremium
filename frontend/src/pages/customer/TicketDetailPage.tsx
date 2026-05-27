import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, Send, Clock, User, Package, ShieldCheck, AlertCircle } from 'lucide-react';
import { ticketService } from '../../services/ticket.service';
import { useAuth } from '../../stores/auth.store';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'OPEN': return 'bg-blue-100 text-blue-700';
    case 'IN_PROGRESS': return 'bg-warning/10 text-warning';
    case 'WAITING_CUSTOMER': return 'bg-purple-100 text-purple-700';
    case 'RESOLVED': return 'bg-success/10 text-success';
    case 'CLOSED': return 'bg-gray-100 text-gray-600';
    default: return 'bg-gray-100 text-gray-600';
  }
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [replyMessage, setReplyMessage] = useState('');

  const { data: ticket, isLoading, error } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketService.getTicketDetail(id!),
    enabled: !!id,
    refetchInterval: 10000, // Poll every 10s for new messages
  });

  const replyMutation = useMutation({
    mutationFn: (message: string) => ticketService.replyTicket(id!, { message }),
    onSuccess: () => {
      setReplyMessage('');
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
    },
  });

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    replyMutation.mutate(replyMessage);
  };

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ticket?.replies]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 text-danger mx-auto mb-4" />
        <h3 className="text-lg font-bold">Ticket tidak ditemukan</h3>
      </div>
    );
  }

  const isClosed = ticket.status === 'CLOSED' || ticket.status === 'RESOLVED';

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[800px] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/tickets" className="p-1 hover:bg-gray-200 rounded-md transition-colors mr-1">
              <ChevronLeft className="w-4 h-4 text-text-muted" />
            </Link>
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold', getStatusColor(ticket.status))}>
              {ticket.status.replace(/_/g, ' ')}
            </span>
            <span className="text-xs text-text-muted bg-gray-100 px-2 py-0.5 rounded-md">
              {ticket.category.replace(/_/g, ' ')}
            </span>
          </div>
          <h2 className="text-lg font-bold text-text-dark">{ticket.subject}</h2>
          <div className="flex items-center gap-4 text-xs text-text-muted mt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Dibuat {new Date(ticket.createdAt).toLocaleDateString()}
            </span>
            {ticket.orderId && (
              <span className="flex items-center gap-1">
                <Package className="w-3.5 h-3.5" />
                Order #{ticket.order?.orderNumber}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
        {ticket.replies?.map((reply: any) => {
          const isCustomer = reply.userId === ticket.userId;
          const isAdmin = !isCustomer;

          return (
            <div key={reply.id} className={cn("flex gap-4 max-w-[85%]", isCustomer ? "ml-auto flex-row-reverse" : "")}>
              <div className="shrink-0">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm",
                  isCustomer ? "bg-primary" : "bg-gradient-to-br from-slate-800 to-slate-900"
                )}>
                  {isCustomer ? (
                    user?.name.charAt(0).toUpperCase()
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
              </div>
              
              <div className={cn("flex flex-col gap-1 min-w-0", isCustomer ? "items-end" : "items-start")}>
                <div className="flex items-center gap-2 text-xs text-text-muted mx-1">
                  <span className="font-semibold text-text-dark">
                    {isCustomer ? 'Anda' : reply.user?.name || 'Support Team'}
                  </span>
                  <span>•</span>
                  <span>{new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  {reply.isInternal && (
                    <span className="bg-warning/20 text-warning-dark px-1.5 py-0.5 rounded font-medium">Internal</span>
                  )}
                </div>
                
                <div className={cn(
                  "px-5 py-3.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed shadow-sm",
                  isCustomer 
                    ? "bg-primary text-white rounded-tr-sm" 
                    : "bg-white border border-gray-100 text-text-dark rounded-tl-sm"
                )}>
                  {reply.message}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Box */}
      <div className="p-4 border-t border-gray-100 bg-white shrink-0">
        {isClosed ? (
          <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-text-muted text-sm">Ticket ini sudah ditutup. Anda tidak dapat membalas lagi.</p>
          </div>
        ) : (
          <form onSubmit={handleReply} className="flex items-end gap-3">
            <div className="flex-1">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Tulis balasan Anda di sini..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none"
                rows={2}
              />
            </div>
            <Button
              type="submit"
              disabled={!replyMessage.trim() || replyMutation.isPending}
              className="px-6 py-3 h-[74px] rounded-xl flex flex-col items-center justify-center gap-1 shrink-0"
            >
              {replyMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>
        )}
      </div>

    </div>
  );
}
