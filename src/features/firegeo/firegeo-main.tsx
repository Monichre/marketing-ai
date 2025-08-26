'use client';

import { BrandMonitor } from '@/features/brand-monitor/brand-monitor';
import { useState } from 'react';
import { Sparkles, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FiregeoMainProps {
  mode?: 'brand-monitor' | 'chat' | 'dashboard';
}

export function FiregeoMain({ mode = 'brand-monitor' }: FiregeoMainProps) {

  return (
    <div className="flex flex-col h-full">
      {mode === 'brand-monitor' && (
        <div className="h-full">
          <BrandMonitor />
        </div>
      )}

      {mode === 'chat' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Sparkles className="h-12 w-12 text-orange-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Firegeo Chat</h3>
            <p className="text-gray-600">Coming soon - AI-powered chat for geo-targeted insights</p>
          </div>
        </div>
      )}

      {mode === 'dashboard' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Sparkles className="h-12 w-12 text-orange-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Firegeo Dashboard</h3>
            <p className="text-gray-600">Coming soon - Comprehensive geo analytics dashboard</p>
          </div>
        </div>
      )}
    </div>
  );
}