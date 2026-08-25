'use client';

import React from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { ElementType } from '@/types/label';
import {
  Type,
  Barcode,
  QrCode,
  Square,
  Circle,
  Minus,
  Grid,
  Radio,
  Eye,
  Trash2,
  Copy,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

export const LeftToolbar: React.FC = () => {
  const {
    template,
    addElement,
    selectedElementId,
    setSelectedElementId,
    deleteElement,
    duplicateElement,
    bringForward,
    sendBackward,
  } = useDesignerStore();

  const tools: { type: ElementType; label: string; icon: React.ReactNode }[] = [
    { type: 'text', label: 'Text', icon: <Type className="w-4 h-4" /> },
    { type: 'barcode', label: '1D Barcode', icon: <Barcode className="w-4 h-4" /> },
    { type: 'qrcode', label: 'QR Code', icon: <QrCode className="w-4 h-4" /> },
    { type: 'rect', label: 'Rectangle', icon: <Square className="w-4 h-4" /> },
    { type: 'circle', label: 'Circle', icon: <Circle className="w-4 h-4" /> },
    { type: 'line', label: 'Line', icon: <Minus className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-200 flex flex-col shrink-0 select-none">
      {/* Tool Palette Section */}
      <div className="p-3 border-b border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-1">
          Add Elements
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {tools.map((tool) => (
            <button
              key={tool.type}
              onClick={() => addElement(tool.type)}
              className="flex items-center space-x-2 px-2.5 py-2 bg-slate-800/80 hover:bg-emerald-600/20 hover:border-emerald-500/50 border border-slate-700/60 rounded-md text-xs text-slate-300 hover:text-emerald-300 transition-all text-left"
            >
              <div className="text-slate-400 group-hover:text-emerald-400">{tool.icon}</div>
              <span className="font-medium">{tool.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* RFID Quick Status Indicator */}
      <div className="p-3 border-b border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs">
            <Radio className={`w-4 h-4 ${template.rfidConfig.enabled ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span className="font-medium text-slate-300">RFID Tag Encoding</span>
          </div>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              template.rfidConfig.enabled
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-slate-800 text-slate-500'
            }`}
          >
            {template.rfidConfig.enabled ? 'ENABLED' : 'DISABLED'}
          </span>
        </div>
        {template.rfidConfig.enabled && (
          <p className="text-[11px] text-slate-400 mt-1 font-mono truncate">
            EPC: {template.rfidConfig.epcData}
          </p>
        )}
      </div>

      {/* Layers & Object Tree Section */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Layers ({template.elements.length})
          </h3>
        </div>

        <div className="space-y-1">
          {[...template.elements].reverse().map((elem) => {
            const isSelected = elem.id === selectedElementId;
            return (
              <div
                key={elem.id}
                onClick={() => setSelectedElementId(elem.id)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs cursor-pointer transition-all border ${
                  isSelected
                    ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-200'
                    : 'bg-slate-800/40 border-slate-800 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  {elem.type === 'text' && <Type className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                  {elem.type === 'barcode' && <Barcode className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  {elem.type === 'qrcode' && <QrCode className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                  {elem.type === 'rect' && <Square className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  {elem.type === 'circle' && <Circle className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                  {elem.type === 'line' && <Minus className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}

                  <span className="truncate font-medium">{elem.name}</span>
                </div>

                {/* Layer item quick actions */}
                {isSelected && (
                  <div className="flex items-center space-x-1 shrink-0 ml-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        bringForward(elem.id);
                      }}
                      title="Bring Forward"
                      className="p-1 hover:text-white hover:bg-slate-700 rounded"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        sendBackward(elem.id);
                      }}
                      title="Send Backward"
                      className="p-1 hover:text-white hover:bg-slate-700 rounded"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateElement(elem.id);
                      }}
                      title="Duplicate"
                      className="p-1 hover:text-white hover:bg-slate-700 rounded"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(elem.id);
                      }}
                      title="Delete Element"
                      className="p-1 hover:text-red-400 hover:bg-red-950/40 rounded text-slate-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
