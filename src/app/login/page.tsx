'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/store/use-auth-store';
import { useRouter } from 'next/navigation';
import { ShieldAlert, ArrowRight, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import api from '@/services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, token } = response.data;

      if (user.role !== 'ADMIN') {
        toast.error('Access Denied: Administrative privileges required.');
        setLoading(false);
        return;
      }

      login(user, token);
      toast.success('System Access Authorized');
      router.push('/');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Authentication failure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md space-y-12 relative z-10">
        <div className="flex flex-col items-center gap-4">
          <div className="h-16 w-16 bg-primary rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-primary/40 rotate-12 hover:rotate-0 transition-all duration-500">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-4xl font-black tracking-tighter">
              Travenic <span className="text-primary italic">Ops</span>
            </h1>
            <p className="text-muted-foreground font-bold text-sm tracking-widest uppercase opacity-40">
              System Authorization
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
              <Input 
                type="email" 
                placeholder="Operational Email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-12 h-14 bg-accent/5 border-none shadow-none text-base font-medium rounded-2xl"
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
              <Input 
                type="password" 
                placeholder="Access Key" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="pl-12 h-14 bg-accent/5 border-none shadow-none text-base font-medium rounded-2xl"
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-[0.2em] text-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? 'Authorizing...' : 'Initialize Access'}
            {!loading && <ArrowRight className="h-4 w-4 ml-2" />}
          </Button>
        </form>

        <p className="text-center text-[10px] text-muted-foreground/40 font-bold uppercase tracking-widest">
          Secure Administrative Environment v1.2.0
        </p>
      </div>
    </div>
  );
}
