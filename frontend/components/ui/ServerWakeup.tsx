'use client';

import { useServerHealth } from '@/hooks/useServerHealth';
import { useEffect, useState } from 'react';

export function ServerWakeup() {
  const { status } = useServerHealth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(status === 'waking' || status === 'checking');
  }, [status]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 bg-white/95 backdrop-blur-md border border-amber-200
                    rounded-2xl p-4 max-w-sm shadow-lg z-50 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-ping" />
        <div>
          <p className="text-amber-600 font-semibold text-sm">Server Waking Up</p>
          <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">
            API is loading/waking. Please wait, first connection can take up to 30 seconds due to server restarts.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ServerStatusBadge() {
  const { status, modelType } = useServerHealth();

  const configs = {
    checking: { color: 'bg-gray-50 border border-gray-200', text: 'Checking...', dot: 'bg-gray-400' },
    online:   { color: 'bg-emerald-50 border border-emerald-200', text: `Online · ${modelType}`, dot: 'bg-emerald-500 animate-pulse' },
    waking:   { color: 'bg-amber-50 border border-amber-200', text: 'Waking up...', dot: 'bg-amber-400 animate-ping' },
    offline:  { color: 'bg-red-50 border border-red-200', text: 'Offline', dot: 'bg-red-400' },
  };

  const cfg = configs[status];

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide ${cfg.color}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      <span className="text-gray-700">{cfg.text}</span>
    </div>
  );
}
