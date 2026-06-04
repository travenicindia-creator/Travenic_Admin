import api from './api';

export interface AdminBooking {
  id: string;
  bookingRef: string;
  numberOfPersons: number;
  totalAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'PAID' | 'REJECTED' | 'CANCELLED' | 'REFUNDED' | 'REFUND_FAILED';
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
  trip?: {
    id: string;
    title: string;
  };
  activity?: {
    id: string;
    name: string;
  };
  type?: 'ACTIVITY' | 'TRANSPORT';
  tripTransport?: {
    rentalType?: string;
    listing?: {
      vehicleModel?: {
        name: string;
      };
    };
  };
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: 'TRAVELER' | 'ADMIN';
  plan: 'FREE' | 'PRO';
  activeTripCount: number;
  extraItinerarySlots: number;
  aiGenerationsCount: number;
  createdAt: string;
  isVerified: boolean;
}

export interface AdminPayment {
  id: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  type: 'PLAN_UPGRADE' | 'EXTRA_SLOT';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  createdAt: string;
  user: {
    fullName: string;
    email: string;
  };
}

export interface AdminTrip {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: string;
  travelerCount: number;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
  destination: {
    name: string;
  };
}

export interface State {
  id: string;
  name: string;
  code: string;
}

export interface Destination {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  state: {
    id: string;
    name: string;
  };
  spotCount?: number;
}

export interface Zone {
  id: string;
  name: string;
  destinationId: string;
}

export interface TravelSpot {
  id: string;
  name: string;
  slug: string;
  description?: string;
  type: string;
  latitude: number;
  longitude: number;
  visitDurationMinutes: number;
  recommendedVisitSlot: string;
  priorityScore: number;
  openingTime?: string;
  closingTime?: string;
  closedDays?: string[];
  bestMonths?: string;
  difficultyLevel: string;
  walkingRequiredMinutes: number;
  tags?: string[];
  suitableFor?: string[];
  entryFee: number;
  travelTip?: string;
  moneySavingTip?: string;
  scamWarning?: string;
  localTransportInfo?: string;
  thumbnailUrl?: string;
  galleryUrls?: string[];
  aiSummary?: string;
  destinationId: string;
  zoneId?: string;
  destination?: {
    id: string;
    name: string;
  };
  _count?: {
    activities: number;
  };
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  pricePerPerson: number;
  isBookable: boolean;
  durationMinutes: number;
  difficulty: string;
  imageUrl?: string;
  travelSpotId: string;
  travelSpot?: {
    id: string;
    name: string;
  };
}

export interface CircuitStop {
  id?: string;
  circuitId?: string;
  stopOrder: number;
  destinationId: string;
  averageStayTime: string;
  travelTimeToNextStop: number;
  transportOptions: string[];
  weatherSensitivity?: string;
  recommendedActivities: string[];
  destination?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface SeasonalInfo {
  id?: string;
  circuitId?: string;
  season: 'summer' | 'monsoon' | 'winter' | 'autumn' | 'spring' | string;
  status: 'ideal' | 'caution' | 'closed' | string;
  warningNote?: string;
  tips: string[];
}

export interface Circuit {
  id: string;
  circuitName: string;
  slug: string;
  description?: string;
  destinationState: string;
  tags: string[];
  difficultyLevel: 'easy' | 'moderate' | 'difficult' | string;
  estimatedBudget?: number;
  recommendedDuration: number;
  bestSeason?: string;
  backpackerScore: number;
  coverImage?: string;
  status: 'active' | 'inactive' | string;
  isFeatured: boolean;
  isTrending: boolean;
  region?: string;
  stops?: CircuitStop[];
  seasonalInfos?: SeasonalInfo[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminAILog {
  id: string;
  userId: string;
  model: string;
  promptTokens: number;
  outputTokens: number;
  latencyMs: number;
  success: boolean;
  errorMessage?: string | null;
  parameters: any;
  cacheHit: boolean;
  fallbackUsed?: string | null;
  createdAt: string;
}

export interface DNATagScore {
  tag: string;
  score: number;
  count: number;
}

export interface RecommendedDrop {
  destinationId: string;
  destinationName: string;
  stateName: string;
  matchScore: number;
  reason: string;
}

export interface CampaignPreset {
  id: string;
  campaignName: string;
  channel: string;
  subject: string;
  body: string;
  cta: string;
}

export interface TravelerDNA {
  travelStyle: string;
  pace: string;
  budgetTier: string;
  metrics: {
    styleDistribution: Record<string, number>;
    averageBudget: number;
    totalTripsCount: number;
    totalSpotsVisited: number;
    totalDistanceWalkedMinutes: number;
  };
  interestTags: DNATagScore[];
  preferredStates: string[];
  recommendedDrops: RecommendedDrop[];
  campaignPresets: CampaignPreset[];
  lastRecalculated: string;
}

export const adminService = {
  // Bookings
  async getBookings(): Promise<AdminBooking[]> {
    const response = await api.get('/admin/bookings');
    // Backend returns { count, bookings }
    return response.data.bookings || [];
  },

  async getAILogs(): Promise<AdminAILog[]> {
    const response = await api.get('/admin/ai-logs');
    return response.data.logs || [];
  },

  async getAdminTrips(): Promise<AdminTrip[]> {
    const response = await api.get('/admin/trips');
    return response.data.trips || [];
  },

  async confirmBooking(id: string): Promise<any> {
    const response = await api.patch(`/admin/bookings/${id}/confirm`);
    return response.data;
  },

  async rejectBooking(id: string, note?: string): Promise<any> {
    const response = await api.post(`/admin/bookings/${id}/reject`, { note });
    return response.data;
  },

  async initiateRefund(id: string): Promise<any> {
    const response = await api.post(`/admin/bookings/${id}/refund`);
    return response.data;
  },

  async downloadBookingPDF(id: string, reference: string): Promise<void> {
    const response = await api.get(`/bookings/${id}/pdf`, {
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `booking-${reference}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  // Users
  async getUsers(): Promise<AdminUser[]> {
    const response = await api.get('/admin/users');
    // Backend returns { count, users }
    return response.data.users || [];
  },

  async updateUser(id: string, data: { role?: string, plan?: string, extraItinerarySlots?: number }): Promise<any> {
    const response = await api.patch(`/admin/users/${id}`, data);
    return response.data;
  },

  async getUserDNA(userId: string, recalculate = false): Promise<TravelerDNA> {
    const response = await api.get(`/admin/users/${userId}/dna`, {
      params: recalculate ? { recalculate: 'true' } : undefined
    });
    return response.data.dna;
  },

  async recalculateUserDNA(userId: string): Promise<TravelerDNA> {
    const response = await api.post(`/admin/users/${userId}/dna/recalculate`);
    return response.data.dna;
  },

  async getPayments(): Promise<AdminPayment[]> {
    const response = await api.get('/admin/payments');
    return response.data.payments || [];
  },

  // Destinations
  async getDestinations(): Promise<Destination[]> {
    const response = await api.get('/destinations');
    // Backend returns { count, destinations }
    return response.data.destinations || [];
  },

  async createDestination(data: any): Promise<Destination> {
    const response = await api.post('/admin/destinations', data);
    return response.data.destination;
  },

  async updateDestination(id: string, data: any): Promise<Destination> {
    const response = await api.patch(`/admin/destinations/${id}`, data);
    return response.data.destination;
  },

  async deleteDestination(id: string): Promise<any> {
    const response = await api.delete(`/admin/destinations/${id}`);
    return response.data;
  },

  // Zones
  async getZones(destinationId: string): Promise<Zone[]> {
    const response = await api.get(`/admin/zones/${destinationId}`);
    return response.data.zones || [];
  },

  async getStates(): Promise<State[]> {
    const response = await api.get('/states');
    return response.data.states || [];
  },

  // Travel Spots
  async getAdminTravelSpots(): Promise<TravelSpot[]> {
    const response = await api.get('/admin/travel-spots');
    // Backend returns { spots }
    return response.data.spots || [];
  },

  async createTravelSpot(data: any): Promise<TravelSpot> {
    const response = await api.post('/admin/travel-spots', data);
    return response.data.spot;
  },

  async updateTravelSpot(id: string, data: any): Promise<TravelSpot> {
    const response = await api.patch(`/admin/travel-spots/${id}`, data);
    return response.data.spot;
  },

  async deleteTravelSpot(id: string): Promise<any> {
    const response = await api.delete(`/admin/travel-spots/${id}`);
    return response.data;
  },

  // Activities
  async getAdminActivities(): Promise<Activity[]> {
    const response = await api.get('/admin/activities');
    // Backend returns { activities }
    return response.data.activities || [];
  },

  async createActivity(data: any): Promise<Activity> {
    const response = await api.post('/admin/activities', data);
    return response.data.activity;
  },

  async updateActivity(id: string, data: any): Promise<Activity> {
    const response = await api.patch(`/admin/activities/${id}`, data);
    return response.data.activity;
  },

  async deleteActivity(id: string): Promise<any> {
    const response = await api.delete(`/admin/activities/${id}`);
    return response.data;
  },

  // Circuits CRUD
  async getCircuits(): Promise<Circuit[]> {
    const response = await api.get('/admin/circuits');
    return response.data.data || [];
  },

  async getCircuitById(id: string): Promise<Circuit> {
    const response = await api.get(`/circuits/${id}`);
    return response.data.data;
  },

  async createCircuit(data: any): Promise<Circuit> {
    const response = await api.post('/admin/circuits', data);
    return response.data.data;
  },

  async updateCircuit(id: string, data: any): Promise<Circuit> {
    const response = await api.patch(`/admin/circuits/${id}`, data);
    return response.data.data;
  },

  async deleteCircuit(id: string): Promise<any> {
    const response = await api.delete(`/admin/circuits/${id}`);
    return response.data;
  },

  async duplicateCircuit(id: string): Promise<Circuit> {
    const response = await api.post(`/admin/circuits/${id}/duplicate`);
    return response.data.data;
  }
};
