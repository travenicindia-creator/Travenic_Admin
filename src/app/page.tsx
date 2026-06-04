'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminService, AdminBooking, AdminUser, AdminPayment } from '@/services/admin.service';
import { 
  Users, 
  ClipboardList, 
  TrendingUp, 
  Clock,
  Coins,
  Shield,
  ArrowRight,
  TrendingDown,
  Flame
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    userCount: 0,
    bookingCount: 0,
    pendingBookings: 0,
    activeUsers: 0,
    totalRevenue: 0
  });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeChartTab, setActiveChartTab] = useState<'revenue' | 'registrations'>('revenue');
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number, y: number, value: string, label: string } | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersData, bookingsData, paymentsData] = await Promise.all([
          adminService.getUsers(),
          adminService.getBookings(),
          adminService.getPayments()
        ]);

        const usersList = Array.isArray(usersData) ? usersData : [];
        const bookingsList = Array.isArray(bookingsData) ? bookingsData : [];
        const paymentsList = Array.isArray(paymentsData) ? paymentsData : [];

        setUsers(usersList);
        setBookings(bookingsList);
        setPayments(paymentsList);

        // Sum up successful payments
        const successfulPayments = paymentsList.filter(p => p.status === 'SUCCESS');
        const rev = successfulPayments.reduce((acc, curr) => acc + curr.amount, 0);

        setStats({
          userCount: usersList.length,
          bookingCount: bookingsList.length,
          pendingBookings: bookingsList.filter(b => b.status === 'PENDING').length,
          activeUsers: usersList.filter(u => u.role === 'TRAVELER').length,
          totalRevenue: rev
        });
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="space-y-6 animate-pulse">
      <div className="h-10 w-48 bg-accent/20 rounded-lg mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-accent/20 rounded-2xl" />)}
      </div>
    </div>;
  }

  // Aggregate stats by Month for the last 6 months
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    return {
      label: d.toLocaleString('default', { month: 'short' }),
      year: d.getFullYear(),
      monthNum: d.getMonth()
    };
  }).reverse();

  const chartData = last6Months.map(m => {
    // Registrations in month
    const regCount = users.filter(u => {
      const ud = new Date(u.createdAt);
      return ud.getMonth() === m.monthNum && ud.getFullYear() === m.year;
    }).length;

    // Successful payments revenue in month
    const revAmount = payments.filter(p => {
      const pd = new Date(p.createdAt);
      return p.status === 'SUCCESS' && pd.getMonth() === m.monthNum && pd.getFullYear() === m.year;
    }).reduce((acc, curr) => acc + curr.amount, 0);

    return {
      label: m.label,
      revenue: revAmount,
      registrations: regCount
    };
  });

  // Calculate SVG Line Path coordinates
  const svgWidth = 600;
  const svgHeight = 220;
  const paddingLeft = 60;
  const paddingRight = 30;
  const paddingTop = 20;
  const paddingBottom = 40;
  const graphWidth = svgWidth - paddingLeft - paddingRight;
  const graphHeight = svgHeight - paddingTop - paddingBottom;

  const currentValues = chartData.map(d => activeChartTab === 'revenue' ? d.revenue : d.registrations);
  const maxValue = Math.max(...currentValues, 10);
  const minValue = 0;

  const points = chartData.map((d, index) => {
    const val = activeChartTab === 'revenue' ? d.revenue : d.registrations;
    const x = paddingLeft + (index / (chartData.length - 1)) * graphWidth;
    const y = paddingTop + graphHeight - ((val - minValue) / (maxValue - minValue)) * graphHeight;
    return { x, y, value: val, label: d.label };
  });

  const linePath = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + graphHeight} L ${points[0].x} ${paddingTop + graphHeight} Z`
    : '';

  const statCards = [
    { title: 'Total Users', value: stats.userCount, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Total Bookings', value: stats.bookingCount, icon: ClipboardList, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Pending Approval', value: stats.pendingBookings, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { title: 'Operational Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: Coins, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-foreground to-foreground/50 bg-clip-text text-transparent">
          Command <span className="text-primary italic">Center</span>
        </h1>
        <p className="text-muted-foreground text-sm font-medium">
          Operational telemetry and performance indices.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="border-none bg-accent/5 hover:bg-accent/10 transition-all shadow-none rounded-3xl group cursor-default">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                {stat.title}
              </span>
              <div className={cn("h-8 w-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
                <stat.icon className={cn("h-4 w-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-foreground">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Charts & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic SVG Chart */}
        <Card className="lg:col-span-2 border-none bg-accent/5 shadow-none rounded-[2rem] p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground/60">
                Operational Trends
              </CardTitle>
              <span className="text-[10px] text-muted-foreground font-semibold">6-Month rolling performance curves</span>
            </div>
            
            {/* Chart type toggle tabs */}
            <div className="flex bg-black/5 rounded-xl p-1 gap-1">
              <button 
                onClick={() => { setActiveChartTab('revenue'); setHoveredPoint(null); }}
                className={cn(
                  "text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all",
                  activeChartTab === 'revenue' ? "bg-white text-primary shadow-sm" : "text-muted-foreground/60 hover:text-foreground"
                )}
              >
                Revenue
              </button>
              <button 
                onClick={() => { setActiveChartTab('registrations'); setHoveredPoint(null); }}
                className={cn(
                  "text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all",
                  activeChartTab === 'registrations' ? "bg-white text-primary shadow-sm" : "text-muted-foreground/60 hover:text-foreground"
                )}
              >
                Registrations
              </button>
            </div>
          </div>

          {/* Interactive SVG Chart Container */}
          <div className="relative w-full h-[220px] flex items-center justify-center bg-white/50 backdrop-blur-md rounded-2xl p-2 border border-black/[0.02]">
            <svg 
              width="100%" 
              height="100%" 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
              className="overflow-visible select-none"
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary, #f59e0b)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--color-primary, #f59e0b)" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Y Axis Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = paddingTop + graphHeight * ratio;
                const valueLabel = activeChartTab === 'revenue' 
                  ? `₹${((maxValue - minValue) * (1 - ratio)).toFixed(0)}`
                  : ((maxValue - minValue) * (1 - ratio)).toFixed(0);
                return (
                  <g key={idx} className="opacity-40">
                    <line 
                      x1={paddingLeft} 
                      y1={y} 
                      x2={svgWidth - paddingRight} 
                      y2={y} 
                      stroke="#e2e8f0" 
                      strokeDasharray="4 4" 
                      strokeWidth={1}
                    />
                    <text 
                      x={paddingLeft - 8} 
                      y={y + 4} 
                      textAnchor="end" 
                      className="text-[9px] font-bold fill-muted-foreground/60 font-mono"
                    >
                      {valueLabel}
                    </text>
                  </g>
                );
              })}

              {/* Gradient Area path */}
              {areaPath && (
                <path 
                  d={areaPath} 
                  fill="url(#chartGradient)" 
                />
              )}

              {/* Main Line path */}
              {linePath && (
                <path 
                  d={linePath} 
                  fill="none" 
                  stroke="var(--color-primary, #f59e0b)" 
                  strokeWidth={3} 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Data points */}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r={hoveredPoint?.label === p.label ? 7 : 4} 
                    fill={hoveredPoint?.label === p.label ? "var(--color-primary, #f59e0b)" : "#ffffff"} 
                    stroke="var(--color-primary, #f59e0b)" 
                    strokeWidth={hoveredPoint?.label === p.label ? 3 : 2} 
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={(e) => {
                      setHoveredPoint({
                        x: p.x,
                        y: p.y,
                        value: activeChartTab === 'revenue' ? `₹${p.value.toLocaleString()}` : `${p.value} users`,
                        label: p.label
                      });
                    }}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                  {/* X Axis Labels */}
                  <text 
                    x={p.x} 
                    y={paddingTop + graphHeight + 20} 
                    textAnchor="middle" 
                    className="text-[10px] font-bold fill-muted-foreground/60"
                  >
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>

            {/* Float Tooltip */}
            {hoveredPoint && (
              <div 
                className="absolute bg-foreground text-background p-2.5 rounded-xl shadow-xl pointer-events-none text-[10px] font-bold flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-150"
                style={{ 
                  left: `${(hoveredPoint.x / svgWidth) * 100}%`, 
                  top: `${(hoveredPoint.y / svgHeight) * 90}%`,
                  transform: 'translate(-50%, -100%)' 
                }}
              >
                <span className="text-[8px] opacity-40 uppercase tracking-wider">{hoveredPoint.label}</span>
                <span>{hoveredPoint.value}</span>
              </div>
            )}
          </div>
        </Card>
        
        {/* Live Ops Section */}
        <Card className="border-none bg-accent/5 shadow-none rounded-[2rem] p-6 flex flex-col justify-between">
          <div>
            <CardHeader className="p-0 mb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground/60">Live Ops</CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-emerald-600">Backend API Online</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-2xl border border-primary/10">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-xs font-bold text-primary">Admin Session Stable</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-500/5 rounded-2xl border border-blue-500/10">
                <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-bold text-blue-600">AI Pipelines Ready</span>
              </div>
            </CardContent>
          </div>
          
          <div className="pt-4 border-t border-border/50 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">
            <span>Operational Unit</span>
            <span>v1.3.0 stable</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
