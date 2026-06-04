'use client';

import React, { useEffect, useState } from 'react';
import { adminService, Activity, TravelSpot } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Zap, 
  MapPin, 
  Plus, 
  Search,
  Activity as ActivityIcon,
  Edit2,
  Trash2,
  DollarSign,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';

export default function AdminActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [spots, setSpots] = useState<TravelSpot[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pricePerPerson: 0,
    isBookable: true,
    durationMinutes: 60,
    difficulty: 'Moderate',
    imageUrl: '',
    travelSpotId: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [actData, spotData] = await Promise.all([
        adminService.getAdminActivities(),
        adminService.getAdminTravelSpots()
      ]);
      setActivities(actData);
      setSpots(spotData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = (act?: Activity) => {
    if (act) {
      setEditingActivity(act);
      setFormData({
        title: act.title,
        description: act.description || '',
        pricePerPerson: act.pricePerPerson,
        isBookable: act.isBookable,
        durationMinutes: act.durationMinutes,
        difficulty: act.difficulty,
        imageUrl: act.imageUrl || '',
        travelSpotId: act.travelSpotId
      });
    } else {
      setEditingActivity(null);
      setFormData({
        title: '',
        description: '',
        pricePerPerson: 500,
        isBookable: true,
        durationMinutes: 60,
        difficulty: 'Moderate',
        imageUrl: '',
        travelSpotId: spots[0]?.id || ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingActivity) {
        await adminService.updateActivity(editingActivity.id, formData);
        toast.success('Activity updated');
      } else {
        await adminService.createActivity(formData);
        toast.success('Activity created');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await adminService.deleteActivity(id);
      toast.success('Activity deleted');
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const filtered = activities.filter(a => 
    (a.title?.toLowerCase() || '').includes(search.toLowerCase()) || 
    (a.travelSpot?.name?.toLowerCase() || '').includes(search.toLowerCase())
  );

  if (loading && activities.length === 0) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-80 bg-accent/10 rounded-3xl" />)}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Active <span className="text-primary">Ops</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Manage bookable activities and operational units.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
            <Input 
              placeholder="Search activities..." 
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              className="pl-11 h-12 bg-accent/5 border-none shadow-none"
            />
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="h-12 px-6 font-black uppercase tracking-widest text-[10px] rounded-2xl"
          >
            <Plus className="h-4 w-4 mr-2" />
            Establish Activity
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((act) => (
          <Card key={act.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[2rem] overflow-hidden group border border-transparent hover:border-primary/10">
            <div className="relative h-48 w-full group-hover:scale-105 transition-transform duration-700">
              <img 
                src={act.imageUrl || 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?q=80&w=800&auto=format&fit=crop'} 
                alt={act.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute top-4 left-4">
                 <Badge className={act.isBookable ? "bg-emerald-500/20 text-emerald-500 border-emerald-500/30" : "bg-red-500/20 text-red-500 border-red-500/30"}>
                   {act.isBookable ? 'BOOKABLE' : 'OOS'}
                 </Badge>
              </div>
              <div className="absolute top-4 right-4 flex gap-2">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleOpenDialog(act)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-primary"
                 >
                    <Edit2 className="h-3.5 w-3.5" />
                 </Button>
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDelete(act.id)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-destructive"
                 >
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>
              <div className="absolute bottom-4 left-6">
                <div className="flex items-center gap-2 mb-1">
                   <MapPin className="h-3 w-3 text-primary" />
                   <span className="text-[10px] font-black text-primary uppercase tracking-widest">{act.travelSpot?.name}</span>
                </div>
                <h3 className="text-white font-black text-xl tracking-tight leading-tight">{act.title}</h3>
              </div>
            </div>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                 <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-muted-foreground/60">
                       <DollarSign className="h-3.5 w-3.5" />
                       <span className="text-[9px] font-black uppercase tracking-widest">Rate</span>
                    </div>
                    <span className="text-sm font-black text-foreground">₹{act.pricePerPerson} <span className="text-[9px] text-muted-foreground">/ person</span></span>
                 </div>
                 <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-muted-foreground/60">
                       <ShieldCheck className="h-3.5 w-3.5" />
                       <span className="text-[9px] font-black uppercase tracking-widest">Grade</span>
                    </div>
                    <span className="text-sm font-black text-foreground">{act.difficulty}</span>
                 </div>
              </div>

              <div className="flex items-center justify-between border-t border-border/10 pt-4">
                 <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase">{act.durationMinutes} Minutes</span>
                 </div>
                 <Badge variant="outline" className="text-[9px] font-black border-primary/20 text-primary">UNIT-ID: {act.id.split('-')[0].toUpperCase()}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={editingActivity ? 'Update Operational Unit' : 'Establish New Activity'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Activity Title</label>
              <Input 
                value={formData.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, title: e.target.value})}
                required
                className="h-12 bg-accent/5 rounded-2xl border-none shadow-none"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Assigned Spot</label>
              <Select 
                value={formData.travelSpotId}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, travelSpotId: e.target.value})}
                options={spots.map(s => ({ label: s.name, value: s.id }))}
                className="h-12 bg-accent/5 rounded-2xl"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Price (INR)</label>
              <Input 
                type="number"
                value={formData.pricePerPerson}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, pricePerPerson: parseFloat(e.target.value)})}
                className="h-12 bg-accent/5 rounded-2xl border-none shadow-none"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Difficulty</label>
              <Select 
                value={formData.difficulty}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, difficulty: e.target.value})}
                options={[
                  { label: 'Easy', value: 'Easy' },
                  { label: 'Moderate', value: 'Moderate' },
                  { label: 'Challenging', value: 'Challenging' },
                  { label: 'Expert', value: 'Expert' }
                ]}
                className="h-12 bg-accent/5 rounded-2xl"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Duration (Min)</label>
              <Input 
                type="number"
                value={formData.durationMinutes}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, durationMinutes: parseInt(e.target.value)})}
                className="h-12 bg-accent/5 rounded-2xl border-none shadow-none"
              />
            </div>

            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Bookable Status</label>
              <Select 
                value={formData.isBookable ? 'true' : 'false'}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, isBookable: e.target.value === 'true'})}
                options={[
                  { label: 'Active (Bookable)', value: 'true' },
                  { label: 'Inactive (Hidden)', value: 'false' },
                ]}
                className="h-12 bg-accent/5 rounded-2xl"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Descriptive Logistics</label>
              <textarea 
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, description: e.target.value})}
                className="flex min-h-[80px] w-full rounded-2xl bg-accent/5 px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all border-none resize-none"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Visual Anchor (URL)</label>
              <Input 
                value={formData.imageUrl}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, imageUrl: e.target.value})}
                className="h-12 bg-accent/5 rounded-2xl border-none shadow-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setIsDialogOpen(false)}
              className="flex-1 h-12 rounded-2xl font-black uppercase tracking-widest text-[9px]"
            >
              Abort
            </Button>
            <Button 
              type="submit" 
              className="flex-2 h-12 rounded-2xl font-black uppercase tracking-widest text-[9px] px-8"
            >
              {editingActivity ? 'Update Unit' : 'Secure Establishment'}
            </Button>
          </div>
        </form>
      </Dialog>

      {filtered.length === 0 && (
        <Card className="border-none bg-accent/5 rounded-[2rem] p-32 text-center flex flex-col items-center gap-4">
          <Zap className="h-16 w-16 text-muted-foreground/10" />
          <p className="text-muted-foreground font-black tracking-tight text-xl opacity-40">No activities found.</p>
        </Card>
      )}
    </div>
  );
}
