import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, Send, Clock, User, Package, ShieldCheck, AlertCircle, EyeOff } from 'lucide-react';
import { ticketService } from '../../services/ticket.service';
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

export default function AdminTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [replyMessage, setReplyMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const { data: ticket, isLoading, error } = useQuery({
    queryKey: ['admin-ticket', id],
    queryFn: () => ticketService.getTicketDetail(id!),
    enabled: !!id,
  });

  const replyMutation = useMutation({
    mutationFn: (message: string) => ticketService.replyTicket(id!, { message, isInternal }),
    onSuccess: () => {
      setReplyMessage('');
      setIsInternal(false);
      queryClient.invalidateQueries({ queryKey: ['admin-ticket', id] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ status, priority }: { status: string, priority?: string }) => 
      ticketService.updateTicketStatus(id!, status, priority),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-ticket', id] });
    },
  });

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    replyMutation.mutate(replyMessage);
  };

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

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-h-[800px] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative">
      
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link to="/admin/tickets" className="p-1 hover:bg-slate-200 rounded-md transition-colors mr-1">
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            </Link>
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold border', getStatusColor(ticket.status))}>
              {ticket.status.replace(/_/g, ' ')}
            </span>
            <span className="text-xs text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md font-semibold">
              {ticket.priority} Priority
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-800">{ticket.subject}</h2>
          <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {ticket.user?.name} ({ticket.user?.email})
            </span>
            {ticket.orderId && (
              <span className="flex items-center gap-1">
                <Package className="w-3.5 h-3.5" />
                Order #{ticket.order?.orderNumber}
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">Status</label>
            <select
              value={ticket.status}
              onChange={(e) => statusMutation.mutate({ status: e.target.value })}
              className="text-sm border-none bg-slate-50 hover:bg-slate-100 rounded-md py-1.5 pl-2 pr-8 focus:ring-0 cursor-pointer"
              disabled={statusMutation.isPending}
            >
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING_CUSTOMER">Waiting Customer</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div className="flex flex-col">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 px-1">Priority</label>
            <select
              value={ticket.priority}
              onChange={(e) => statusMutation.mutate({ status: ticket.status, priority: e.target.value })}
              className="text-sm border-none bg-slate-50 hover:bg-slate-100 rounded-md py-1.5 pl-2 pr-8 focus:ring-0 cursor-pointer"
              disabled={statusMutation.isPending}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-100/50">
        {ticket.replies?.map((reply: any) => {
          const isCustomer = reply.userId === ticket.userId;
          const isAdmin = !isCustomer;

          return (
            <div key={reply.id} className={cn("flex gap-4 max-w-[85%]", isAdmin ? "ml-auto flex-row-reverse" : "")}>
              <div className="shrink-0">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm",
                  isAdmin ? "bg-slate-800" : "bg-primary"
                )}>
                  {isAdmin ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    ticket.user?.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
              </div>
              
              <div className={cn("flex flex-col gap-1 min-w-0", isAdmin ? "items-end" : "items-start")}>
                <div className="flex items-center gap-2 text-xs text-slate-500 mx-1">
                  <span className="font-semibold text-slate-700">
                    {isAdmin ? reply.user?.name || 'Anda' : ticket.user?.name}
                  </span>
                  <span>•</span>
                  <span>{new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  {reply.isInternal && (
                    <span className="bg-warning/20 text-warning-dark px-1.5 py-0.5 rounded font-medium flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> Internal Note
                    </span>
                  )}
                </div>
                
                <div className={cn(
                  "px-5 py-3.5 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed shadow-sm",
                  isAdmin 
                    ? (reply.isInternal ? "bg-amber-50 border border-amber-200 text-slate-800 rounded-tr-sm" : "bg-slate-800 text-white rounded-tr-sm") 
                    : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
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
      <div className={cn("p-4 border-t transition-colors shrink-0", isInternal ? "bg-amber-50/50 border-amber-200" : "bg-white border-slate-200")}>
        <form onSubmit={handleReply} className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className="rounded border-slate-300 text-warning focus:ring-warning/20"
              />
              <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <EyeOff className="w-4 h-4 text-slate-400" />
                Internal Note (Hanya terlihat oleh Admin)
              </span>
            </label>
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder={isInternal ? "Tulis catatan internal di sini..." : "Balas ke customer..."}
                className={cn(
                  "w-full px-4 py-3 border rounded-xl outline-none transition-all text-sm resize-none",
                  isInternal 
                    ? "bg-amber-50/50 border-amber-200 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500" 
                    : "bg-slate-50 border-slate-200 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary"
                )}
                rows={3}
              />
            </div>
            <Button
              type="submit"
              disabled={!replyMessage.trim() || replyMutation.isPending}
              className={cn(
                "px-6 py-3 h-[98px] rounded-xl flex flex-col items-center justify-center gap-1 shrink-0",
                isInternal ? "bg-warning hover:bg-warning-dark text-white shadow-warning/20" : ""
              )}
            >
              {replyMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span className="text-xs font-semibold">{isInternal ? 'Save Note' : 'Send'}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>

    </div>
  );
}
