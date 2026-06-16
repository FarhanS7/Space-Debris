'use client';

import { useState } from 'react';
import { trackVideo } from '@/lib/api';
import type { TrackingResponse } from '@/lib/types';

type TrackingState = {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  result: TrackingResponse | null;
  error: string | null;
  currentFrame: number;
  progress: number;   // 0-100
  previewUrl: string | null;
};

export function useTracking() {
  const [state, setState] = useState<TrackingState>({
    status: 'idle',
    result: null,
    error: null,
    currentFrame: 0,
    progress: 0,
    previewUrl: null,
  });

  const track = async (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    setState(prev => ({
      ...prev,
      status: 'uploading',
      progress: 10,
      error: null,
      previewUrl,
    }));

    try {
      setState(prev => ({ ...prev, status: 'processing', progress: 40 }));
      const result = await trackVideo(file);
      setState(prev => ({
        ...prev,
        status: 'success',
        result,
        progress: 100,
        currentFrame: 0,
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: err instanceof Error ? err.message : 'Tracking failed',
        progress: 0,
      }));
    }
  };

  const setFrame = (frame: number) => {
    setState(prev => ({ ...prev, currentFrame: frame }));
  };

  const reset = () => {
    setState({
      status: 'idle',
      result: null,
      error: null,
      currentFrame: 0,
      progress: 0,
      previewUrl: null,
    });
  };

  return { ...state, track, setFrame, reset };
}
