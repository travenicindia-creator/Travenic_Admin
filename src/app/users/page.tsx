'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminUser } from '@/services/admin.service';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  User as UserIcon, 
  Mail, 
  Shield, 
  Calendar,
  CheckCircle,
  XCircle,
  Search,
  Edit2,
  Check,
  X as CloseIcon,
  Sparkles,
  Dna,
  RefreshCw,
  Copy,
  MapPin,
  Compass,
  Flame,
  TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<{ role: string; plan: string; extraItinerarySlots: number }>({ 
    role: 'TRAVELER', 
    plan: 'FREE',
    extraItinerarySlots: 0
  });
  
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserName, setSelectedUserName] = useState<string | null>(null);
  const [isDnaOpen, setIsDnaOpen] = useState(false);
  const [dnaData, setDnaData] = useState<any>(null);
  const [dnaLoading, setDnaLoading] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchUserDNA = async (userId: string, forceRecalculate = false) => {
    setDnaLoading(true);
    try {
      const data = await adminService.getUserDNA(userId, forceRecalculate);
      setDnaData(data);
    } catch (error) {
      toast.error('Failed to load traveler DNA profile');
    } finally {
      setDnaLoading(false);
    }
  };

  const handleRecalculate = async (userId: string) => {
    setRecalculating(true);
    try {
      const data = await adminService.recalculateUserDNA(userId);
      setDnaData(data);
      toast.success('Traveler DNA recalculated successfully!');
    } catch (error) {
      toast.error('Failed to recalculate traveler DNA');
    } finally {
      setRecalculating(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await adminService.getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = (user: AdminUser) => {
    setEditingId(user.id);
    setEditData({ 
      role: user.role, 
      plan: user.role === 'ADMIN' ? 'PRO' : user.plan,
      extraItinerarySlots: user.extraItinerarySlots || 0
    });
  };

  const handleSave = async (userId: string) => {
    try {
      await adminService.updateUser(userId, editData);
      toast.success('User updated successfully');
      setEditingId(null);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const filteredUsers = (Array.isArray(users) ? users : []).filter(user => 
    user.fullName.toLowerCase().includes(search.toLowerCase()) || 
    user.email.toLowerCase().includes(search.toLowerCase())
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
            <h1 className="text-3xl font-black tracking-tight">Active <span className="text-primary">Auditing</span></h1>
            <p className="text-muted-foreground text-sm font-medium">Verify credentials and oversee subscription hierarchies.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
          <Input 
            placeholder="Search users..." 
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="pl-11 h-12 bg-accent/5 border-none shadow-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-[1.5rem] overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-500">
                    <UserIcon className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight">{user.fullName}</h3>
                    <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
                      <Mail className="h-3 w-3" />
                      {user.email}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:flex items-center gap-4 md:gap-8">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Authority</span>
                    {editingId === user.id ? (
                      <Select
                        value={editData.role}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditData({ ...editData, role: e.target.value })}
                        options={[
                          { label: 'Traveler', value: 'TRAVELER' },
                          { label: 'Admin', value: 'ADMIN' },
                        ]}
                        className="h-8 bg-black/10 rounded-lg text-[10px]"
                      />
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Shield className={cn("h-3 w-3", user.role === 'ADMIN' ? "text-primary" : "text-muted-foreground")} />
                        <span className="text-xs font-black">{user.role}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Tier Status</span>
                    {editingId === user.id ? (
                      <div className="flex flex-col gap-2">
                        <Select
                          value={editData.plan}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEditData({ ...editData, plan: e.target.value })}
                          options={[
                            { label: 'Free', value: 'FREE' },
                            { label: 'Pro', value: 'PRO' },
                          ]}
                          className="h-8 bg-black/10 rounded-lg text-[10px]"
                        />
                        <div className="flex items-center gap-2">
                           <span className="text-[8px] font-black uppercase text-muted-foreground">Slots:</span>
                           <Input 
                              type="number"
                              value={editData.extraItinerarySlots}
                              onChange={(e) => setEditData({ ...editData, extraItinerarySlots: parseInt(e.target.value) })}
                              className="h-7 w-16 text-[10px] bg-black/10 border-none"
                           />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        <Badge className={cn(
                          "text-[9px] font-black px-2 py-0.5 rounded-md w-fit",
                          user.plan === 'PRO' ? "bg-primary/20 text-primary border-primary/20" : "bg-muted text-muted-foreground border-transparent"
                        )}>
                          {user.plan || 'FREE'}
                        </Badge>
                        <span className="text-[9px] font-black text-muted-foreground/60">
                          {user.activeTripCount} / {user.plan === 'PRO' ? '∞' : (1 + (user.extraItinerarySlots || 0))} Trips
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">AI Usage</span>
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3 text-primary" />
                      <span className="text-xs font-black">{user.aiGenerationsCount || 0} <span className="text-muted-foreground/40">/ 3</span></span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Credentials</span>
                    <div className="flex items-center gap-1.5">
                      {user.isVerified ? (
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-500" />
                      )}
                      <span className="text-xs font-black">{user.isVerified ? 'VERIFIED' : 'PENDING'}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40">Entry Node</span>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="text-[10px] font-black">{format(new Date(user.createdAt), 'MMM dd, yyyy')}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-4 md:pt-0">
                    {editingId === user.id ? (
                      <>
                        <Button 
                          onClick={() => handleSave(user.id)}
                          className="h-9 w-9 p-0 rounded-xl bg-primary text-white hover:bg-primary/90"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button 
                          onClick={() => setEditingId(null)}
                          variant="ghost"
                          className="h-9 w-9 p-0 rounded-xl hover:bg-destructive/10 hover:text-destructive"
                        >
                          <CloseIcon className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Button 
                          onClick={() => {
                            setSelectedUserId(user.id);
                            setSelectedUserName(user.fullName);
                            setIsDnaOpen(true);
                            fetchUserDNA(user.id);
                          }}
                          variant="ghost" 
                          className="h-9 w-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                          title="View Traveler DNA"
                        >
                          <Dna className="h-4 w-4" />
                        </Button>
                        <Button 
                          onClick={() => handleEdit(user)}
                          variant="ghost" 
                          className="h-9 w-9 p-0 rounded-xl hover:bg-primary/10 hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredUsers.length === 0 && (
          <div className="text-center py-20 bg-accent/5 rounded-[2rem] border-2 border-dashed border-border/10">
            <UserIcon className="h-12 w-12 text-muted-foreground/10 mx-auto mb-4" />
            <p className="text-muted-foreground font-black tracking-tight">No entities match your search parameters.</p>
          </div>
        )}
      </div>

      {/* DNA inspector modal */}
      {isDnaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-4xl bg-card border border-border/40 shadow-2xl rounded-[2.5rem] overflow-hidden flex flex-col max-h-[90vh] md:max-h-[85vh] scale-in duration-300">
            
            {/* Glow Effects */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

            {/* Modal Header */}
            <div className="p-6 md:p-8 border-b border-border/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center text-primary">
                    <Dna className="h-5 w-5 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-black tracking-tight">{selectedUserName}'s Traveler DNA</h2>
                </div>
                <p className="text-muted-foreground text-xs font-medium mt-1">
                  Dynamic traveler behavior profiling synced from trips, itineraries, bookings, and activity logs.
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleRecalculate(selectedUserId!)}
                  disabled={recalculating || dnaLoading}
                  variant="outline"
                  className="rounded-xl px-4 py-2 text-xs font-bold border-border/40 hover:bg-accent/10 flex items-center gap-2"
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", recalculating && "animate-spin")} />
                  {recalculating ? 'Profiling...' : 'Recalculate DNA'}
                </Button>
                <Button
                  onClick={() => setIsDnaOpen(false)}
                  variant="ghost"
                  className="rounded-xl h-10 w-10 p-0 hover:bg-destructive/10 hover:text-destructive"
                >
                  <CloseIcon className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
              {dnaLoading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="h-10 w-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-bold text-muted-foreground animate-pulse">Analyzing traveler footprint...</p>
                </div>
              ) : dnaData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column: Analytics & Tags */}
                  <div className="space-y-6">
                    
                    {/* Persona and Stats Badge */}
                    <div className="bg-accent/5 border border-border/10 rounded-[1.5rem] p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 block">Persona Identity</span>
                          <h3 className="text-xl font-black mt-1 flex items-center gap-2">
                            {dnaData.travelStyle === 'Adventure' && '🏕️ '}
                            {dnaData.travelStyle === 'Relaxed' && '🌅 '}
                            {dnaData.travelStyle === 'Balanced' && '🏛️ '}
                            {dnaData.travelStyle} Explorer
                          </h3>
                        </div>
                        <Badge className="bg-primary/20 text-primary border-none text-[9px] font-black tracking-wider uppercase px-2.5 py-1">
                          {dnaData.pace} Pace
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <div className="bg-black/10 rounded-xl p-3 text-center">
                          <span className="text-[9px] font-black uppercase text-muted-foreground/60 block">Budget Tier</span>
                          <span className="text-xs font-black text-primary mt-1 block">{dnaData.budgetTier}</span>
                        </div>
                        <div className="bg-black/10 rounded-xl p-3 text-center">
                          <span className="text-[9px] font-black uppercase text-muted-foreground/60 block">Trips Created</span>
                          <span className="text-xs font-black mt-1 block">{dnaData.metrics?.totalTripsCount || 0}</span>
                        </div>
                        <div className="bg-black/10 rounded-xl p-3 text-center">
                          <span className="text-[9px] font-black uppercase text-muted-foreground/60 block">Spots Visited</span>
                          <span className="text-xs font-black mt-1 block">{dnaData.metrics?.totalSpotsVisited || 0}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tag Scores Progress Chart */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-black tracking-tight uppercase text-muted-foreground/60 flex items-center gap-1.5 font-bold">
                          <TrendingUp className="h-4 w-4 text-primary" />
                          Interest DNA Scores
                        </h4>
                        <p className="text-[10px] text-muted-foreground">Weighted affinity scores computed from destination spot tags visited.</p>
                      </div>

                      <div className="space-y-3 bg-accent/5 border border-border/10 rounded-[1.5rem] p-5">
                        {dnaData.interestTags?.map((item: any) => (
                          <div key={item.tag} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="capitalize">{item.tag}</span>
                              <span className="text-muted-foreground/80">{item.score}%</span>
                            </div>
                            <div className="h-2 w-full bg-border/20 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-primary to-primary-foreground rounded-full transition-all duration-1000"
                                style={{ width: `${item.score}%` }}
                              />
                            </div>
                          </div>
                        ))}
                        {(!dnaData.interestTags || dnaData.interestTags.length === 0) && (
                          <p className="text-xs text-muted-foreground text-center py-4">No interest DNA available.</p>
                        )}
                      </div>
                    </div>

                    {/* Preferred States */}
                    {dnaData.preferredStates && dnaData.preferredStates.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-black tracking-tight uppercase text-muted-foreground/60 flex items-center gap-1.5 font-bold">
                          <MapPin className="h-4 w-4 text-primary" />
                          Preferred States & Regions
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {dnaData.preferredStates.map((state: string) => (
                            <Badge key={state} className="bg-accent/15 border border-border/20 hover:bg-accent/20 text-foreground text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm">
                              🗺️ {state}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right Column: Recommendations & Marketing */}
                  <div className="space-y-6">
                    
                    {/* Recommended Drops */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-black tracking-tight uppercase text-muted-foreground/60 flex items-center gap-1.5 font-bold">
                          <Compass className="h-4 w-4 text-primary" />
                          Next Destination Drops
                        </h4>
                        <p className="text-[10px] text-muted-foreground">Optimal unvisited matching locations to target for promotions.</p>
                      </div>

                      <div className="space-y-3">
                        {dnaData.recommendedDrops?.map((drop: any) => (
                          <div 
                            key={drop.destinationId} 
                            className="bg-accent/5 border border-border/10 rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-primary/30 transition-all"
                          >
                            <div className="space-y-1">
                              <h5 className="font-black text-sm tracking-tight">{drop.destinationName}</h5>
                              <p className="text-xs text-muted-foreground font-medium">{drop.stateName}</p>
                              <p className="text-[10px] text-muted-foreground/75 leading-snug mt-1.5">{drop.reason}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-black text-primary">{drop.matchScore}%</div>
                              <div className="text-[9px] font-black uppercase tracking-wider text-muted-foreground/55">Match</div>
                            </div>
                          </div>
                        ))}
                        {(!dnaData.recommendedDrops || dnaData.recommendedDrops.length === 0) && (
                          <p className="text-xs text-muted-foreground text-center py-4 bg-accent/5 border border-border/10 rounded-2xl">
                            No recommendations. Synced destinations may be fully covered.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Marketing Copy Campaigns */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-black tracking-tight uppercase text-muted-foreground/60 flex items-center gap-1.5 font-bold">
                          <Flame className="h-4 w-4 text-primary" />
                          Targeted Campaign Copy Presets
                        </h4>
                        <p className="text-[10px] text-muted-foreground">Copy-paste templates customized for this traveler's DNA profile.</p>
                      </div>

                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                        {dnaData.campaignPresets?.map((preset: any) => (
                          <div key={preset.id} className="bg-black/20 border border-border/10 rounded-2xl p-4 space-y-3 relative group/preset">
                            <div className="flex justify-between items-center">
                              <div>
                                <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase px-2 py-0.5 tracking-wider">
                                  {preset.channel}
                                </Badge>
                                <h6 className="text-xs font-black tracking-tight mt-1">{preset.campaignName}</h6>
                              </div>
                              <Button
                                onClick={() => {
                                  navigator.clipboard.writeText(`Subject: ${preset.subject}\n\n${preset.body}`);
                                  setCopiedId(preset.id);
                                  toast.success('Preset copied to clipboard!');
                                  setTimeout(() => setCopiedId(null), 2000);
                                }}
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg hover:bg-primary/10 hover:text-primary"
                                title="Copy preset"
                              >
                                {copiedId === preset.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            </div>

                            <div className="text-[10px] space-y-1.5 bg-black/10 p-2.5 rounded-xl text-muted-foreground/90 font-mono select-all whitespace-pre-wrap leading-relaxed border border-border/5">
                              {preset.subject && (
                                <div>
                                  <span className="text-primary font-bold">Subject:</span> {preset.subject}
                                </div>
                              )}
                              <div>
                                  <span className="text-primary font-bold">Body:</span>
                                  <br />
                                  {preset.body}
                              </div>
                              {preset.cta && (
                                <div className="mt-1">
                                  <span className="text-primary font-bold">CTA:</span> {preset.cta}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        {(!dnaData.campaignPresets || dnaData.campaignPresets.length === 0) && (
                          <p className="text-xs text-muted-foreground text-center py-4 bg-black/20 border border-border/10 rounded-2xl">
                            No presets generated. Create trips to populate preferences.
                          </p>
                        )}
                      </div>
                    </div>

                  </div>

                </div>
              ) : (
                <div className="text-center py-20 bg-accent/5 rounded-[2.5rem]">
                  <Dna className="h-12 w-12 text-muted-foreground/15 mx-auto mb-4" />
                  <p className="text-muted-foreground font-black tracking-tight">Could not load Traveler DNA data.</p>
                </div>
              )}
            </div>
            
            {/* Modal Footer */}
            <div className="px-6 py-4 bg-accent/5 border-t border-border/10 flex justify-between items-center text-[10px] font-medium text-muted-foreground">
              <span>DNA ID Ref: {selectedUserId}</span>
              {dnaData?.lastRecalculated && (
                <span>Last Analyzed: {format(new Date(dnaData.lastRecalculated), 'MMM dd, yyyy HH:mm')}</span>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
