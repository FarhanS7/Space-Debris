'use client';

import { useEffect, useRef } from 'react';
import type { TrackedObject } from '@/lib/types';

interface Props {
  trackedObjects: TrackedObject[];
  currentFrame: number;
  canvasWidth: number;
  canvasHeight: number;
  imageWidth: number;
  imageHeight: number;
}

const TRACK_COLORS = ['#6366f1', '#ef4444', '#3b82f6', '#f59e0b', '#ec4899', '#06b6d4'];

export function TrajectoryMap({
  trackedObjects,
  currentFrame,
  canvasWidth,
  canvasHeight,
  imageWidth,
  imageHeight,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Deep space dark background (keeps space feel for radar visualization)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grid lines for mission control look
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvasWidth; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }
    for (let y = 0; y < canvasHeight; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }

    // Radar coordinate scale factors
    const scaleX = canvasWidth / imageWidth;
    const scaleY = canvasHeight / imageHeight;

    trackedObjects.forEach((obj) => {
      const color = TRACK_COLORS[obj.track_id % TRACK_COLORS.length];

      // Filter historical points up to current scrubbing frame
      const trail = obj.trajectory.filter(p => p.frame <= currentFrame);
      if (trail.length === 0) return;

      // Draw fading motion trail lines
      if (trail.length >= 2) {
        for (let i = 1; i < trail.length; i++) {
          const alpha = i / trail.length;
          ctx.strokeStyle = color;
          ctx.globalAlpha = alpha * 0.7; // Max alpha 0.7 for trail lines
          ctx.lineWidth = Math.max(1.5, alpha * 4);

          ctx.beginPath();
          ctx.moveTo(trail[i - 1].cx * scaleX, trail[i - 1].cy * scaleY);
          ctx.lineTo(trail[i].cx * scaleX, trail[i].cy * scaleY);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1.0;

      // Current position target marker
      const last = trail[trail.length - 1];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(last.cx * scaleX, last.cy * scaleY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing lock ring for active objects
      if (obj.is_active && last.frame === currentFrame) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Dynamic ring pulse based on time
        const pulse = 10 + (Date.now() % 1000) / 100;
        ctx.arc(last.cx * scaleX, last.cy * scaleY, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }

      // Track metadata label
      ctx.fillStyle = color;
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`Debris #${obj.track_id}`, last.cx * scaleX + 8, last.cy * scaleY - 6);
    });
  }, [trackedObjects, currentFrame, canvasWidth, canvasHeight, imageWidth, imageHeight]);

  return (
    <div className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm p-2 bg-white flex justify-center">
      <canvas
        ref={canvasRef}
        className="w-full max-w-full block rounded-lg"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
