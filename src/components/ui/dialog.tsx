'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Dialog({ isOpen, onClose, title, children, className }: DialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={cn(
        "relative bg-background w-full max-w-lg rounded-[2.5rem] shadow-2xl border border-border/50 overflow-hidden animate-in fade-in zoom-in duration-300",
        className
      )}>
        <div className="px-8 pt-8 pb-4 flex items-center justify-between">
          <h2 className="text-xl font-black tracking-tight text-foreground">{title}</h2>
          <button 
            onClick={onClose}
            className="h-10 w-10 flex items-center justify-center rounded-2xl hover:bg-accent/50 text-muted-foreground transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-8 pb-8">
          {children}
        </div>
      </div>
    </div>
  );
}
