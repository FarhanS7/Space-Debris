'use client';

import { useCallback } from 'react';
import { useDetection } from '@/hooks/useDetection';
import { DetectionCanvas } from '@/components/detection/DetectionCanvas';
import { DropZone } from '@/components/ui/DropZone';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function DetectPage() {
  const { status, result, error, processingTime, detect, reset } = useDetection();

  const onFileDrop = useCallback((file: File) => {
    detect(file);
  }, [detect]);

  return (
    <div className="min-h-full bg-[#f8f9fb] text-gray-800 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Debris Image Detection</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Execute YOLOv8s bounding box estimation on single telescope snapshots to localize fragments.
          </p>
        </div>

        {/* Upload Drop Zone */}
        {status === 'idle' && (
          <DropZone
            onFileDrop={onFileDrop}
            accept="image/jpeg,image/png,image/jpg"
            label="Drag and drop astronomical snapshot here"
            sublabel="JPG or PNG formats supported • Max file size 20MB"
          />
        )}

        {/* Loading State */}
        {status === 'loading' && (
          <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <LoadingSpinner size="lg" />
            <p className="text-gray-500 text-xs animate-pulse">
              Running neural network inference protocol...
            </p>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4 shadow-sm">
            <h3 className="text-red-600 font-bold text-lg">Inference Pipeline Failure</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{error}</p>
            <button
              onClick={reset}
              className="px-6 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 transition-colors shadow-sm"
            >
              Reset Module & Try Again
            </button>
          </div>
        )}

        {/* Detection Results */}
        {status === 'success' && result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Col: Canvas view */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Telemetry Image View</span>
                <span className="text-xs text-gray-400">{result.image_width} &times; {result.image_height} px</span>
              </div>
              <DetectionCanvas
                imageBase64={result.annotated_image_base64}
                detections={result.detections}
                originalWidth={result.image_width}
                originalHeight={result.image_height}
              />
            </div>

            {/* Right Col: Details List */}
            <div className="space-y-6">
              {/* Telemetry Stats */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
                  Inference Stats
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase">Objects Detected</span>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{result.detection_count}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase">Inference Time</span>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{result.inference_time_ms.toFixed(1)}ms</p>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-gray-100">
                    <span className="text-[10px] text-gray-400 uppercase">Total Processing Duration</span>
                    <p className="text-sm font-semibold text-gray-700 mt-0.5">{processingTime} ms</p>
                  </div>
                </div>
              </div>

              {/* Detections List */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
                  Localized Objects ({result.detections.length})
                </h3>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {result.detections.map((det, index) => (
                    <div key={index} className="bg-gray-50 border border-gray-100 rounded-xl p-3.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                          <span className="text-sm font-bold capitalize text-gray-800">Debris fragment</span>
                        </div>
                        <span className="text-xs font-bold text-indigo-600">
                          {(det.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span>Center (X, Y)</span>
                        <span>({det.bbox.center_x.toFixed(0)}, {det.bbox.center_y.toFixed(0)}) px</span>
                      </div>
                      {/* Bounding box confidence progress bar */}
                      <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${det.confidence * 100}%` }}></div>
                      </div>
                    </div>
                  ))}

                  {result.detections.length === 0 && (
                    <div className="text-center py-6">
                      <p className="text-gray-400 text-sm">No debris signatures detected.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Reset button */}
              <button
                onClick={reset}
                className="w-full py-3 bg-white hover:bg-indigo-50 border border-gray-200 text-gray-700 hover:text-indigo-600 font-bold rounded-2xl text-sm transition-all duration-300 shadow-sm hover:shadow-md"
              >
                Scan Another Snapshot
              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
