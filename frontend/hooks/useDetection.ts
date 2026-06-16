'use client';

import { useState } from 'react';
import { detectImage } from '@/lib/api';
import type { DetectionResponse } from '@/lib/types';

type DetectionState = {
  status: 'idle' | 'loading' | 'success' | 'error';
  result: DetectionResponse | null;
  error: string | null;
  previewUrl: string | null;
  processingTime: number | null;
};

export function useDetection() {
  const [state, setState] = useState<DetectionState>({
    status: 'idle',
    result: null,
    error: null,
    previewUrl: null,
    processingTime: null,
  });

  const detect = async (file: File) => {
    // Create preview URL for original image
    const previewUrl = URL.createObjectURL(file);

    setState(prev => ({
      ...prev,
      status: 'loading',
      error: null,
      previewUrl,
      result: null,
    }));

    const startTime = Date.now();

    try {
      const result = await detectImage(file);
      setState({
        status: 'success',
        result,
        error: null,
        previewUrl,
        processingTime: Date.now() - startTime,
      });
    } catch (err) {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: err instanceof Error ? err.message : 'Detection failed',
      }));
    }
  };

  const reset = () => {
    setState({
      status: 'idle',
      result: null,
      error: null,
      previewUrl: null,
      processingTime: null,
    });
  };

  return { ...state, detect, reset };
}
