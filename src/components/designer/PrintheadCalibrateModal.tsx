'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { PrintClient } from '@/lib/print-client';
import {
  X,
  Sliders,
  Printer,
  Flame,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Zap,
} from 'lucide-react';

interface PrintheadCalibrateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrintheadCalibrateModal: React.FC<PrintheadCalibrateModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { template, updateTemplateMetadata } = useDesignerStore();

  const [darkness, setDarkness] = useState<number>(template.darkness || 16);
  const [mediaDarkness, setMediaDarkness] = useState<number>(0);
  const [labelTopShift, setLabelTopShift] = useState<number>(0);
  const [labelLeftShift, setLabelLeftShift] = useState<number>(0);
  const [tearOffOffset, setTearOffOffset] = useState<number>(0);
  const [isSending, setIsSending] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyToHardware = async () => {
    setIsSending(true);
    setResultMsg(null);

    // Save to template metadata
    updateTemplateMetadata({ darkness });

    // Construct ZPL Calibration stream
    // ~SD[darkness] ^MD[mediaDarkness] ^LT[topShift] ^LS[leftShift]
    const zplCalibration = `^XA~SD${darkness}^MD${mediaDarkness}^LT${labelTopShift}^LS${labelLeftShift}^XZ`;

    const res = await PrintClient.sendPrintJob(zplCalibration, {
      printerType: 'network',
      targetIp: '192.168.1.150',
      targetPort: 9100,
      printerName: 'Chainway CP30',
      quantity: 1,
    });

    setIsSending(false);
    setResultMsg(res.message || 'Thermal printhead parameters applied successfully.');
  };

  const handleResetDefaults = () => {
    setDarkness(16);
    setMediaDarkness(0);
    setLabelTopShift(0);
    setLabelLeftShift(0);
    setTearOffOffset(0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-sans text-[#D4D4D8]">
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#27272A] bg-[#121214] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Thermal Head Heat & Offset Calibration</h3>
              <p className="text-[11px] text-[#71717A]">
                Micro-tune Chainway CP30 burn temperature, dot alignment offsets, and tear-off line.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#27272A] rounded-lg text-[#71717A] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Heat / Darkness Slider */}
          <div className="bg-[#121214] p-4 rounded-xl border border-[#27272A] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-white">
                  Printhead Burn Darkness (~SD)
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-amber-400">{darkness} / 30</span>
            </div>

            <input
              type="range"
              min="0"
              max="30"
              value={darkness}
              onChange={(e) => setDarkness(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500"
            />

            <div className="flex justify-between text-[10px] text-[#71717A] font-mono">
              <span>0 (Lightest / Fast)</span>
              <span>15 (Standard Wax Ribbon)</span>
              <span>30 (Very Dark / Resin)</span>
            </div>
          </div>

          {/* Alignment Micro-Offsets */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#121214] p-4 rounded-xl border border-[#27272A] space-y-2">
              <label className="text-xs font-semibold text-white block">
                Label Top Shift (^LT)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="-120"
                  max="120"
                  value={labelTopShift}
                  onChange={(e) => setLabelTopShift(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded px-3 py-1.5 text-xs text-white font-mono"
                />
                <span className="text-xs text-[#71717A]">dots</span>
              </div>
              <span className="text-[10px] text-[#71717A]">Shifts print area vertically</span>
            </div>

            <div className="bg-[#121214] p-4 rounded-xl border border-[#27272A] space-y-2">
              <label className="text-xs font-semibold text-white block">
                Label Left Shift (^LS)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="-120"
                  max="120"
                  value={labelLeftShift}
                  onChange={(e) => setLabelLeftShift(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded px-3 py-1.5 text-xs text-white font-mono"
                />
                <span className="text-xs text-[#71717A]">dots</span>
              </div>
              <span className="text-[10px] text-[#71717A]">Shifts print area horizontally</span>
            </div>
          </div>

          {resultMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{resultMsg}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#27272A] bg-[#121214] flex items-center justify-between text-xs">
          <button
            onClick={handleResetDefaults}
            className="flex items-center space-x-1 text-[#71717A] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Factory Defaults</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-[#D4D4D8] rounded-lg font-medium"
            >
              Close
            </button>
            <button
              onClick={handleApplyToHardware}
              disabled={isSending}
              className="flex items-center space-x-2 px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>{isSending ? 'Sending...' : 'Apply to CP30 Hardware'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
