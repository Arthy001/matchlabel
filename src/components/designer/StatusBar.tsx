'use client';

import React from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { Unit } from '@/types/label';
import { Printer, Radio, ZoomIn, ZoomOut } from 'lucide-react';

interface StatusBarProps {
  cursorPos: { x: number; y: number } | null;
}

export const StatusBar: React.FC<StatusBarProps> = ({ cursorPos }) => {
  const { template, zoom, setZoom, updateTemplateMetadata, selectedElementId } =
    useDesignerStore();

  const selectedElem = template.elements.find((el) => el.id === selectedElementId);

  return (
    <footer className="h-6 bg-[#18181B] border-t border-[#27272A] flex items-center justify-between px-3 text-[11px] text-[#A1A1AA] select-none shrink-0 z-30 font-mono">
      {/* Left: Cursor Position & Selection Bounds */}
      <div className="flex items-center space-x-4">
        {/* Real-time Cursor Readout */}
        <div className="flex items-center space-x-1">
          <span className="text-[#71717A]">Cursor:</span>
          <span className="text-[#E4E4E7] w-28 tabular-nums">
            {cursorPos
              ? `X:${cursorPos.x.toFixed(1)} Y:${cursorPos.y.toFixed(1)} mm`
              : 'X:--.- Y:--.- mm'}
          </span>
        </div>

        <div className="h-3 w-[1px] bg-[#27272A]" />

        {/* Selection Bounds */}
        <div className="flex items-center space-x-1">
          <span className="text-[#71717A]">Selection:</span>
          <span className="text-[#E4E4E7] tabular-nums">
            {selectedElem
              ? `${selectedElem.width.toFixed(1)}×${selectedElem.height.toFixed(1)} mm @ (${selectedElem.x.toFixed(1)}, ${selectedElem.y.toFixed(1)})`
              : 'None'}
          </span>
        </div>

        <div className="h-3 w-[1px] bg-[#27272A]" />

        {/* Label Dimensions */}
        <div className="flex items-center space-x-1">
          <span className="text-[#71717A]">Canvas:</span>
          <span className="text-[#E4E4E7]">
            {template.width}×{template.height} mm ({template.dpi} DPI)
          </span>
        </div>
      </div>

      {/* Center: Hardware Status Indicator */}
      <div className="flex items-center space-x-3 hidden md:flex">
        <div className="flex items-center space-x-1.5 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[10px]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <Printer className="w-3 h-3" />
          <span>Chainway CP30 (USB 9100 Ready)</span>
        </div>

        {template.rfidConfig.enabled && (
          <div className="flex items-center space-x-1.5 text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded text-[10px] border border-purple-500/20">
            <Radio className="w-3 h-3" />
            <span>EPC Gen2 Inlay Active</span>
          </div>
        )}
      </div>

      {/* Right: Unit Toggle & Fine Zoom Slider */}
      <div className="flex items-center space-x-3">
        {/* Unit Selector */}
        <div className="flex items-center bg-[#121214] rounded border border-[#27272A] p-0.5 text-[10px]">
          {(['mm', 'inch', 'dot'] as Unit[]).map((u) => (
            <button
              key={u}
              onClick={() => updateTemplateMetadata({ unit: u })}
              className={`px-1.5 py-0.2 rounded transition-colors ${
                template.unit === u
                  ? 'bg-[#27272A] text-white font-bold'
                  : 'text-[#71717A] hover:text-[#E4E4E7]'
              }`}
            >
              {u}
            </button>
          ))}
        </div>

        <div className="h-3 w-[1px] bg-[#27272A]" />

        {/* Zoom Slider */}
        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setZoom(zoom - 0.1)}
            className="text-[#71717A] hover:text-white"
          >
            <ZoomOut className="w-3 h-3" />
          </button>
          <input
            type="range"
            min="0.3"
            max="3.0"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-16 h-1 bg-[#27272A] accent-emerald-500 rounded cursor-pointer"
          />
          <button
            onClick={() => setZoom(zoom + 0.1)}
            className="text-[#71717A] hover:text-white"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
          <button
            onClick={() => setZoom(1.0)}
            className="text-[#E4E4E7] hover:text-white w-10 text-right font-mono"
          >
            {Math.round(zoom * 100)}%
          </button>
        </div>
      </div>
    </footer>
  );
};
