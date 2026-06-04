'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminPayment } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { 
  CreditCard, 
  Search, 
  User as UserIcon,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Receipt
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPayments = async () => {
    try {
      const data = await adminService.getPayments();
      setPayments(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter(payment => 
    payment.user.fullName.toLowerCase().includes(search.toLowerCase()) || 
    payment.user.email.toLowerCase().includes(search.toLowerCase()) ||
    payment.razorpayOrderId.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Revenue <span className="text-primary">Stream</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Monitor transactions and audit monetization performance.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
          <Input 
            placeholder="Search payments..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-12 bg-accent/5 border-none shadow-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredPayments.map((payment) => (
          <Card key={payment.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[1.5rem] overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "h-14 w-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500",
                    payment.status === 'SUCCESS' ? "bg-emerald-500/10 text-emerald-500" : 
                    payment.status === 'FAILED' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                  )}>
                    <CreditCard className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black tracking-tight">₹{payment.amount}</h3>
                      <Badge variant="outline" className="text-[9px] font-black uppercase tracking-tighter">
                        {payment.type.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
                      <UserIcon className="h-3 w-3" />
                      {payment.user.fullName} ({payment.user.email})
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:flex items-center gap-4 lg:gap-12">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Status</span>
                    <div className="flex items-center gap-1.5">
                      {payment.status === 'SUCCESS' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : payment.status === 'FAILED' ? (
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                      )}
                      <span className={cn(
                        "text-xs font-black",
                        payment.status === 'SUCCESS' ? "text-emerald-500" : 
                        payment.status === 'FAILED' ? "text-red-500" : "text-amber-500"
                      )}>{payment.status}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Razorpay ID</span>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Receipt className="h-3 w-3" />
                      <span className="text-[10px] font-black">{payment.razorpayOrderId}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Transaction Date</span>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="text-[10px] font-black">{format(new Date(payment.createdAt), 'MMM dd, HH:mm')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4 lg:pt-0">
                    <Button 
                      variant="ghost" 
                      className="h-9 px-3 rounded-xl hover:bg-primary/10 hover:text-primary gap-2"
                      onClick={() => window.open(`https://dashboard.razorpay.com/app/orders/${payment.razorpayOrderId}`, '_blank')}
                    >
                      <span className="text-[10px] font-black">VIEW ORDER</span>
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredPayments.length === 0 && (
          <div className="text-center py-20 bg-accent/5 rounded-[2rem] border-2 border-dashed border-border/10">
            <CreditCard className="h-12 w-12 text-muted-foreground/10 mx-auto mb-4" />
            <p className="text-muted-foreground font-black tracking-tight">No transactions found in this audit cycle.</p>
          </div>
        )}
      </div>
    </div>
  );
}
