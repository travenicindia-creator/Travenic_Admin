'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminBooking } from '@/services/admin.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  CheckCircle2, 
  XCircle, 
  User, 
  Calendar, 
  CreditCard,
  MapPin,
  ClipboardList,
  RefreshCw,
  Download
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const data = await adminService.getBookings();
      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleConfirm = async (id: string) => {
    try {
      await adminService.confirmBooking(id);
      toast.success('Booking confirmed successfully');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to confirm booking');
    }
  };

  const handleReject = async (id: string, note?: string) => {
    try {
      await adminService.rejectBooking(id, note);
      toast.success('Booking rejected');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to reject booking');
    }
  };

  const handleRefund = async (id: string) => {
    if (!window.confirm('Are you sure you want to manually process a refund for this booking?')) return;
    try {
      await adminService.initiateRefund(id);
      toast.success('Refund processed successfully');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to process refund');
    }
  };

  const handleDownload = async (id: string, ref: string) => {
    try {
      await adminService.downloadBookingPDF(id, ref);
      toast.success('PDF Downloaded');
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  if (loading) return <div className="space-y-4">
    {[1, 2, 3].map(i => <div key={i} className="h-40 bg-accent/10 rounded-3xl animate-pulse" />)}
  </div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Booking <span className="text-primary">Pipeline</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Manage and process traveler booking requests.</p>
        </div>
        <Badge variant="outline" className="font-mono text-[10px] py-1 px-3 border-primary/20 bg-primary/5 text-primary">
          {bookings.length} OPERATIONS RECORDED
        </Badge>
      </div>

      <div className="grid gap-4">
        {bookings.length === 0 ? (
          <Card className="border-none bg-accent/5 rounded-3xl p-20 text-center flex flex-col items-center gap-4">
            <ClipboardList className="h-12 w-12 text-muted-foreground/20" />
            <p className="text-muted-foreground italic font-medium">No active booking requests in the pipeline.</p>
          </Card>
        ) : (
          bookings.map((booking) => (
            <Card key={booking.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-3xl group overflow-hidden border border-transparent hover:border-primary/10">
              <div className="flex flex-col md:flex-row gap-6 p-6">
                <div className="flex-1 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Badge variant={
                         booking.status === 'PENDING' ? 'warning' :
                         booking.status === 'ACCEPTED' ? 'success' :
                         booking.status === 'PAID' ? 'success' :
                         booking.status === 'REFUNDED' ? 'default' :
                         'outline'
                       } className={cn(
                         "text-[10px] font-black tracking-widest px-3",
                         booking.status === 'REFUNDED' && "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
                         booking.status === 'PAID' && "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                       )}>
                         {booking.status}
                       </Badge>
                       <span className="text-[10px] font-mono font-bold text-muted-foreground/60 bg-muted/50 px-2 py-0.5 rounded-md">REF: {booking.bookingRef}</span>
                       {booking.type === 'TRANSPORT' && (
                         <Badge variant="outline" className="text-[9px] uppercase font-black bg-indigo-50 text-indigo-600 border-indigo-200">Transport</Badge>
                       )}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="text-[10px] font-bold">
                        {format(new Date(booking.createdAt), 'MMM d, yyyy • HH:mm')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="flex items-center gap-3 group/item">
                      <div className="h-10 w-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover/item:scale-110 transition-transform">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Traveler</span>
                        <span className="text-xs font-black truncate max-w-[120px]">{booking.user.fullName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 group/item">
                      <div className="h-10 w-10 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover/item:scale-110 transition-transform">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">
                          {booking.type === 'TRANSPORT' ? 'Transport' : 'Activity'}
                        </span>
                        <span className="text-xs font-black truncate max-w-[120px]">
                          {booking.activity?.name || booking.tripTransport?.listing?.vehicleModel?.name || 'Trip Package'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 group/item">
                      <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover/item:scale-110 transition-transform">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Gross Value</span>
                        <span className="text-xs font-black">₹{booking.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 group/item">
                      <div className="h-10 w-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 group-hover/item:scale-110 transition-transform">
                        <ClipboardList className="h-5 w-5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Parent Trip</span>
                        <span className="text-xs font-black truncate max-w-[120px]">{booking.trip?.title || 'Direct Booking'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col gap-3 justify-center border-t md:border-t-0 md:border-l border-border/30 pt-4 md:pt-0 md:pl-6 w-full md:w-56">
                  {booking.status === 'PENDING' && (
                    <>
                      <Button 
                        onClick={() => handleConfirm(booking.id)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl h-12 text-[10px] font-black uppercase tracking-[0.2em]"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Authorize
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => handleReject(booking.id)}
                        className="border-red-500/10 bg-red-500/5 text-red-500 hover:bg-red-500/10 rounded-2xl h-10 text-[10px] font-black uppercase tracking-[0.2em] shadow-none"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Deny
                      </Button>
                    </>
                  )}
                  
                  {(booking.status === 'PAID' || booking.status === 'ACCEPTED') && (
                    <Button 
                      onClick={() => handleDownload(booking.id, booking.bookingRef)}
                      variant="outline"
                      className="rounded-2xl h-12 text-[10px] font-black uppercase tracking-[0.2em] border-primary/20 bg-primary/5 text-primary hover:bg-primary/10"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                  )}

                  {(booking.status === 'PAID' || booking.status === 'REFUND_FAILED') && (
                    <Button 
                      onClick={() => handleRefund(booking.id)}
                      variant="outline" 
                      className="border-red-500/10 bg-red-500/5 text-red-500 hover:bg-red-500/10 rounded-2xl h-10 text-[10px] font-black uppercase tracking-[0.2em] shadow-none"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Issue Refund
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
