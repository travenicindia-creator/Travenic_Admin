'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { adminService, Destination, CircuitStop, SeasonalInfo } from '@/services/admin.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { 
  Compass, 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  MoveUp, 
  MoveDown,
  Info,
  Calendar,
  MapPin,
  TrendingUp,
  Coins,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  GripVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function EditCircuitPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    circuitName: '',
    slug: '',
    description: '',
    destinationState: '',
    region: '',
    tags: [] as string[],
    tagsInput: '',
    difficultyLevel: 'moderate',
    estimatedBudget: '',
    recommendedDuration: '3',
    bestSeason: '',
    backpackerScore: '8.0',
    coverImage: '',
    status: 'active',
    isFeatured: false,
    isTrending: false,
    stops: [] as Omit<CircuitStop, 'id'>[],
    seasonalInfos: [] as SeasonalInfo[]
  });

  // Fetch all destinations and active circuit details
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setFetching(true);
        const [dests, circuit] = await Promise.all([
          adminService.getDestinations(),
          adminService.getCircuitById(id)
        ]);
        
        setDestinations(dests);

        if (circuit) {
          setFormData({
            circuitName: circuit.circuitName || '',
            slug: circuit.slug || '',
            description: circuit.description || '',
            destinationState: circuit.destinationState || '',
            region: circuit.region || '',
            tags: circuit.tags || [],
            tagsInput: (circuit.tags || []).join(', '),
            difficultyLevel: circuit.difficultyLevel || 'moderate',
            estimatedBudget: circuit.estimatedBudget !== null && circuit.estimatedBudget !== undefined ? circuit.estimatedBudget.toString() : '',
            recommendedDuration: (circuit.recommendedDuration || 3).toString(),
            bestSeason: circuit.bestSeason || '',
            backpackerScore: (circuit.backpackerScore || 8.0).toString(),
            coverImage: circuit.coverImage || '',
            status: circuit.status || 'active',
            isFeatured: !!circuit.isFeatured,
            isTrending: !!circuit.isTrending,
            stops: (circuit.stops || []).map(s => ({
              stopOrder: s.stopOrder,
              destinationId: s.destinationId,
              averageStayTime: s.averageStayTime,
              travelTimeToNextStop: s.travelTimeToNextStop,
              transportOptions: s.transportOptions || [],
              weatherSensitivity: s.weatherSensitivity || '',
              recommendedActivities: s.recommendedActivities || []
            })),
            seasonalInfos: (circuit.seasonalInfos || []).map(si => ({
              season: si.season,
              status: si.status,
              warningNote: si.warningNote || '',
              tips: si.tips || []
            }))
          });
        }
      } catch (error) {
        toast.error('Failed to load circuit data.');
      } finally {
        setFetching(false);
      }
    };
    
    if (id) {
      loadInitialData();
    }
  }, [id]);

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const generatedSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    
    setFormData(prev => ({
      ...prev,
      circuitName: name,
      slug: generatedSlug
    }));
  };

  // Add a new empty stop
  const addStop = () => {
    if (destinations.length === 0) {
      toast.warning('Please wait for destinations to load.');
      return;
    }

    const newStop: Omit<CircuitStop, 'id'> = {
      stopOrder: formData.stops.length + 1,
      destinationId: destinations[0]?.id || '',
      averageStayTime: '1 day',
      travelTimeToNextStop: 120,
      transportOptions: ['bus', 'shared taxi'],
      weatherSensitivity: '',
      recommendedActivities: []
    };

    setFormData(prev => ({
      ...prev,
      stops: [...prev.stops, newStop]
    }));
  };

  // Remove a stop and recalculate stopOrder
  const removeStop = (index: number) => {
    const reorderedStops = formData.stops
      .filter((_, i) => i !== index)
      .map((stop, i) => ({ ...stop, stopOrder: i + 1 }));

    setFormData(prev => ({
      ...prev,
      stops: reorderedStops
    }));
  };

  // Update specific stop fields
  const updateStopField = (index: number, field: keyof Omit<CircuitStop, 'id'>, value: any) => {
    const updatedStops = [...formData.stops];
    updatedStops[index] = {
      ...updatedStops[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      stops: updatedStops
    }));
  };

  // HTML5 Drag and Drop for Stop Sequence reordering
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const reorderedStops = [...formData.stops];
    const [movedStop] = reorderedStops.splice(sourceIndex, 1);
    reorderedStops.splice(targetIndex, 0, movedStop);

    // Recalculate order numbers
    const finalStops = reorderedStops.map((stop, i) => ({ ...stop, stopOrder: i + 1 }));

    setFormData(prev => ({
      ...prev,
      stops: finalStops
    }));
    toast.success('Sequence reordered');
  };

  // Reorder stop manually via buttons
  const moveStop = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === formData.stops.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const reorderedStops = [...formData.stops];
    const temp = reorderedStops[index];
    reorderedStops[index] = reorderedStops[targetIndex];
    reorderedStops[targetIndex] = temp;

    // Recalculate order numbers
    const finalStops = reorderedStops.map((stop, i) => ({ ...stop, stopOrder: i + 1 }));

    setFormData(prev => ({
      ...prev,
      stops: finalStops
    }));
  };

  // Add Seasonal configuration
  const addSeasonalInfo = () => {
    const newInfo: SeasonalInfo = {
      season: 'summer',
      status: 'ideal',
      warningNote: '',
      tips: []
    };
    setFormData(prev => ({
      ...prev,
      seasonalInfos: [...prev.seasonalInfos, newInfo]
    }));
  };

  // Remove Seasonal config
  const removeSeasonalInfo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      seasonalInfos: prev.seasonalInfos.filter((_, i) => i !== index)
    }));
  };

  // Update specific seasonal config fields
  const updateSeasonalField = (index: number, field: keyof SeasonalInfo, value: any) => {
    const updatedInfos = [...formData.seasonalInfos];
    updatedInfos[index] = {
      ...updatedInfos[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      seasonalInfos: updatedInfos
    }));
  };

  const calculateTotalBudget = () => {
    let totalDays = 0;
    formData.stops.forEach(stop => {
      const match = (stop.averageStayTime || '').match(/([\d.]+)/);
      totalDays += match ? parseFloat(match[1]) : 1;
    });

    const lodgingCost = totalDays * 1200;
    const activitiesCost = totalDays * 800;
    const transportCost = Math.max(0, formData.stops.length - 1) * 600;
    return Math.round(lodgingCost + activitiesCost + transportCost);
  };

  const calculatedBudget = calculateTotalBudget();

  const applyCalculatedBudget = () => {
    setFormData(prev => ({
      ...prev,
      estimatedBudget: calculatedBudget.toString()
    }));
    toast.success('Calculated budget applied!');
  };

  // Submit form updates
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.circuitName || !formData.slug || !formData.destinationState) {
      toast.error('Please fill in all required fields (Name, Slug, Origin State).');
      return;
    }

    if (formData.stops.length < 2) {
      toast.warning('A circuit requires at least 2 stops.');
      return;
    }

    try {
      setLoading(true);
      
      const tags = formData.tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t !== '');

      const payload = {
        circuitName: formData.circuitName,
        slug: formData.slug,
        description: formData.description || null,
        destinationState: formData.destinationState,
        region: formData.region || null,
        tags: tags,
        difficultyLevel: formData.difficultyLevel,
        estimatedBudget: formData.estimatedBudget ? parseFloat(formData.estimatedBudget) : null,
        recommendedDuration: parseInt(formData.recommendedDuration) || 3,
        bestSeason: formData.bestSeason || null,
        backpackerScore: parseFloat(formData.backpackerScore) || 8.0,
        coverImage: formData.coverImage || null,
        status: formData.status,
        isFeatured: formData.isFeatured,
        isTrending: formData.isTrending,
        stops: formData.stops,
        seasonalInfos: formData.seasonalInfos
      };

      await adminService.updateCircuit(id, payload);
      toast.success('Backpacker circuit updated successfully!');
      router.push('/circuits');
    } catch (error: any) {
      const errMsg = error.response?.data?.message || 'Failed to update circuit.';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="space-y-6 animate-pulse max-w-5xl mx-auto py-12">
      <div className="h-10 w-48 bg-accent/20 rounded-lg mb-8" />
      <div className="h-64 bg-accent/20 rounded-[2rem]" />
      <div className="h-64 bg-accent/20 rounded-[2rem]" />
    </div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push('/circuits')}
            className="h-10 w-10 rounded-2xl bg-accent/5 hover:bg-accent/10 text-muted-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Operations Wizard</span>
            <h1 className="text-2xl font-black tracking-tight">Refine <span className="text-primary">Circuit Configuration</span></h1>
          </div>
        </div>
        <Button 
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="h-12 px-6 font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-lg shadow-primary/20"
        >
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Refining...' : 'Confirm Refinement'}
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1 — Basic Settings */}
        <Card className="border-none bg-accent/5 shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-black/[0.02] px-8 py-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Info className="h-4 w-4" />
              </div>
              <CardTitle className="text-sm font-black uppercase tracking-widest text-foreground">
                Section 1 — Circuit Settings
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Circuit Name *</label>
              <Input 
                placeholder="e.g. Meghalaya Highlands Circuit" 
                value={formData.circuitName}
                onChange={handleNameChange}
                className="h-12 bg-white rounded-2xl border-border/50"
                required
              />
            </div>
            <div className="grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Slug (URL Route) *</label>
              <Input 
                placeholder="e.g. meghalaya-highlands-circuit" 
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                className="h-12 bg-white rounded-2xl border-border/50"
                required
              />
            </div>
            <div className="col-span-1 md:col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Short Description</label>
              <Textarea 
                placeholder="Backpacker focused route mapping deep gorges, living root bridges, and high-altitude trails..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="bg-white rounded-2xl border-border/50 min-h-[80px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Origin State *</label>
                <Input 
                  placeholder="e.g. Meghalaya" 
                  value={formData.destinationState}
                  onChange={(e) => setFormData(prev => ({ ...prev, destinationState: e.target.value }))}
                  className="h-12 bg-white rounded-2xl border-border/50"
                  required
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Geographic Region</label>
                <Input 
                  placeholder="e.g. Northeast" 
                  value={formData.region}
                  onChange={(e) => setFormData(prev => ({ ...prev, region: e.target.value }))}
                  className="h-12 bg-white rounded-2xl border-border/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Estimated Budget (INR)</label>
                <div className="flex gap-2">
                  <Input 
                    type="number"
                    placeholder="e.g. 15000" 
                    value={formData.estimatedBudget}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedBudget: e.target.value }))}
                    className="h-12 bg-white rounded-2xl border-border/50 flex-1"
                  />
                  {calculatedBudget > 0 && (
                    <Button 
                      type="button"
                      onClick={applyCalculatedBudget}
                      variant="outline"
                      className="h-12 rounded-2xl px-4 text-[9px] font-black uppercase tracking-widest bg-primary/5 hover:bg-primary/10 text-primary border-primary/20 shrink-0"
                      title={`Lodging: ₹${(calculatedBudget * 0.45).toFixed(0)}, Activities: ₹${(calculatedBudget * 0.35).toFixed(0)}, Transport: ₹${(calculatedBudget * 0.2).toFixed(0)}`}
                    >
                      Use Calculated (₹{calculatedBudget.toLocaleString()})
                    </Button>
                  )}
                </div>
                <span className="text-[8px] text-muted-foreground/60 font-semibold ml-1">
                  💡 Dynamic estimate based on stays & stops. Hover button for cost breakdown.
                </span>
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Stay Duration (Days)</label>
                <Input 
                  type="number"
                  placeholder="e.g. 7" 
                  value={formData.recommendedDuration}
                  onChange={(e) => setFormData(prev => ({ ...prev, recommendedDuration: e.target.value }))}
                  className="h-12 bg-white rounded-2xl border-border/50"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Difficulty Level</label>
                <Select 
                  value={formData.difficultyLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, difficultyLevel: e.target.value }))}
                  options={[
                    { label: 'Easy', value: 'easy' },
                    { label: 'Moderate', value: 'moderate' },
                    { label: 'Difficult', value: 'difficult' }
                  ]}
                  className="h-12 bg-white rounded-2xl"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Backpacker Score (1-10)</label>
                <Input 
                  type="number" step="0.1" min="1" max="10"
                  value={formData.backpackerScore}
                  onChange={(e) => setFormData(prev => ({ ...prev, backpackerScore: e.target.value }))}
                  className="h-12 bg-white rounded-2xl border-border/50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Best Season to Visit</label>
                <Input 
                  placeholder="e.g. October to May" 
                  value={formData.bestSeason}
                  onChange={(e) => setFormData(prev => ({ ...prev, bestSeason: e.target.value }))}
                  className="h-12 bg-white rounded-2xl border-border/50"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Status</label>
                <Select 
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  options={[
                    { label: 'Active & Public', value: 'active' },
                    { label: 'Draft Mode', value: 'inactive' }
                  ]}
                  className="h-12 bg-white rounded-2xl"
                />
              </div>
            </div>
            <div className="col-span-1 md:col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Cover Image URL</label>
              <Input 
                placeholder="https://images.unsplash.com/..." 
                value={formData.coverImage}
                onChange={(e) => setFormData(prev => ({ ...prev, coverImage: e.target.value }))}
                className="h-12 bg-white rounded-2xl border-border/50"
              />
            </div>
            <div className="col-span-1 md:col-span-2 grid gap-2">
              <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tags (Comma separated)</label>
              <Input 
                placeholder="backpacking, nature, high-altitude, offbeat..." 
                value={formData.tagsInput}
                onChange={(e) => setFormData(prev => ({ ...prev, tagsInput: e.target.value }))}
                className="h-12 bg-white rounded-2xl border-border/50"
              />
            </div>
            <div className="col-span-1 md:col-span-2 flex gap-8 py-2 border-t border-border/20 mt-4">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                  className="h-5 w-5 rounded-lg border-border/50 accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-black uppercase tracking-wider text-foreground">Featured Circuit</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Highlight this layout inside the itinerary wizard.</span>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={formData.isTrending}
                  onChange={(e) => setFormData(prev => ({ ...prev, isTrending: e.target.checked }))}
                  className="h-5 w-5 rounded-lg border-border/50 accent-primary"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-black uppercase tracking-wider text-foreground">Trending Option</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Display with a premium "trending" label.</span>
                </div>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Section 2 — Pathway Stops Sequencer */}
        <Card className="border-none bg-accent/5 shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-black/[0.02] px-8 py-6 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-foreground">
                  Section 2 — Stops Sequence
                </CardTitle>
                <span className="text-[10px] font-medium text-muted-foreground/60">Drag stops to reorder sequence or use movement controls.</span>
              </div>
            </div>
            <Button 
              type="button" 
              onClick={addStop} 
              variant="outline" 
              className="bg-white rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Route Stop
            </Button>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            {formData.stops.length === 0 ? (
              <div className="text-center p-12 border-2 border-dashed border-border/50 rounded-[2rem] bg-white/50 flex flex-col items-center gap-4">
                <MapPin className="h-10 w-10 text-muted-foreground/20" />
                <div>
                  <p className="text-sm font-black text-foreground">No stops established yet</p>
                  <p className="text-xs text-muted-foreground font-medium mt-1">Configure at least 2 stops along this route to construct the circuit.</p>
                </div>
                <Button type="button" onClick={addStop} className="h-10 px-5 rounded-xl text-[10px] font-black uppercase tracking-widest">
                  <Plus className="h-4 w-4 mr-1" /> Add First Stop
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.stops.map((stop, index) => (
                  <div 
                    key={index}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    className="flex flex-col md:flex-row gap-4 p-5 bg-white border border-border/30 hover:border-primary/20 rounded-[1.5rem] shadow-sm relative group/item transition-all"
                  >
                    {/* Visual drag handle & order */}
                    <div className="flex items-center md:flex-col justify-between md:justify-center shrink-0 gap-3 pr-4 md:border-r border-border/30">
                      <div className="flex items-center gap-2">
                        <div className="cursor-grab active:cursor-grabbing p-1.5 hover:bg-accent/5 rounded-lg text-muted-foreground/40 hover:text-foreground shrink-0 hidden md:block">
                          <GripVertical className="h-5 w-5" />
                        </div>
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-black text-xs text-primary">
                          {stop.stopOrder}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => moveStop(index, 'up')}
                          disabled={index === 0}
                          className="h-8 w-8 rounded-lg hover:bg-accent/10 disabled:opacity-20"
                        >
                          <MoveUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => moveStop(index, 'down')}
                          disabled={index === formData.stops.length - 1}
                          className="h-8 w-8 rounded-lg hover:bg-accent/10 disabled:opacity-20"
                        >
                          <MoveDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Inputs */}
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Select Destination Spot *</label>
                        <Select 
                          value={stop.destinationId}
                          onChange={(e) => updateStopField(index, 'destinationId', e.target.value)}
                          options={destinations.map(d => ({ label: d.name, value: d.id }))}
                          className="h-10 bg-accent/5 rounded-xl"
                          required
                        />
                      </div>
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Recommended Stay Time *</label>
                        <Input 
                          placeholder="e.g. 2 days, 1.5 days" 
                          value={stop.averageStayTime}
                          onChange={(e) => updateStopField(index, 'averageStayTime', e.target.value)}
                          className="h-10 bg-accent/5 rounded-xl border-none font-bold"
                          required
                        />
                      </div>
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Travel time to next stop (mins)</label>
                        <Input 
                          type="number"
                          placeholder="e.g. 180 (leave 0 if last)" 
                          value={stop.travelTimeToNextStop}
                          onChange={(e) => updateStopField(index, 'travelTimeToNextStop', parseInt(e.target.value) || 0)}
                          className="h-10 bg-accent/5 rounded-xl border-none"
                        />
                      </div>
                      <div className="grid gap-1 sm:col-span-2">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Transport options to next stop (Comma separated)</label>
                        <Input 
                          placeholder="e.g. Shared Taxi, local bus, private cab" 
                          value={stop.transportOptions.join(', ')}
                          onChange={(e) => updateStopField(index, 'transportOptions', e.target.value.split(',').map(x => x.trim()).filter(x => x !== ''))}
                          className="h-10 bg-accent/5 rounded-xl border-none"
                        />
                      </div>
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Weather Warnings / Sensitivity</label>
                        <Input 
                          placeholder="e.g. Landslide prone in heavy rain" 
                          value={stop.weatherSensitivity || ''}
                          onChange={(e) => updateStopField(index, 'weatherSensitivity', e.target.value || null)}
                          className="h-10 bg-accent/5 rounded-xl border-none text-rose-500 font-bold"
                        />
                      </div>
                      <div className="grid gap-1 sm:col-span-3">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Recommended Activities (Comma separated)</label>
                        <Textarea 
                          placeholder="trekking, rafting, visit botanical garden, explore markets..." 
                          value={stop.recommendedActivities.join(', ')}
                          onChange={(e) => updateStopField(index, 'recommendedActivities', e.target.value.split(',').map(x => x.trim()).filter(x => x !== ''))}
                          className="bg-accent/5 rounded-xl border-none min-h-[50px]"
                        />
                      </div>
                    </div>

                    {/* Delete stop */}
                    <div className="flex items-center justify-end shrink-0 pl-2">
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => removeStop(index)}
                        className="h-10 w-10 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                        title="Delete stop"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Section 3 — Seasonal configurations */}
        <Card className="border-none bg-accent/5 shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-black/[0.02] px-8 py-6 flex flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="flex flex-col">
                <CardTitle className="text-sm font-black uppercase tracking-widest text-foreground">
                  Section 3 — Seasonal Advisories
                </CardTitle>
                <span className="text-[10px] font-medium text-muted-foreground/60">Define conditions, alerts, and instructions for specific seasons.</span>
              </div>
            </div>
            <Button 
              type="button" 
              onClick={addSeasonalInfo} 
              variant="outline" 
              className="bg-white rounded-xl h-10 px-4 text-[10px] font-black uppercase tracking-widest"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Advisory
            </Button>
          </CardHeader>
          <CardContent className="p-8 space-y-4">
            {formData.seasonalInfos.length === 0 ? (
              <div className="text-center p-8 bg-white/40 border border-dashed border-border/50 rounded-2xl text-muted-foreground/60 text-xs italic font-medium">
                No custom seasonal configurations added. Standard AI routing defaults apply.
              </div>
            ) : (
              <div className="space-y-4">
                {formData.seasonalInfos.map((info, index) => (
                  <div 
                    key={index} 
                    className={cn(
                      "p-5 bg-white border rounded-2xl relative space-y-4 shadow-sm transition-all duration-300",
                      info.status === 'ideal' ? 'border-emerald-500/30 bg-emerald-500/[0.01]' :
                      info.status === 'caution' ? 'border-amber-500/30 bg-amber-500/[0.01]' :
                      info.status === 'closed' ? 'border-rose-500/30 bg-rose-500/[0.01]' : 'border-border/30'
                    )}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Select Season</label>
                        <Select 
                          value={info.season}
                          onChange={(e) => updateSeasonalField(index, 'season', e.target.value)}
                          options={[
                            { label: 'Summer', value: 'summer' },
                            { label: 'Monsoon', value: 'monsoon' },
                            { label: 'Winter', value: 'winter' },
                            { label: 'Autumn', value: 'autumn' },
                            { label: 'Spring', value: 'spring' }
                          ]}
                          className="h-10 bg-accent/5 rounded-xl"
                        />
                      </div>
                      <div className="grid gap-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Travel Status</label>
                        <Select 
                          value={info.status}
                          onChange={(e) => updateSeasonalField(index, 'status', e.target.value)}
                          options={[
                            { label: 'Ideal (Highly Recommended)', value: 'ideal' },
                            { label: 'Caution (Advisory Notes)', value: 'caution' },
                            { label: 'Closed (Route Suspended)', value: 'closed' }
                          ]}
                          className="h-10 bg-accent/5 rounded-xl font-bold"
                        />
                      </div>
                      <div className="flex items-end justify-end">
                        <Button 
                          type="button" 
                          variant="ghost" 
                          onClick={() => removeSeasonalInfo(index)}
                          className="h-10 px-4 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive text-[9px] font-black uppercase tracking-widest"
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete Advisory
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-1">
                      <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Warning Note (Displayed in red/yellow banner)</label>
                      <Input 
                        placeholder="e.g. Torrential rainfall blocks Cherrapunji route. Treks fully suspended." 
                        value={info.warningNote || ''}
                        onChange={(e) => updateSeasonalField(index, 'warningNote', e.target.value || null)}
                        className={cn(
                          "h-10 bg-accent/5 rounded-xl border-none font-bold",
                          info.status === 'caution' ? 'text-amber-600' : info.status === 'closed' ? 'text-rose-600' : 'text-foreground'
                        )}
                      />
                      <div className="flex gap-1.5 flex-wrap items-center mt-1">
                        <span className="text-[7.5px] font-black uppercase text-muted-foreground/60 mr-1.5">Presets:</span>
                        <button 
                          type="button"
                          onClick={() => updateSeasonalField(index, 'warningNote', 'Torrential downpours cause landslide risks. Backpacker routes suspended.')}
                          className="text-[7.5px] font-bold px-2 py-0.5 rounded border border-border bg-white text-muted-foreground hover:bg-accent/5"
                        >
                          Monsoon Landslide
                        </button>
                        <button 
                          type="button"
                          onClick={() => updateSeasonalField(index, 'warningNote', 'High altitude temperature dips below 0°C. Heavy winter gear required.')}
                          className="text-[7.5px] font-bold px-2 py-0.5 rounded border border-border bg-white text-muted-foreground hover:bg-accent/5"
                        >
                          Winter Freeze
                        </button>
                        <button 
                          type="button"
                          onClick={() => updateSeasonalField(index, 'warningNote', 'Humidity peaks during midday. Stay hydrated and pack sunblock.')}
                          className="text-[7.5px] font-bold px-2 py-0.5 rounded border border-border bg-white text-muted-foreground hover:bg-accent/5"
                        >
                          Summer Heat
                        </button>
                      </div>
                    </div>
                    <div className="grid gap-1">
                      <label className="text-[8px] font-black uppercase tracking-wider text-muted-foreground">Seasonal Travel Tips (Comma separated)</label>
                      <Textarea 
                        placeholder="Pack raincoats, bring thermal innerwear, rent umbrellas, hire sturdy hiking boots..." 
                        value={info.tips.join(', ')}
                        onChange={(e) => updateSeasonalField(index, 'tips', e.target.value.split(',').map(x => x.trim()).filter(x => x !== ''))}
                        className="bg-accent/5 rounded-xl border-none min-h-[50px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Panel */}
        <div className="flex gap-4 pt-6 border-t border-border/50 justify-end">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => router.push('/circuits')}
            className="h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-[10px]"
          >
            Cancel Refinement
          </Button>
          <Button 
            type="submit" 
            disabled={loading}
            className="h-12 px-8 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20"
          >
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Refining...' : 'Confirm Refinement'}
          </Button>
        </div>
      </form>
    </div>
  );
}
