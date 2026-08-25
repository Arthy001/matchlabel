'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import {
  Printer,
  FileCode,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Undo2,
  Redo2,
  Radio,
  Layers,
  Database,
  Sliders,
  Download,
  Share2,
  BookOpen,
} from 'lucide-react';
import { ZplPreviewModal } from './ZplPreviewModal';

export const TopNav: React.FC = () => {
  const {
    template,
    zoom,
    setZoom,
    undo,
    redo,
    historyIndex,
    history,
    activeTab,
    setActiveTab,
  } = useDesignerStore();

  const [isZplModalOpen, setIsZplModalOpen] = useState(false);

  const handleDownloadZpl = () => {
    const zpl = ZplCompiler.compile(template);
    const blob = new Blob([zpl], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.name.toLowerCase().replace(/\s+/g, '_')}.zpl`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <header className="h-14 bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between px-4 select-none shrink-0 z-20">
        {/* Left: Brand & Template Title */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 font-bold text-lg text-emerald-400">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Printer className="w-5 h-5" />
            </div>
            <span>MatchLabel</span>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
              SaaS Pro
            </span>
          </div>

          <div className="h-5 w-[1px] bg-slate-700 mx-2" />

          <div className="flex items-center space-x-2 text-sm text-slate-300">
            <span className="font-medium text-white">{template.name}</span>
            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
              {template.width} × {template.height} mm ({template.dpi} DPI)
            </span>
          </div>
        </div>

        {/* Center: Tabs & Navigation */}
        <div className="flex items-center bg-slate-800/80 p-1 rounded-lg border border-slate-700/60">
          <button
            onClick={() => setActiveTab('designer')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'designer'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Designer</span>
          </button>

          <button
            onClick={() => setActiveTab('rfid')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'rfid'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>RFID (CP30)</span>
            {template.rfidConfig.enabled && (
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'data'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Data / Excel</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'settings'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Printer Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === 'guide'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-amber-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>คู่มือ (Guide)</span>
          </button>
        </div>

        {/* Right: Actions & Tools */}
        <div className="flex items-center space-x-2">
          {/* Zoom & Undo Controls */}
          <div className="flex items-center bg-slate-800 rounded-md border border-slate-700 p-0.5 text-slate-300">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              title="Undo (Ctrl+Z)"
              className="p-1.5 hover:text-white hover:bg-slate-700 rounded disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              title="Redo (Ctrl+Y)"
              className="p-1.5 hover:text-white hover:bg-slate-700 rounded disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-slate-700 mx-1" />
            <button
              onClick={() => setZoom(zoom - 0.1)}
              title="Zoom Out"
              className="p-1.5 hover:text-white hover:bg-slate-700 rounded"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs px-2 font-mono">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom(zoom + 0.1)}
              title="Zoom In"
              className="p-1.5 hover:text-white hover:bg-slate-700 rounded"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom(1.0)}
              title="Reset Zoom"
              className="p-1.5 hover:text-white hover:bg-slate-700 rounded text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-5 w-[1px] bg-slate-800 mx-1" />

          {/* ZPL Export & Preview */}
          <button
            onClick={() => setIsZplModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-md text-xs font-medium transition-colors"
          >
            <FileCode className="w-4 h-4 text-emerald-400" />
            <span>ZPL Code</span>
          </button>

          <button
            onClick={handleDownloadZpl}
            title="Download .ZPL File"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-md transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Primary Print Button */}
          <button
            onClick={() => setIsZplModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-semibold shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Label</span>
          </button>
        </div>
      </header>

      {/* ZPL Code Preview & Print Modal */}
      <ZplPreviewModal isOpen={isZplModalOpen} onClose={() => setIsZplModalOpen(false)} />
    </>
  );
};
