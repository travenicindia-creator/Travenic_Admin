'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/use-auth-store';
import { 
  LayoutDashboard, 
  Users, 
  MapPin, 
  Trophy, 
  LogOut,
  ChevronRight,
  Menu,
  X,
  Zap,
  Ticket,
  Map,
  Compass,
  Settings,
  Plane,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

import { Globe, CreditCard } from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/' },
  { icon: Ticket, label: 'Bookings', href: '/bookings' },
  { icon: Plane, label: 'Trips', href: '/trips' },
  { icon: CreditCard, label: 'Payments', href: '/payments' },
  { icon: Users, label: 'Identity', href: '/users' },
  { icon: Sparkles, label: 'AI Telemetry', href: '/ai-logs' },
  { icon: Globe, label: 'Destinations', href: '/locations' },
  { icon: Compass, label: 'Circuits', href: '/circuits' },
  { icon: MapPin, label: 'Travel Spots', href: '/spots' },
  { icon: Trophy, label: 'Activities', href: '/activities' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

const mobileMenuExtras = [
  { icon: Map, label: 'Maps', href: '#' },
  { icon: Compass, label: 'Discover', href: '#' },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  return (
    <>
      <button 
        onClick={toggle}
        className="fixed top-4 left-4 z-[60] p-3 bg-white/80 backdrop-blur-md border border-border/50 rounded-2xl lg:hidden shadow-xl hover:scale-105 active:scale-95 transition-all"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[50] lg:hidden animate-in fade-in duration-300"
          onClick={toggle}
        />
      )}

      <aside className={cn(
        "fixed left-0 top-0 h-full w-72 bg-white border-r border-border/50 z-[55] transition-transform duration-500 ease-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full p-8">
          <div className="flex items-center gap-4 mb-12">
            <div className="h-12 w-12 bg-primary rounded-[1.25rem] flex items-center justify-center text-white shadow-xl shadow-primary/20 rotate-3 group overflow-hidden">
                <Zap className="h-6 w-6 fill-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter text-foreground uppercase">Travenic<span className="text-primary font-black ml-1">OPS</span></span>
              <span className="text-[10px] font-bold text-muted-foreground/50 tracking-widest uppercase">Management Unit</span>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2 custom-scrollbar">
            <p className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mb-4 ml-2">Main Controls</p>
            {menuItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center justify-between p-4 rounded-[1.25rem] transition-all group relative overflow-hidden",
                  pathname === item.href 
                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "text-muted-foreground hover:bg-accent/5 hover:text-foreground hover:scale-[1.01]"
                )}
              >
                <div className="flex items-center gap-4 z-10">
                  <item.icon className={cn(
                    "h-5 w-5 transition-transform duration-500",
                    pathname === item.href ? "scale-110" : "group-hover:rotate-12"
                  )} />
                  <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                </div>
                {pathname === item.href ? (
                  <ChevronRight className="h-4 w-4 text-white/50 z-10" />
                ) : (
                  <div className="h-1.5 w-1.5 rounded-full bg-primary opacity-0 group-hover:opacity-20 transition-opacity" />
                )}
              </Link>
            ))}

            <div className="mt-12 space-y-4">
              <p className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mb-4 ml-2">System Tools</p>
              {mobileMenuExtras.map((item) => (
                <Link 
                  key={item.label} 
                  href={item.href}
                  className="flex items-center gap-4 p-4 text-muted-foreground/60 hover:text-foreground transition-colors group"
                >
                   <item.icon className="h-4 w-4 group-hover:text-primary transition-colors" />
                   <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
                </Link>
              ))}
            </div>
          </nav>

          <div className="mt-auto pt-8 border-t border-border/50">
            <div className="bg-accent/5 rounded-[2rem] p-5 flex items-center justify-between gap-4 border border-transparent hover:border-border/50 transition-all group">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-white border border-border/50 flex items-center justify-center text-primary font-black shadow-sm group-hover:scale-105 transition-transform">
                  {user?.fullName?.charAt(0) || 'A'}
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] font-black text-foreground max-w-[120px] truncate">{user?.fullName || 'Administrator'}</span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1 w-1 rounded-full bg-emerald-500" />
                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Active Node</span>
                  </div>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={logout}
                className="h-10 w-10 rounded-2xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
