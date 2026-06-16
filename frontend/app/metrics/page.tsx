'use client';

import { useEffect, useState } from 'react';
import { getModelInfo, getPerformanceMetrics } from '@/lib/api';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import type { ModelInfo, PerformanceMetrics } from '@/lib/types';
import { BarChart3, HelpCircle } from 'lucide-react';

export default function MetricsPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    Promise.all([getModelInfo(), getPerformanceMetrics()])
      .then(([info, perf]) => {
        setModelInfo(info);
        setMetrics(perf.metrics);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !isMounted) {
    return (
      <div className="min-h-full bg-[#f8f9fb] flex flex-col items-center justify-center py-20 gap-3">
        <LoadingSpinner size="lg" />
        <p className="text-gray-400 text-xs">Loading model telemetry protocols...</p>
      </div>
    );
  }

  // Radar chart metrics mapping
  const radarData = metrics ? [
    { metric: 'Precision',  value: metrics.precision  * 100 },
    { metric: 'Recall',     value: metrics.recall     * 100 },
    { metric: 'F1 Score',   value: metrics.f1_score   * 100 },
    { metric: 'mAP@0.5',   value: metrics.mAP_50     * 100 },
    { metric: 'mAP@0.5:95',value: metrics.mAP_50_95  * 100 },
  ] : [];

  // Bar chart metrics mapping
  const barData = metrics ? [
    { name: 'Precision',   value: parseFloat((metrics.precision  * 100).toFixed(1)), color: '#6366f1' },
    { name: 'Recall',      value: parseFloat((metrics.recall     * 100).toFixed(1)), color: '#3b82f6' },
    { name: 'F1 Score',    value: parseFloat((metrics.f1_score   * 100).toFixed(1)), color: '#f59e0b' },
    { name: 'mAP@0.5',    value: parseFloat((metrics.mAP_50     * 100).toFixed(1)), color: '#ec4899' },
  ] : [];

  return (
    <div className="min-h-full bg-[#f8f9fb] text-gray-800 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Model Metrics & Telemetry</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Validation benchmarks, precision recall graphs, and performance parameters for YOLOv8s.
          </p>
        </div>

        {/* Model Info Header Grid */}
        {modelInfo && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Active Pipeline', value: modelInfo.model_name },
              { label: 'Hardware Engine', value: modelInfo.model_type },
              { label: 'Resolution Limit', value: `${modelInfo.image_size}px` },
              { label: 'Tracking Core', value: modelInfo.tracker },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">{label}</span>
                <p className="text-base font-bold text-gray-900 mt-1.5 leading-tight">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Recharts Graphs Section */}
        {metrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Bar Chart View */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Detection Metrics (%)
                </h3>
              </div>
              <div className="h-[280px] w-full flex justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                      labelStyle={{ color: '#111827', fontWeight: 'bold' }}
                      formatter={(v: any) => [`${v}%`]}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar Chart View */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Radar Spectrum
                </h3>
              </div>
              <div className="h-[280px] w-full flex justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#6b7280', fontSize: 10 }} />
                    <Radar
                      name="YOLOv8s Model"
                      dataKey="value"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.12}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}

        {/* Detailed Performance Metric Sheet */}
        {metrics && (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                Full Validation Benchmarks
              </h3>
              <span className="text-[10px] text-gray-400">Dataset size: {metrics.dataset_size} frames</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-gray-50 text-gray-400 text-xs uppercase border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Metric Class</th>
                    <th className="px-6 py-4">Measured Value</th>
                    <th className="px-6 py-4">Required Target</th>
                    <th className="px-6 py-4">Bench Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                  {[
                    { name: 'Precision (B)', value: metrics.precision, target: 0.70, type: 'percent' },
                    { name: 'Recall (B)', value: metrics.recall, target: 0.70, type: 'percent' },
                    { name: 'F1 Score (Balanced)', value: metrics.f1_score, target: 0.70, type: 'percent' },
                    { name: 'mAP@0.5', value: metrics.mAP_50, target: 0.70, type: 'percent' },
                    { name: 'mAP@0.5:95 (Refined)', value: metrics.mAP_50_95, target: 0.50, type: 'percent' },
                    { name: 'Hardware Speed (GPU)', value: metrics.fps_gpu, target: 25, type: 'speed' },
                    { name: 'Hardware Speed (CPU)', value: metrics.fps_cpu, target: 5, type: 'speed' },
                    { name: 'False Alarm Rate', value: metrics.false_alarm_rate, target: 0.10, type: 'error' },
                  ].map((row) => {
                    let isPassed = false;
                    let displayValue = '';
                    let displayTarget = '';

                    if (row.type === 'percent') {
                      isPassed = row.value >= row.target;
                      displayValue = `${(row.value * 100).toFixed(1)}%`;
                      displayTarget = `>= ${(row.target * 100).toFixed(0)}%`;
                    } else if (row.type === 'speed') {
                      isPassed = row.value >= row.target;
                      displayValue = `${row.value.toFixed(1)} FPS`;
                      displayTarget = `>= ${row.target} FPS`;
                    } else { // error rate
                      isPassed = row.value <= row.target;
                      displayValue = `${(row.value * 100).toFixed(1)}%`;
                      displayTarget = `<= ${(row.target * 100).toFixed(0)}%`;
                    }

                    return (
                      <tr key={row.name} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 text-gray-800">{row.name}</td>
                        <td className="px-6 py-4 font-bold text-gray-900 text-base">{displayValue}</td>
                        <td className="px-6 py-4 text-gray-400">{displayTarget}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isPassed
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                              : 'bg-red-50 text-red-500 border border-red-200'
                          }`}>
                            {isPassed ? 'Passed' : 'Degraded'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
