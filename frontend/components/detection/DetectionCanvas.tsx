'use client';

import { useEffect, useRef } from 'react';
import type { Detection } from '@/lib/types';

interface Props {
  imageBase64: string;
  detections: Detection[];
  originalWidth: number;
  originalHeight: number;
}

const COLORS = ['#6366f1', '#ef4444', '#3b82f6', '#f59e0b', '#ec4899'];

export function DetectionCanvas({ imageBase64, detections, originalWidth, originalHeight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      // Set canvas to display size, scaling to fit width constraints
      const maxWidth = 800;
      const scale = Math.min(maxWidth / originalWidth, 1);
      canvas.width = originalWidth * scale;
      canvas.height = originalHeight * scale;

      // Draw original image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw overlays for detections
      detections.forEach((det, i) => {
        const color = COLORS[i % COLORS.length];
        const { x1, y1, x2, y2 } = det.bbox;

        // Scale coordinates
        const sx1 = x1 * scale;
        const sy1 = y1 * scale;
        const sx2 = x2 * scale;
        const sy2 = y2 * scale;

        // Drawing Box
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);

        // Drawing Sci-fi corners
        ctx.fillStyle = color;
        const len = Math.min(12, (sx2 - sx1) / 3);
        // top-left
        ctx.fillRect(sx1 - 1, sy1 - 1, len, 3);
        ctx.fillRect(sx1 - 1, sy1 - 1, 3, len);
        // top-right
        ctx.fillRect(sx2 - len + 1, sy1 - 1, len, 3);
        ctx.fillRect(sx2 - 2, sy1 - 1, 3, len);
        // bottom-left
        ctx.fillRect(sx1 - 1, sy2 - 2, len, 3);
        ctx.fillRect(sx1 - 1, sy2 - len + 1, 3, len);
        // bottom-right
        ctx.fillRect(sx2 - len + 1, sy2 - 2, len, 3);
        ctx.fillRect(sx2 - 2, sy2 - len + 1, 3, len);

        // Draw label text background
        const label = `${det.class_name} ${(det.confidence * 100).toFixed(1)}%`;
        ctx.font = 'bold 12px monospace';
        const textWidth = ctx.measureText(label).width;

        ctx.fillStyle = color;
        ctx.fillRect(sx1 - 1, sy1 - 20, textWidth + 10, 20);

        // Draw label text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, sx1 + 4, sy1 - 5);

        // Small corner circles
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx1, sy1, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    img.src = `data:image/jpeg;base64,${imageBase64}`;
  }, [imageBase64, detections, originalWidth, originalHeight]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-gray-100 bg-white flex justify-center p-2 shadow-sm">
      <canvas
        ref={canvasRef}
        className="max-w-full block rounded-lg"
      />
    </div>
  );
}
