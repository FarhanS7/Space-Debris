'use client';

import React, { useState, useCallback } from 'react';
import { Upload } from 'lucide-react';

interface DropZoneProps {
  onFileDrop: (file: File) => void;
  accept: string;
  label: string;
  sublabel: string;
}

export function DropZone({ onFileDrop, accept, label, sublabel }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileDrop(e.dataTransfer.files[0]);
    }
  }, [onFileDrop]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileDrop(e.target.files[0]);
    }
  }, [onFileDrop]);

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`relative rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300 flex flex-col items-center justify-center cursor-pointer ${
        isDragActive
          ? 'border-indigo-400 bg-indigo-50/50'
          : 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30'
      }`}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleFileInput}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        id="dropzone-file-input"
      />
      <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl mb-4 text-indigo-500">
        <Upload className="w-8 h-8" />
      </div>
      <p className="text-base font-semibold text-gray-800">{label}</p>
      <p className="text-xs text-gray-400 mt-2">{sublabel}</p>
    </div>
  );
}
