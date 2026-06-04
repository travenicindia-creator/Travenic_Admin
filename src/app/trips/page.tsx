'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminTrip } from '@/services/admin.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Plane, 
  User, 
  Calendar, 
  MapPin,
  Clock,
  ExternalLink,
  Search,
  Users
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export default function AdminTripsPage() {
  const [trips, setTrips] = useState<AdminTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTrips = async () => {
    try {
      const data = await adminService.getAdminTrips();
      setTrips(data);
    } catch (error) {
      toast.error('Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const filteredTrips = trips.filter(trip => 
    trip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trip.destination.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    switch (s) {
      case 'ONGOING':
      case 'ACTIVE':
        return <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 px-3">ACTIVE</Badge>;
      case 'COMPLETED':
        return <Badge className="bg-slate-500/10 text-slate-600 border-slate-500/20 px-3">COMPLETED</Badge>;
      case 'DRAFT':
        return <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 px-3">DRAFT</Badge>;
      case 'PLANNED':
      case 'UPCOMING':
        return <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 px-3">PLANNED</Badge>;
      default:
        return <Badge className="bg-muted text-muted-foreground px-3">{s}</Badge>;
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="h-20 bg-accent/5 rounded-3xl animate-pulse" />
      <div className="grid gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-accent/5 rounded-3xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight uppercase">Trip <span className="text-primary">Intelligence</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Monitoring and managing all active explorations.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search trips, travelers..." 
            className="pl-11 h-12 rounded-2xl bg-accent/5 border-none focus-visible:ring-1 focus-visible:ring-primary/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filteredTrips.length === 0 ? (
          <Card className="border-none bg-accent/5 rounded-[2.5rem] p-24 text-center flex flex-col items-center gap-6">
            <div className="h-20 w-20 rounded-3xl bg-accent/10 flex items-center justify-center">
              <Plane className="h-10 w-10 text-muted-foreground/30" />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold">No trips found</p>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">Try adjusting your search filters to find what you're looking for.</p>
            </div>
          </Card>
        ) : (
          filteredTrips.map((trip) => (
            <Card key={trip.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[2rem] group overflow-hidden border border-transparent hover:border-primary/10">
              <div className="flex flex-col lg:flex-row gap-8 p-8">
                <div className="flex-1 space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                       {getStatusBadge(trip.status)}
                       <div className="h-1.5 w-1.5 rounded-full bg-border" />
                       <span className="text-[10px] font-black tracking-widest text-muted-foreground/60 uppercase">TRIP-ID: {trip.id.split('-')[0]}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground bg-white/50 px-3 py-1.5 rounded-xl border border-border/10">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      <span className="text-[11px] font-black uppercase tracking-tighter">
                        Created {format(new Date(trip.startDate), 'MMM d')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="flex items-center gap-4 group/item">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover/item:scale-110 transition-transform">
                        <Plane className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Expedition</span>
                        <span className="text-sm font-black truncate max-w-[180px] leading-tight">{trip.title}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group/item">
                      <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover/item:scale-110 transition-transform">
                        <User className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Traveler</span>
                        <span className="text-sm font-black truncate max-w-[180px] leading-tight">{trip.user.fullName}</span>
                        <span className="text-[9px] font-bold text-muted-foreground/60">{trip.user.email}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group/item">
                      <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover/item:scale-110 transition-transform">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Destination</span>
                        <span className="text-sm font-black leading-tight">{trip.destination.name}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group/item">
                      <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover/item:scale-110 transition-transform">
                        <Users className="h-6 w-6" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Composition</span>
                        <span className="text-sm font-black leading-tight">{trip.travelerCount} Persons</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex lg:flex-col gap-3 justify-center border-t lg:border-t-0 lg:border-l border-border/20 pt-8 lg:pt-0 lg:pl-10 w-full lg:w-48">
                  <Badge variant="outline" className="h-12 rounded-2xl border-primary/20 bg-primary/5 text-primary flex items-center justify-center gap-2 px-6">
                    <span className="text-[10px] font-black uppercase tracking-widest">Active</span>
                  </Badge>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
