'use client';

import { useCallback, useState, useEffect, useRef } from 'react';
import { useTracking } from '@/hooks/useTracking';
import { TrajectoryMap } from '@/components/tracking/TrajectoryMap';
import { DropZone } from '@/components/ui/DropZone';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Play, Pause, RotateCcw, AlertTriangle } from 'lucide-react';

export default function TrackPage() {
  const { status, result, error, currentFrame, progress, track, setFrame, reset } = useTracking();
  const [isPlaying, setIsPlaying] = useState(false);
  const playTimerRef = useRef<NodeJS.Timeout | null>(null);

  const onFileDrop = useCallback((file: File) => {
    track(file);
  }, [track]);

  // Frame iteration playback handler
  useEffect(() => {
    if (isPlaying && result) {
      const intervalMs = 1000 / result.fps;
      playTimerRef.current = setInterval(() => {
        setFrame((currentFrame + 1) % result.total_frames);
      }, intervalMs);
    } else {
      if (playTimerRef.current) {
        clearInterval(playTimerRef.current);
        playTimerRef.current = null;
      }
    }

    return () => {
      if (playTimerRef.current) {
        clearInterval(playTimerRef.current);
      }
    };
  }, [isPlaying, currentFrame, result, setFrame]);

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  const handleResetFrame = () => {
    setIsPlaying(false);
    setFrame(0);
  };

  const activeFrameData = result ? result.tracking_results[currentFrame] : null;

  return (
    <div className="min-h-full bg-[#f8f9fb] text-gray-800 p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        
        {/* Header */}
        <div className="border-b border-gray-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Debris Video Tracking</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Ingest space observation videos to trace movement trajectories and filter anomalies across frames.
          </p>
        </div>

        {/* Upload Zone */}
        {status === 'idle' && (
          <DropZone
            onFileDrop={onFileDrop}
            accept="video/mp4,video/avi,video/mov"
            label="Drag and drop observation feed video here"
            sublabel="MP4, AVI, or MOV formats supported • Max file size 200MB • First 200 frames analyzed"
          />
        )}

        {/* Uploading / Processing Loading State */}
        {(status === 'uploading' || status === 'processing') && (
          <div className="flex flex-col items-center justify-center py-20 gap-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <LoadingSpinner size="lg" />
            <div className="text-center space-y-2 max-w-sm">
              <p className="text-gray-700 text-sm font-semibold">
                {status === 'uploading' ? 'Uploading feed bytes to center...' : 'Processing frames with ByteTrack...'}
              </p>
              <div className="w-48 h-1.5 bg-gray-100 border border-gray-200 rounded-full mx-auto overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[10px] text-gray-400">Progress index: {progress}%</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4 shadow-sm">
            <h3 className="text-red-600 font-bold text-lg">Tracking Pipeline Failure</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{error}</p>
            <button
              onClick={reset}
              className="px-6 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 transition-colors shadow-sm"
            >
              Reset Module & Try Again
            </button>
          </div>
        )}

        {/* Playback results */}
        {status === 'success' && result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Col: Trajectory Canvas map and controls */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Display Canvas Map */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Radar Path Trace</span>
                  <span className="text-xs text-gray-400">Frame {currentFrame + 1} of {result.total_frames}</span>
                </div>
                
                <TrajectoryMap
                  trackedObjects={result.tracked_objects}
                  currentFrame={currentFrame}
                  canvasWidth={800}
                  canvasHeight={450}
                  imageWidth={1920}
                  imageHeight={1080}
                />
              </div>

              {/* Playback Controllers */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-4">
                  {/* Play/Pause Button */}
                  <button
                    onClick={togglePlayback}
                    className="p-3 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl transition-all duration-200 shadow-md shadow-indigo-500/20"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
                  </button>

                  {/* Reset/Restart Button */}
                  <button
                    onClick={handleResetFrame}
                    className="p-3 bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-xl text-gray-500 hover:text-gray-700 transition-all duration-200"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  {/* Timeline Scrub Slider */}
                  <input
                    type="range"
                    min="0"
                    max={result.total_frames - 1}
                    value={currentFrame}
                    onChange={(e) => {
                      setIsPlaying(false);
                      setFrame(parseInt(e.target.value));
                    }}
                    className="flex-grow accent-indigo-500 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right Col: Details List */}
            <div className="space-y-6">
              
              {/* Telemetry metadata stats */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
                  Telemetry Metrics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase">Unique Objects</span>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{result.unique_objects_detected}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase">Process FPS</span>
                    <p className="text-2xl font-bold text-indigo-600 mt-1">{result.fps}</p>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-gray-100">
                    <span className="text-[10px] text-gray-400 uppercase">Video Duration</span>
                    <p className="text-sm font-semibold text-gray-700 mt-0.5">{result.duration_seconds.toFixed(2)} seconds</p>
                  </div>
                </div>
              </div>

              {/* Detections on active frame list */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
                  Active Detections ({activeFrameData?.detections.length || 0})
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {activeFrameData?.detections.map((det, idx) => (
                    <div key={idx} className="bg-gray-50 border border-gray-100 rounded-xl p-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-500" />
                          <span className="text-xs font-bold text-gray-800">Debris ID #{det.id}</span>
                        </div>
                        <span className="text-xs font-bold text-indigo-600">
                          {(det.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span>Center coords</span>
                        <span>({det.bbox.center_x.toFixed(0)}, {det.bbox.center_y.toFixed(0)})</span>
                      </div>
                    </div>
                  ))}
                  
                  {(!activeFrameData || activeFrameData.detections.length === 0) && (
                    <p className="text-gray-400 text-xs text-center py-4">No debris visible in current frame.</p>
                  )}
                </div>
              </div>

              {/* Scanned objects trajectory mapping summary */}
              <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 border-b border-gray-100 pb-2">
                  Trajectory Locks
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {result.tracked_objects.map((obj) => (
                    <div key={obj.track_id} className="flex items-center justify-between border-b border-gray-50 pb-2 last:border-0 last:pb-0">
                      <div>
                        <p className="text-xs font-bold text-gray-800">Object #{obj.track_id}</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">Points logged: {obj.trajectory.length}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-semibold ${
                        obj.is_active
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                          : 'bg-gray-50 text-gray-400 border border-gray-200'
                      }`}>
                        {obj.is_active ? 'ACTIVE LOCK' : 'LOST'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reset view */}
              <button
                onClick={reset}
                className="w-full py-3 bg-white hover:bg-indigo-50 border border-gray-200 text-gray-700 hover:text-indigo-600 font-bold rounded-2xl text-sm transition-all duration-300 shadow-sm hover:shadow-md"
              >
                Ingest Another Video
              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
