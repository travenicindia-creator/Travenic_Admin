'use client';

import React, { useEffect } from 'react';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { useAuthStore } from '@/store/use-auth-store';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { Toaster } from 'sonner';
import { usePathname, useRouter } from 'next/navigation';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname !== '/login') {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading && pathname !== '/login') {
    return (
      <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
        <body className="font-sans antialiased bg-background">
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </body>
      </html>
    );
  }

  const isLoginPage = pathname === '/login';

  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased bg-background text-foreground">
        <div className="min-h-screen flex">
          {!isLoginPage && <AdminSidebar />}
          <main className={cn(
            "flex-1 transition-all duration-300",
            !isLoginPage ? "lg:pl-72" : ""
          )}>
            <div className={cn(
              "min-h-screen",
              !isLoginPage ? "p-4 lg:p-8 max-w-7xl mx-auto" : ""
            )}>
              {children}
            </div>
          </main>
        </div>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}

import { cn } from '@/lib/utils';
