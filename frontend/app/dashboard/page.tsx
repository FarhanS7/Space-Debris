'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useServerHealth } from '@/hooks/useServerHealth';
import { getPerformanceMetrics } from '@/lib/api';
import type { PerformanceMetrics } from '@/lib/types';
import { Orbit, Activity, ShieldAlert, BarChart3, Radio, Server, Cpu } from 'lucide-react';

export default function DashboardPage() {
  const { status, modelType, lastCheck } = useServerHealth();
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);

  useEffect(() => {
    getPerformanceMetrics()
      .then((perf) => {
        setMetrics(perf.metrics);
      })
      .catch((err) => {
        console.error('Failed to fetch performance metrics:', err);
      });
  }, []);

  return (
    <div className="min-h-full bg-[#f8f9fb] text-gray-800 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Orbital Operations Center</h1>
            <p className="text-gray-500 mt-1 text-sm">
              Real-time space debris detection, path tracking, and system performance telemetry.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-2xl shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
            </span>
            <span className="text-xs font-medium text-gray-600">
              Ops Status: <span className="uppercase text-gray-900 font-bold">{status}</span>
            </span>
          </div>
        </div>

        {/* Dashboard Grid System */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Server Status */}
          <div className="bg-white border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col justify-between h-40 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Inference Engine</span>
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Server className="w-4 h-4 text-indigo-500" />
              </div>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 mt-2">
                {status === 'online' ? modelType : 'Waking...'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Active inference hardware
              </p>
            </div>
          </div>

          {/* Card 2: Precision Metric */}
          <div className="bg-white border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col justify-between h-40 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Precision Metric</span>
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Cpu className="w-4 h-4 text-indigo-500" />
              </div>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {metrics ? `${(metrics.precision * 100).toFixed(1)}%` : '--%'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Model Precision target</p>
            </div>
          </div>

          {/* Card 3: False Alarm Rate */}
          <div className="bg-white border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col justify-between h-40 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">False Alarm Rate</span>
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Radio className="w-4 h-4 text-indigo-500" />
              </div>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {metrics ? `${(metrics.false_alarm_rate * 100).toFixed(1)}%` : '--%'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Filtered via ByteTrack</p>
            </div>
          </div>

          {/* Card 4: Last telemetry */}
          <div className="bg-white border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col justify-between h-40 shadow-sm hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Heartbeat Telemetry</span>
              <div className="p-2 bg-indigo-50 rounded-xl">
                <Activity className="w-4 h-4 text-indigo-500" />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700 mt-2">
                {lastCheck ? lastCheck.toLocaleTimeString() : 'Awaiting check...'}
              </p>
              <p className="text-xs text-gray-400 mt-1">Last server ping time</p>
            </div>
          </div>
        </div>

        {/* Operational Modules Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold uppercase tracking-widest text-gray-400">Operational Modules</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Module: Image Detection */}
            <Link href="/detect" className="group bg-white hover:bg-indigo-50/40 border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-md">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl w-fit text-indigo-500 group-hover:scale-105 transition-transform duration-300">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition-colors">Image Detection</h3>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                  Upload astronomical images to execute YOLOv8s object localization and calculate debris coordinates.
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-500 mt-auto group-hover:underline">
                Initialize Module &rarr;
              </span>
            </Link>

            {/* Module: Video Tracking */}
            <Link href="/track" className="group bg-white hover:bg-indigo-50/40 border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-md">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl w-fit text-indigo-500 group-hover:scale-105 transition-transform duration-300">
                <Orbit className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition-colors">Video Tracking</h3>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                  Analyze telescope frame sequences using ByteTrack to draw paths and compute trajectories.
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-500 mt-auto group-hover:underline">
                Initialize Module &rarr;
              </span>
            </Link>

            {/* Module: Metrics Dashboard */}
            <Link href="/metrics" className="group bg-white hover:bg-indigo-50/40 border border-gray-100 hover:border-indigo-200 transition-all duration-300 rounded-2xl p-6 flex flex-col gap-4 shadow-sm hover:shadow-md">
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl w-fit text-indigo-500 group-hover:scale-105 transition-transform duration-300">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800 group-hover:text-indigo-600 transition-colors">Telemetry Analytics</h3>
                <p className="text-gray-500 text-xs mt-1 leading-relaxed">
                  Review model training curves, mAP validation metrics, and performance charts.
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo-500 mt-auto group-hover:underline">
                Initialize Module &rarr;
              </span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
