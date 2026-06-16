'use client';

import { useState, useEffect, useCallback } from 'react';
import { checkHealth } from '@/lib/api';
import type { ServerStatus } from '@/lib/types';

export function useServerHealth() {
  const [status, setStatus] = useState<ServerStatus>('checking');
  const [modelType, setModelType] = useState<string>('');
  const [lastCheck, setLastCheck] = useState<Date | null>(null);

  const check = useCallback(async () => {
    try {
      const result = await checkHealth();
      setStatus(result.model_loaded ? 'online' : 'waking');
      setModelType(result.model_type);
    } catch {
      // If request fails completely, server is waking up (Render cold start) or offline
      setStatus('waking');
    }
    setLastCheck(new Date());
  }, []);

  useEffect(() => {
    check();
    // Re-check every 30 seconds
    const interval = setInterval(check, 30_000);
    return () => clearInterval(interval);
  }, [check]);

  return { status, modelType, lastCheck, refresh: check };
}
