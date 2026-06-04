'use client';

import React, { useEffect, useState } from 'react';
import { adminService, TravelSpot, Destination, Zone } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  MapPin, 
  Map, 
  Plus, 
  Search,
  Activity as ActivityIcon,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Clock,
  Navigation,
  Tag,
  Users,
  Timer,
  Calendar,
  Layers,
  Star,
  Info,
  DollarSign,
  Bus,
  ShieldAlert,
  Lightbulb,
  Camera,
  ExternalLink,
  X
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export default function AdminSpotsPage() {
  const [spots, setSpots] = useState<TravelSpot[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSpot, setEditingSpot] = useState<TravelSpot | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    type: 'park',
    latitude: 0,
    longitude: 0,
    visitDurationMinutes: 60,
    recommendedVisitSlot: 'anytime',
    priorityScore: 5,
    openingTime: '09:00',
    closingTime: '18:00',
    closedDays: [] as string[],
    bestMonths: '',
    difficultyLevel: 'easy',
    walkingRequiredMinutes: 0,
    tags: [] as string[],
    suitableFor: [] as string[],
    entryFee: 0,
    travelTip: '',
    moneySavingTip: '',
    scamWarning: '',
    localTransportInfo: '',
    thumbnailUrl: '',
    galleryUrls: [] as string[],
    aiSummary: '',
    destinationId: '',
    zoneId: ''
  });

  const [newImageUrl, setNewImageUrl] = useState('');
  const [newTagText, setNewTagText] = useState('');
  const [newSuitableText, setNewSuitableText] = useState('');

  const SUGGESTION_TAGS = ['nature', 'trekking', 'waterfall', 'viewpoint', 'cave', 'market', 'lake', 'temple', 'park', 'adventure', 'offbeat', 'heritage', 'monuments', 'backpacking'];
  const SUGGESTION_SUITABLE = ['families', 'solo', 'couples', 'trekkers', 'nature lovers', 'adventure enthusiasts', 'kids', 'senior citizens'];

  const addTag = (tag: string) => {
    const cleaned = tag.trim().toLowerCase();
    if (cleaned && !formData.tags.includes(cleaned)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, cleaned]
      }));
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const addSuitable = (item: string) => {
    const cleaned = item.trim().toLowerCase();
    if (cleaned && !formData.suitableFor.includes(cleaned)) {
      setFormData(prev => ({
        ...prev,
        suitableFor: [...prev.suitableFor, cleaned]
      }));
    }
  };

  const removeSuitable = (item: string) => {
    setFormData(prev => ({
      ...prev,
      suitableFor: prev.suitableFor.filter(s => s !== item)
    }));
  };

  const addGalleryImage = () => {
    const url = newImageUrl.trim();
    if (url) {
      setFormData(prev => ({
        ...prev,
        galleryUrls: [...prev.galleryUrls, url]
      }));
      setNewImageUrl('');
      toast.success('Image added to gallery');
    }
  };

  const removeGalleryImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      galleryUrls: prev.galleryUrls.filter((_, i) => i !== index)
    }));
    toast.success('Image removed from gallery');
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [spotsData, destData] = await Promise.all([
        adminService.getAdminTravelSpots(),
        adminService.getDestinations()
      ]);
      setSpots(spotsData);
      setDestinations(destData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch zones when destination changes
  useEffect(() => {
    if (formData.destinationId) {
      adminService.getZones(formData.destinationId).then(setZones).catch(() => setZones([]));
    } else {
      setZones([]);
    }
  }, [formData.destinationId]);

  const handleOpenDialog = (spot?: TravelSpot) => {
    if (spot) {
      setEditingSpot(spot);
      setFormData({
        name: spot.name,
        slug: spot.slug || '',
        description: spot.description || '',
        type: spot.type || 'park',
        latitude: spot.latitude,
        longitude: spot.longitude,
        visitDurationMinutes: spot.visitDurationMinutes || 60,
        recommendedVisitSlot: spot.recommendedVisitSlot || 'anytime',
        priorityScore: spot.priorityScore || 5,
        openingTime: spot.openingTime || '09:00',
        closingTime: spot.closingTime || '18:00',
        closedDays: spot.closedDays || [],
        bestMonths: spot.bestMonths || '',
        difficultyLevel: spot.difficultyLevel || 'easy',
        walkingRequiredMinutes: spot.walkingRequiredMinutes || 0,
        tags: spot.tags || [],
        suitableFor: spot.suitableFor || [],
        entryFee: spot.entryFee || 0,
        travelTip: spot.travelTip || '',
        moneySavingTip: spot.moneySavingTip || '',
        scamWarning: spot.scamWarning || '',
        localTransportInfo: spot.localTransportInfo || '',
        thumbnailUrl: spot.thumbnailUrl || (spot as any).imageUrl || '',
        galleryUrls: spot.galleryUrls || [],
        aiSummary: spot.aiSummary || '',
        destinationId: spot.destinationId,
        zoneId: spot.zoneId || ''
      });
    } else {
      setEditingSpot(null);
      const defaultDest = destinations[0]?.id || '';
      setFormData({
        name: '',
        slug: '',
        description: '',
        type: 'park',
        latitude: 25.0,
        longitude: 91.0,
        visitDurationMinutes: 60,
        recommendedVisitSlot: 'anytime',
        priorityScore: 5,
        openingTime: '09:00',
        closingTime: '18:00',
        closedDays: [],
        bestMonths: '',
        difficultyLevel: 'easy',
        walkingRequiredMinutes: 0,
        tags: [],
        suitableFor: [],
        entryFee: 0,
        travelTip: '',
        moneySavingTip: '',
        scamWarning: '',
        localTransportInfo: '',
        thumbnailUrl: '',
        galleryUrls: [],
        aiSummary: '',
        destinationId: defaultDest,
        zoneId: ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        zoneId: formData.zoneId || null,
        description: formData.description || null,
        openingTime: formData.openingTime || null,
        closingTime: formData.closingTime || null,
        bestMonths: formData.bestMonths || null,
        travelTip: formData.travelTip || null,
        moneySavingTip: formData.moneySavingTip || null,
        scamWarning: formData.scamWarning || null,
        localTransportInfo: formData.localTransportInfo || null,
        thumbnailUrl: formData.thumbnailUrl || null,
        aiSummary: formData.aiSummary || null,
      };

      if (editingSpot) {
        await adminService.updateTravelSpot(editingSpot.id, payload);
        toast.success('Spot updated');
      } else {
        await adminService.createTravelSpot(payload);
        toast.success('Spot created');
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure? This will delete all linked activities.')) return;
    try {
      await adminService.deleteTravelSpot(id);
      toast.success('Spot deleted');
      fetchData();
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const filtered = spots.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.destination?.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && spots.length === 0) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-72 bg-accent/10 rounded-3xl" />)}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Travel <span className="text-primary">Spots</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Manage specific locations and points of interest for AI generation.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
            <Input 
              placeholder="Search spots..." 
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
            Establish Spot
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((spot) => (
          <Card key={spot.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[2rem] overflow-hidden group border border-transparent hover:border-primary/10">
            <div className="relative h-48 w-full">
              <img 
                src={spot.thumbnailUrl || 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=800&auto=format&fit=crop'} 
                alt={spot.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute top-4 right-4 flex gap-2">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleOpenDialog(spot)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-primary transition-all shadow-lg"
                 >
                    <Edit2 className="h-3.5 w-3.5" />
                 </Button>
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDelete(spot.id)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-destructive transition-all shadow-lg"
                 >
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>
              <div className="absolute top-4 left-4">
                <Badge className="bg-white/10 backdrop-blur-md text-white border-white/20 text-[8px] font-black tracking-widest uppercase">
                   {spot.type}
                </Badge>
              </div>
              <div className="absolute bottom-4 left-6">
                <Badge className="bg-primary/20 backdrop-blur-md text-primary border-primary/30 text-[8px] font-black tracking-widest uppercase mb-1.5">
                   {spot.destination?.name}
                </Badge>
                <h3 className="text-white font-black text-xl tracking-tight leading-none">{spot.name}</h3>
              </div>
            </div>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.1em] text-muted-foreground/60">
                <div className="flex items-center gap-2">
                    <Navigation className="h-3 w-3 text-primary" />
                    <span>{spot.latitude.toFixed(2)}, {spot.longitude.toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    <span>{spot.visitDurationMinutes}m</span>
                </div>
                <div className="flex items-center gap-2">
                    <Star className="h-3 w-3 text-amber-500" />
                    <span>P{spot.priorityScore}</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-black/5 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                   <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                     <ActivityIcon className="h-5 w-5" />
                   </div>
                   <div className="flex flex-col gap-0.5">
                     <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest">Modules</span>
                     <span className="text-xs font-black">{spot._count?.activities || 0} Activities</span>
                   </div>
                </div>
                <Button variant="ghost" className="h-9 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-primary/5 hover:text-primary transition-all">
                  Inspect
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
        title={editingSpot ? 'Refine Travel Spot' : 'Establish New Spot'}
        // Adjust dialog size for the long form
        className="max-w-4xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-10 py-4">
          {/* SECTION 1 — Basic Info */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Info className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 1 — Basic Info</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Spot Name</label>
                <Input 
                  placeholder="e.g. Nohkalikai Falls" 
                  value={formData.name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, name: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Slug (URL Friendly)</label>
                <Input 
                  placeholder="e.g. nohkalikai-falls" 
                  value={formData.slug}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, slug: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Destination</label>
                <Select 
                  value={formData.destinationId}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, destinationId: e.target.value, zoneId: ''})}
                  options={destinations.map(d => ({ label: d.name, value: d.id }))}
                  className="h-12 bg-accent/5 rounded-2xl"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Zone (Geographic Group)</label>
                <Select 
                  value={formData.zoneId}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, zoneId: e.target.value})}
                  options={[
                    { label: 'No Zone / Global', value: '' },
                    ...zones.map(z => ({ label: z.name, value: z.id }))
                  ]}
                  className="h-12 bg-accent/5 rounded-2xl"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Spot Type</label>
                <Select 
                  value={formData.type}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, type: e.target.value})}
                  options={[
                    { label: 'Waterfall', value: 'waterfall' },
                    { label: 'Viewpoint', value: 'viewpoint' },
                    { label: 'Cave', value: 'cave' },
                    { label: 'Market', value: 'market' },
                    { label: 'Lake', value: 'lake' },
                    { label: 'Village', value: 'village' },
                    { label: 'Museum', value: 'museum' },
                    { label: 'Trek', value: 'trek' },
                    { label: 'Temple', value: 'temple' },
                    { label: 'Park', value: 'park' }
                  ]}
                  className="h-12 bg-accent/5 rounded-2xl"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2 — Location */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Navigation className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 2 — Location</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Latitude</label>
                  {(formData.latitude < 8 || formData.latitude > 38) && (
                    <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">⚠️ Outside India</span>
                  )}
                </div>
                <Input 
                  type="number" step="0.000001"
                  value={formData.latitude}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, latitude: parseFloat(e.target.value) || 0})}
                  className="h-12 bg-accent/5 rounded-2xl border-none font-bold"
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Longitude</label>
                  {(formData.longitude < 68 || formData.longitude > 98) && (
                    <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest">⚠️ Outside India</span>
                  )}
                </div>
                <Input 
                  type="number" step="0.000001"
                  value={formData.longitude}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, longitude: parseFloat(e.target.value) || 0})}
                  className="h-12 bg-accent/5 rounded-2xl border-none font-bold"
                  required
                />
              </div>
            </div>
            <div className="flex justify-between items-center pt-2">
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${formData.latitude},${formData.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-1.5 hover:underline bg-primary/5 px-3.5 py-2 rounded-xl border border-primary/10 transition-all hover:scale-[1.01]"
              >
                <Navigation className="h-3 w-3" />
                Verify Coordinates on Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </section>

          {/* SECTION 3 — Visit Planning */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Timer className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 3 — Visit Planning</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Duration (Minutes)</label>
                <Input 
                  type="number"
                  value={formData.visitDurationMinutes}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, visitDurationMinutes: parseInt(e.target.value)})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Recommended Slot</label>
                <Select 
                  value={formData.recommendedVisitSlot}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, recommendedVisitSlot: e.target.value})}
                  options={[
                    { label: 'Morning', value: 'morning' },
                    { label: 'Afternoon', value: 'afternoon' },
                    { label: 'Evening', value: 'evening' },
                    { label: 'Anytime', value: 'anytime' }
                  ]}
                  className="h-12 bg-accent/5 rounded-2xl"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Priority (1-10)</label>
                <Input 
                  type="number" min="1" max="10"
                  value={formData.priorityScore}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, priorityScore: parseInt(e.target.value)})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
            </div>
          </section>

          {/* SECTION 4 — Time Constraints */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Calendar className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 4 — Time Constraints</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Opening Time</label>
                <Input 
                  type="time"
                  value={formData.openingTime}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, openingTime: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Closing Time</label>
                <Input 
                  type="time"
                  value={formData.closingTime}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, closingTime: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
              <div className="col-span-2 grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Best Months</label>
                <Input 
                  placeholder="e.g. October to April"
                  value={formData.bestMonths}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, bestMonths: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
            </div>
          </section>

          {/* SECTION 5 — Experience Details */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Star className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 5 — Experience Details</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Difficulty Level</label>
                <Select 
                  value={formData.difficultyLevel}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({...formData, difficultyLevel: e.target.value})}
                  options={[
                    { label: 'Easy', value: 'easy' },
                    { label: 'Moderate', value: 'moderate' },
                    { label: 'Hard', value: 'hard' }
                  ]}
                  className="h-12 bg-accent/5 rounded-2xl"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Walking Required (Min)</label>
                <Input 
                  type="number"
                  value={formData.walkingRequiredMinutes}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, walkingRequiredMinutes: parseInt(e.target.value) || 0})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>

              {/* Tag Editor */}
              <div className="col-span-1 md:col-span-2 grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Context Tags</label>
                <div className="flex flex-wrap gap-2 p-3 bg-accent/5 rounded-2xl min-h-[50px] items-center border border-dashed border-border/55">
                  {formData.tags.map(t => (
                    <Badge key={t} className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold rounded-xl px-2.5 py-1 flex items-center gap-1.5 hover:bg-primary/20 transition-all select-none">
                      {t}
                      <X className="h-3 w-3 cursor-pointer hover:scale-110" onClick={() => removeTag(t)} />
                    </Badge>
                  ))}
                  <input 
                    type="text"
                    placeholder={formData.tags.length === 0 ? "Type tag & press Enter..." : "Add tag..."}
                    value={newTagText}
                    onChange={(e) => setNewTagText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newTagText.trim()) {
                          addTag(newTagText);
                          setNewTagText('');
                        }
                      }
                    }}
                    className="flex-1 bg-transparent border-none text-xs outline-none p-1 placeholder:text-muted-foreground/30 font-medium"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[8px] font-black uppercase tracking-wider text-muted-foreground/60 mr-1.5">Quick Select:</span>
                  {SUGGESTION_TAGS.map(tag => {
                    const active = formData.tags.includes(tag);
                    return (
                      <button 
                        key={tag}
                        type="button"
                        onClick={() => active ? removeTag(tag) : addTag(tag)}
                        className={cn(
                          "text-[9px] font-bold px-2 py-1 rounded-lg border transition-all",
                          active 
                            ? "bg-primary text-white border-primary shadow-sm" 
                            : "bg-white text-muted-foreground border-border hover:bg-accent/5"
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Suitable For Editor */}
              <div className="col-span-1 md:col-span-2 grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Suitable For Groups</label>
                <div className="flex flex-wrap gap-2 p-3 bg-accent/5 rounded-2xl min-h-[50px] items-center border border-dashed border-border/55">
                  {formData.suitableFor.map(s => (
                    <Badge key={s} className="bg-blue-500/10 text-blue-600 border-blue-500/20 text-[10px] font-bold rounded-xl px-2.5 py-1 flex items-center gap-1.5 hover:bg-blue-500/20 transition-all select-none">
                      {s}
                      <X className="h-3 w-3 cursor-pointer hover:scale-110" onClick={() => removeSuitable(s)} />
                    </Badge>
                  ))}
                  <input 
                    type="text"
                    placeholder={formData.suitableFor.length === 0 ? "Type custom group & press Enter..." : "Add group..."}
                    value={newSuitableText}
                    onChange={(e) => setNewSuitableText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newSuitableText.trim()) {
                          addSuitable(newSuitableText);
                          setNewSuitableText('');
                        }
                      }
                    }}
                    className="flex-1 bg-transparent border-none text-xs outline-none p-1 placeholder:text-muted-foreground/30 font-medium"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[8px] font-black uppercase tracking-wider text-muted-foreground/60 mr-1.5">Quick Select:</span>
                  {SUGGESTION_SUITABLE.map(group => {
                    const active = formData.suitableFor.includes(group);
                    return (
                      <button 
                        key={group}
                        type="button"
                        onClick={() => active ? removeSuitable(group) : addSuitable(group)}
                        className={cn(
                          "text-[9px] font-bold px-2 py-1 rounded-lg border transition-all",
                          active 
                            ? "bg-blue-500 text-white border-blue-500 shadow-sm" 
                            : "bg-white text-muted-foreground border-border hover:bg-accent/5"
                        )}
                      >
                        {group}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6 — Travel Intelligence */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Lightbulb className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 6 — Travel Intelligence</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Entry Fee (INR)</label>
                <Input 
                  type="number"
                  value={formData.entryFee}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, entryFee: parseInt(e.target.value)})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Local Transport Info</label>
                <Input 
                  placeholder="e.g. Shared cabs from town..."
                  value={formData.localTransportInfo}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, localTransportInfo: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Travel Tip</label>
                <Textarea 
                   placeholder="Carry water and wear comfortable shoes..."
                   value={formData.travelTip}
                   onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, travelTip: e.target.value})}
                   className="bg-accent/5 rounded-2xl border-none min-h-[80px]"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Money Saving Tip</label>
                <Textarea 
                   placeholder="Avoid buying food at the main entrance..."
                   value={formData.moneySavingTip}
                   onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, moneySavingTip: e.target.value})}
                   className="bg-accent/5 rounded-2xl border-none min-h-[80px]"
                />
              </div>
              <div className="col-span-1 md:col-span-2 grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Scam Warning</label>
                <Input 
                  placeholder="Watch out for unauthorized guides at the gate..."
                  value={formData.scamWarning}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, scamWarning: e.target.value})}
                  className="h-12 bg-accent/5 rounded-2xl border-none font-bold text-destructive"
                />
              </div>
            </div>
          </section>

          {/* SECTION 7 — Media */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <Camera className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 7 — Media</h3>
            </div>
            <div className="space-y-6">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Thumbnail URL</label>
                <div className="flex gap-4 items-center">
                  <Input 
                    placeholder="https://images.unsplash.com/..."
                    value={formData.thumbnailUrl}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, thumbnailUrl: e.target.value})}
                    className="flex-1 h-12 bg-accent/5 rounded-2xl border-none"
                  />
                  {formData.thumbnailUrl && (
                    <div className="h-12 w-12 rounded-xl overflow-hidden border border-border shrink-0 bg-accent/5">
                      <img src={formData.thumbnailUrl} alt="Thumbnail preview" className="h-full w-full object-cover animate-in fade-in duration-200" />
                    </div>
                  )}
                </div>
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Visual Image Gallery URLs</label>
                
                {/* Media Gallery preview */}
                {formData.galleryUrls.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-accent/5 rounded-2xl border border-dashed border-border/60">
                    {formData.galleryUrls.map((url, idx) => (
                      <div key={idx} className="relative h-20 rounded-xl overflow-hidden group/img border border-border/50 shadow-sm bg-white">
                        <img src={url} alt={`Gallery item ${idx}`} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-black/60 rounded-lg text-white opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-rose-600 shadow"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 bg-accent/5 rounded-2xl border border-dashed border-border/60 text-center text-xs text-muted-foreground/45 italic font-medium">
                    No images in gallery. Paste a URL below to expand gallery.
                  </div>
                )}

                {/* Add image URL input */}
                <div className="flex gap-2">
                  <Input 
                    placeholder="Paste gallery image URL..."
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addGalleryImage();
                      }
                    }}
                    className="flex-1 h-12 bg-accent/5 rounded-2xl border-none text-xs"
                  />
                  <Button 
                    type="button" 
                    onClick={addGalleryImage}
                    variant="outline" 
                    className="bg-white rounded-2xl h-12 px-5 text-[9px] font-black uppercase tracking-widest"
                  >
                    Add Image
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 8 — AI Summary */}
          <section className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border/50">
              <div className="h-6 w-6 rounded bg-primary/10 flex items-center justify-center text-primary">
                <ActivityIcon className="h-3.5 w-3.5" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-widest">Section 8 — AI Summary</h3>
            </div>
            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Contextual Description for LLM</label>
              <Textarea 
                 placeholder="Structured description of the spot used by the AI itinerary generator..."
                 value={formData.aiSummary}
                 onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({...formData, aiSummary: e.target.value})}
                 className="bg-accent/5 rounded-2xl border-none min-h-[120px] font-mono text-xs"
              />
            </div>
          </section>

          <div className="flex gap-4 pt-6 border-t border-border/50">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDialogOpen(false)}
              className="flex-1 h-12 rounded-2xl font-black uppercase tracking-widest text-[10px]"
            >
              Cancel Update
            </Button>
            <Button 
              type="submit" 
              className="flex-[2] h-12 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20"
            >
              {editingSpot ? 'Confirm Refinement' : 'Initialize Spot'}
            </Button>
          </div>
        </form>
      </Dialog>

      {filtered.length === 0 && (
        <Card className="border-none bg-accent/5 rounded-[2rem] p-32 text-center flex flex-col items-center gap-4">
          <Map className="h-16 w-16 text-muted-foreground/10" />
          <p className="text-muted-foreground font-black tracking-tight text-xl opacity-40">No spots found matching your search.</p>
        </Card>
      )}
    </div>
  );
}
