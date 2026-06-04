'use client';

import React, { useEffect, useState } from 'react';
import { adminService, State, Destination } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  MapPin, 
  Map, 
  Plus, 
  Layers,
  Search,
  Activity as ActivityIcon,
  Globe,
  Edit2,
  Trash2,
  Image as ImageIcon
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';

export default function AdminLocationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Dialog states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    stateId: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [destData, stateData] = await Promise.all([
        adminService.getDestinations(),
        adminService.getStates()
      ]);
      setDestinations(destData);
      setStates(stateData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenDialog = (dest?: Destination) => {
    if (dest) {
      setEditingDest(dest);
      setFormData({
        name: dest.name,
        description: dest.description || '',
        imageUrl: dest.imageUrl || '',
        stateId: dest.state.id
      });
    } else {
      setEditingDest(null);
      setFormData({
        name: '',
        description: '',
        imageUrl: '',
        stateId: states[0]?.id || ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingDest) {
        await adminService.updateDestination(editingDest.id, formData);
        toast.success('Destination updated');
      } else {
        await adminService.createDestination(formData);
        toast.success('Destination created');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This will delete all linked spots.')) return;
    try {
      await adminService.deleteDestination(id);
      toast.success('Destination deleted');
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const filtered = destinations.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.state.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && destinations.length === 0) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-accent/10 rounded-3xl" />)}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Geo <span className="text-primary">Management</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Control global destinations and regional state clusters.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
            <Input 
              placeholder="Search destinations..." 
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
            Add Destination
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((dest) => (
          <Card key={dest.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[2rem] overflow-hidden group border border-transparent hover:border-primary/10">
            <div className="relative h-40 w-full">
              <img 
                src={dest.imageUrl || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?q=80&w=800&auto=format&fit=crop'} 
                alt={dest.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              <div className="absolute top-4 right-4 flex gap-2">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleOpenDialog(dest)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-primary transition-all shadow-lg"
                 >
                    <Edit2 className="h-3.5 w-3.5" />
                 </Button>
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDelete(dest.id)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-destructive transition-all shadow-lg"
                 >
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>
              <div className="absolute bottom-4 left-6">
                 <div className="flex items-center gap-2 mb-1">
                    <Globe className="h-3 w-3 text-primary" />
                    <span className="text-[10px] font-black text-primary uppercase tracking-widst">{dest.state.name}</span>
                 </div>
                 <h3 className="text-white font-black text-xl tracking-tight leading-none">{dest.name}</h3>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                 <div className="flex items-center gap-2 text-muted-foreground/60">
                    <MapPin className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">{dest.spotCount} Operational Spots</span>
                 </div>
                 <Button variant="ghost" className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary transition-all">
                    <Layers className="h-4 w-4" />
                 </Button>
              </div>
              <div className="flex items-center gap-2 bg-black/5 rounded-2xl p-4">
                 <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                   <ActivityIcon className="h-5 w-5" />
                 </div>
                 <div className="flex flex-col gap-0.5">
                   <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">Active Status</span>
                   <span className="text-xs font-black">Online & Discoverable</span>
                 </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={editingDest ? 'Update Geo Module' : 'Establish New Destination'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Destination Identification</label>
              <Input 
                placeholder="e.g. Shillong, Tawang, Cherrapunji..." 
                value={formData.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, name: e.target.value})}
                required
                className="h-12 bg-accent/5 rounded-2xl border-none shadow-none"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">State Affiliation</label>
              <Select 
                value={formData.stateId}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, stateId: e.target.value})}
                options={states.map(s => ({ label: s.name, value: s.id }))}
                className="h-12 bg-accent/5 rounded-2xl"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Descriptive Analysis</label>
              <textarea 
                value={formData.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, description: e.target.value})}
                className="flex min-h-[100px] w-full rounded-2xl bg-accent/5 px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all border-none resize-none"
              />
            </div>

            <div className="col-span-2 grid gap-2">
              <div className="flex items-center gap-2 ml-1 mb-1">
                 <ImageIcon className="h-3 w-3 text-muted-foreground" />
                 <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Visual Asset URL</label>
              </div>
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
              Abort Operation
            </Button>
            <Button 
              type="submit" 
              className="flex-2 h-12 rounded-2xl font-black uppercase tracking-widest text-[9px] px-8"
            >
              {editingDest ? 'Confirm Refactor' : 'Deploy Destination'}
            </Button>
          </div>
        </form>
      </Dialog>

      {filtered.length === 0 && (
        <Card className="border-none bg-accent/5 rounded-[2rem] p-32 text-center flex flex-col items-center gap-4">
          <Map className="h-16 w-16 text-muted-foreground/10" />
          <p className="text-muted-foreground font-black tracking-tight text-xl opacity-40">No entries identified in this sector.</p>
        </Card>
      )}
    </div>
  );
}
