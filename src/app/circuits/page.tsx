'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { adminService, Circuit } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Compass, 
  Plus, 
  Search,
  Edit2,
  Trash2,
  Copy,
  Clock,
  MapPin,
  TrendingUp,
  Coins,
  ArrowRight,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminCircuitsPage() {
  const [circuits, setCircuits] = useState<Circuit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCircuits = async () => {
    try {
      setLoading(true);
      const data = await adminService.getCircuits();
      setCircuits(data);
    } catch (error) {
      toast.error('Failed to fetch circuits');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCircuits();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this circuit? This will delete all linked stops and seasonal configurations.')) return;
    try {
      await adminService.deleteCircuit(id);
      toast.success('Circuit deleted successfully');
      fetchCircuits();
    } catch (error) {
      toast.error('Failed to delete circuit');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      toast.loading('Duplicating circuit...', { id: 'dup-loading' });
      await adminService.duplicateCircuit(id);
      toast.success('Circuit duplicated successfully', { id: 'dup-loading' });
      fetchCircuits();
    } catch (error) {
      toast.error('Failed to duplicate circuit', { id: 'dup-loading' });
    }
  };

  const filtered = circuits.filter(c => 
    c.circuitName.toLowerCase().includes(search.toLowerCase()) || 
    c.destinationState.toLowerCase().includes(search.toLowerCase()) ||
    (c.region && c.region.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading && circuits.length === 0) return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-96 bg-accent/10 rounded-3xl" />)}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-black tracking-tight">Travel <span className="text-primary">Circuits</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Design and orchestrate predefined backpacker routes and pathways.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
            <Input 
              placeholder="Search circuits..." 
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
              className="pl-11 h-12 bg-accent/5 border-none shadow-none"
            />
          </div>
          <Link href="/circuits/new">
            <Button className="h-12 px-6 font-black uppercase tracking-widest text-[10px] rounded-2xl">
              <Plus className="h-4 w-4 mr-2" />
              Establish Circuit
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {filtered.map((circuit) => (
          <Card key={circuit.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[2rem] overflow-hidden group border border-transparent hover:border-primary/10">
            <div className="relative h-56 w-full">
              <img 
                src={circuit.coverImage || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=800&auto=format&fit=crop'} 
                alt={circuit.circuitName} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              
              <div className="absolute top-4 right-4 flex gap-2">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDuplicate(circuit.id)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-emerald-500 hover:text-white transition-all shadow-lg"
                    title="Duplicate Circuit"
                 >
                    <Copy className="h-3.5 w-3.5" />
                 </Button>
                 <Link href={`/circuits/${circuit.id}/edit`}>
                   <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-primary hover:text-white transition-all shadow-lg"
                      title="Edit Circuit"
                   >
                      <Edit2 className="h-3.5 w-3.5" />
                   </Button>
                 </Link>
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => handleDelete(circuit.id)}
                    className="h-8 w-8 rounded-lg bg-white/10 backdrop-blur-md text-white hover:bg-destructive hover:text-white transition-all shadow-lg"
                    title="Delete Circuit"
                 >
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>

              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className={circuit.status === 'active' ? 'bg-emerald-500/80 text-white' : 'bg-rose-500/80 text-white'}>
                  {circuit.status === 'active' ? 'Active' : 'Draft'}
                </Badge>
                {circuit.isFeatured && (
                  <Badge className="bg-amber-500/80 text-white">
                    <Sparkles className="h-3 w-3 mr-1 fill-white/20" /> Featured
                  </Badge>
                )}
                {circuit.isTrending && (
                  <Badge className="bg-primary/80 text-white">
                    <TrendingUp className="h-3 w-3 mr-1" /> Trending
                  </Badge>
                )}
              </div>

              <div className="absolute bottom-4 left-6 right-6">
                <div className="flex gap-2 mb-1.5 flex-wrap">
                  <Badge className="bg-white/10 backdrop-blur-md text-white border-white/20 text-[8px] font-black tracking-widest uppercase">
                    {circuit.destinationState}
                  </Badge>
                  {circuit.region && (
                    <Badge className="bg-white/10 backdrop-blur-md text-white border-white/20 text-[8px] font-black tracking-widest uppercase">
                      {circuit.region}
                    </Badge>
                  )}
                  <Badge className="bg-primary/20 backdrop-blur-md text-primary border-primary/30 text-[8px] font-black tracking-widest uppercase">
                    {circuit.difficultyLevel}
                  </Badge>
                </div>
                <h3 className="text-white font-black text-2xl tracking-tight leading-none mb-1">{circuit.circuitName}</h3>
                <p className="text-white/60 text-xs truncate max-w-full font-medium">{circuit.description}</p>
              </div>
            </div>

            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-4 text-center py-2 bg-black/5 rounded-2xl">
                <div className="flex flex-col items-center justify-center border-r border-border/50">
                  <span className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest mb-1">Duration</span>
                  <div className="flex items-center gap-1.5 text-xs font-black text-foreground">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>{circuit.recommendedDuration} Days</span>
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center border-r border-border/50">
                  <span className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest mb-1">Est. Budget</span>
                  <div className="flex items-center gap-1.5 text-xs font-black text-foreground">
                    <Coins className="h-3.5 w-3.5 text-emerald-500" />
                    <span>₹{circuit.estimatedBudget?.toLocaleString() || 'N/A'}</span>
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <span className="text-[8px] font-black text-muted-foreground/50 uppercase tracking-widest mb-1">Score</span>
                  <div className="flex items-center gap-1.5 text-xs font-black text-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>{circuit.backpackerScore.toFixed(1)} / 10</span>
                  </div>
                </div>
              </div>

              {/* Stop Pathway Sequence */}
              <div className="space-y-2">
                <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-widest block">Pathway Sequence</span>
                {circuit.stops && circuit.stops.length > 0 ? (
                  <div className="flex items-center gap-2 overflow-x-auto py-2 pr-4 custom-scrollbar flex-wrap">
                    {circuit.stops.map((stop, index) => (
                      <React.Fragment key={stop.id || index}>
                        <div className="flex items-center gap-2 bg-white border border-border/50 rounded-xl px-3 py-1.5 shadow-sm group-hover:border-primary/20 transition-all">
                          <MapPin className="h-3 w-3 text-primary" />
                          <span className="text-xs font-black tracking-tight">{stop.destination?.name || 'Unknown Stop'}</span>
                          <Badge className="bg-accent/10 text-muted-foreground text-[8px] font-bold">
                            {stop.averageStayTime}
                          </Badge>
                        </div>
                        {index < (circuit.stops?.length || 0) - 1 && (
                          <ArrowRight className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-rose-500/5 border border-rose-500/10 rounded-2xl text-rose-600">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-bold">No stops established for this circuit. Add stops to enable planning.</span>
                  </div>
                )}
              </div>

              {/* Tags and Seasonal Indicator */}
              <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[10px] font-medium text-muted-foreground/50">
                <div className="flex items-center gap-1 flex-wrap max-w-[70%]">
                  {circuit.tags.slice(0, 3).map(t => (
                    <span key={t} className="bg-black/5 hover:bg-black/10 transition-colors text-muted-foreground font-black px-2 py-0.5 rounded-md uppercase tracking-wider text-[8px]">
                      #{t}
                    </span>
                  ))}
                  {circuit.tags.length > 3 && (
                    <span className="text-[8px] font-black text-muted-foreground/30">+{circuit.tags.length - 3} MORE</span>
                  )}
                </div>
                {circuit.bestSeason && (
                  <div className="flex items-center gap-1">
                    <Compass className="h-3 w-3 text-primary animate-pulse" />
                    <span className="font-bold uppercase tracking-wider text-[8px]">BEST: {circuit.bestSeason}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <Card className="border-none bg-accent/5 rounded-[2rem] p-32 text-center flex flex-col items-center gap-4">
          <Compass className="h-16 w-16 text-muted-foreground/10" />
          <p className="text-muted-foreground font-black tracking-tight text-xl opacity-40">No backpacking circuits found matching your search.</p>
        </Card>
      )}
    </div>
  );
}
