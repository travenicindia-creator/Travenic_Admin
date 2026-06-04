'use client';

import React, { useState } from 'react';
import { Shield, Lock, Mail, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';
import api from '@/services/api';

export default function SettingsPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password && password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const payload: any = {};
      if (email) payload.email = email;
      if (password) payload.password = password;

      await api.patch('/admin/update-credentials', payload);
      toast.success('Credentials updated successfully');
      
      // Clear sensitive fields
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          Security Settings
        </h1>
        <p className="text-muted-foreground font-medium">
          Manage your administrative access credentials.
        </p>
      </div>

      <form onSubmit={handleUpdate}>
        <Card className="border-none shadow-2xl shadow-primary/5 bg-accent/5 rounded-3xl overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-bold">Update Credentials</CardTitle>
            <CardDescription className="font-medium">
              Changes will take effect upon your next login.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">
                Administrative Email
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                <Input 
                  type="email" 
                  placeholder="admin@travenic.com"
                  className="pl-12 h-14 bg-background border-none shadow-none font-medium rounded-2xl"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">
                  New Access Key
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="password" 
                    placeholder="••••••••"
                    className="pl-12 h-14 bg-background border-none shadow-none font-medium rounded-2xl"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">
                  Confirm Access Key
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="password" 
                    placeholder="••••••••"
                    className="pl-12 h-14 bg-background border-none shadow-none font-medium rounded-2xl"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-2">
            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:scale-[1.01]"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Security Changes
            </Button>
          </CardFooter>
        </Card>
      </form>

      <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10 flex gap-4">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Shield className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-1">
          <p className="font-bold text-sm">Security Recommendation</p>
          <p className="text-xs text-muted-foreground font-medium leading-relaxed">
            Ensure your access key is at least 12 characters long and contains a mix of letters, numbers, and symbols for maximum security.
          </p>
        </div>
      </div>
    </div>
  );
}
