'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { useDataStore } from '@/store/data-store';
import { useTemplateStore, PREBUILT_TEMPLATES } from '@/store/template-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import { PrintClient } from '@/lib/print-client';
import {
  Monitor,
  Printer,
  Barcode,
  Radio,
  Plus,
  Minus,
  CheckCircle2,
  Layers,
  Sparkles,
  Zap,
  RotateCcw,
  Search,
} from 'lucide-react';

export const PrintStationTab: React.FC = () => {
  const { template, setTemplate } = useDesignerStore();
  const { datasets, activeDatasetId, previewRowIndex, setPreviewRowIndex } = useDataStore();
  const { savedTemplates } = useTemplateStore();

  const [quantity, setQuantity] = useState<number>(1);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printSuccessMsg, setPrintSuccessMsg] = useState<string | null>(null);
  const [scanLookupQuery, setScanLookupQuery] = useState<string>('');

  const activeDataset = datasets.find((d) => d.id === activeDatasetId) || datasets[0];
  const activeRow = activeDataset?.rows[previewRowIndex];

  const handleQuickPrint = async () => {
    setIsPrinting(true);
    setPrintSuccessMsg(null);

    const zpl = ZplCompiler.compile(template, { quantity });

    const res = await PrintClient.sendPrintJob(zpl, {
      printerType: 'network',
      targetIp: '192.168.1.150',
      targetPort: 9100,
      printerName: 'Chainway CP30',
      quantity,
    });

    setIsPrinting(false);
    setPrintSuccessMsg(res.message || `Dispatched ${quantity} label(s) to Chainway CP30!`);
    setTimeout(() => setPrintSuccessMsg(null), 4000);
  };

  const handleScanLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanLookupQuery.trim() || !activeDataset) return;

    const foundIdx = activeDataset.rows.findIndex((r) =>
      Object.values(r).some((val) =>
        String(val).toLowerCase().includes(scanLookupQuery.toLowerCase())
      )
    );

    if (foundIdx >= 0) {
      setPreviewRowIndex(foundIdx);
    }
  };

  return (
    <div className="flex-1 bg-[#0F0F11] text-[#D4D4D8] overflow-y-auto p-6 md:p-8 font-sans select-none">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Kiosk Header */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-6 flex flex-wrap items-center justify-between shadow-2xl gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Monitor className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                  OPERATOR TOUCH STATION
                </span>
                <span className="text-xs text-[#71717A]">• Warehouse Production Mode</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
                MatchLabel High-Speed Print Terminal
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-[#121214] px-4 py-2 rounded-xl border border-[#27272A]">
            <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            <div className="text-left">
              <div className="text-xs font-bold text-white">Chainway CP30</div>
              <div className="text-[10px] font-mono text-[#71717A]">192.168.1.150:9100 (Online)</div>
            </div>
          </div>
        </div>

        {/* 2-Column Touch Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Template Selector */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  1. Active Label Template
                </span>
                <span className="text-xs font-mono text-emerald-400">
                  {template.width}×{template.height} mm ({template.dpi} DPI)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PREBUILT_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTemplate(t.template)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      template.name === t.template.name
                        ? 'bg-emerald-600/10 border-emerald-500 text-white shadow-xs'
                        : 'bg-[#121214] border-[#27272A] text-[#A1A1AA] hover:border-[#3F3F46]'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-emerald-400 mb-1">{t.thumbnailBadge}</div>
                    <div className="text-xs font-bold truncate">{t.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Barcode Scan / Record Lookup */}
            {activeDataset && (
              <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    2. Scan Barcode / Select Lot Record
                  </span>
                  <span className="text-xs font-mono text-[#71717A]">
                    Record {previewRowIndex + 1} of {activeDataset.rows.length}
                  </span>
                </div>

                <form onSubmit={handleScanLookup} className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#71717A]" />
                    <input
                      type="text"
                      placeholder="Scan Tracking No / SKU / Serial barcode..."
                      value={scanLookupQuery}
                      onChange={(e) => setScanLookupQuery(e.target.value)}
                      className="w-full bg-[#121214] border border-[#27272A] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-xl text-xs font-semibold"
                  >
                    Lookup
                  </button>
                </form>

                {activeRow && (
                  <div className="bg-[#121214] p-3 rounded-xl border border-[#27272A] grid grid-cols-2 gap-2 text-xs font-mono">
                    {Object.entries(activeRow).map(([k, v]) => (
                      <div key={k} className="flex justify-between border-b border-[#27272A]/50 py-1">
                        <span className="text-[#71717A]">{k}:</span>
                        <span className="text-white font-bold truncate max-w-[150px]">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. Touch Quantity Keypad */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-4">
              <span className="text-xs font-bold text-white uppercase tracking-wider block border-b border-[#27272A] pb-2.5">
                3. Print Quantity
              </span>

              <div className="flex items-center justify-center space-x-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-14 h-14 rounded-2xl bg-[#27272A] hover:bg-[#3F3F46] text-white flex items-center justify-center text-xl font-bold transition-all active:scale-95 shadow-md"
                >
                  <Minus className="w-6 h-6" />
                </button>

                <div className="w-32 text-center">
                  <span className="text-4xl font-bold font-mono text-white tracking-wider">
                    {quantity}
                  </span>
                  <span className="text-[11px] text-[#71717A] block mt-0.5">LABEL(S)</span>
                </div>

                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-14 h-14 rounded-2xl bg-[#27272A] hover:bg-[#3F3F46] text-white flex items-center justify-center text-xl font-bold transition-all active:scale-95 shadow-md"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <div className="grid grid-cols-5 gap-2 pt-2">
                {[1, 5, 10, 50, 100].map((num) => (
                  <button
                    key={num}
                    onClick={() => setQuantity(num)}
                    className={`py-2 rounded-xl text-xs font-mono font-bold transition-colors ${
                      quantity === num
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#121214] hover:bg-[#27272A] text-[#A1A1AA] border border-[#27272A]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Section: Live Label Card & Big Touch Print Button (5 cols) */}
          <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
            {/* Live Visual Label Preview Card */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Live Thermal Preview
                </span>
                {template.rfidConfig.enabled && (
                  <span className="flex items-center space-x-1 text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                    <Radio className="w-3 h-3" />
                    <span>UHF RFID Auto-Encode</span>
                  </span>
                )}
              </div>

              {/* Simulated Label Preview Box */}
              <div className="bg-[#121214] p-6 rounded-xl border border-[#27272A] flex items-center justify-center min-h-[220px]">
                <div className="bg-white text-black p-4 rounded shadow-2xl w-full max-w-[260px] aspect-[4/3] flex flex-col justify-between border border-slate-300">
                  <div className="text-[10px] font-bold tracking-tight border-b border-black pb-1 uppercase">
                    {template.name}
                  </div>
                  <div className="text-center py-2 space-y-1">
                    <div className="h-8 bg-black w-3/4 mx-auto flex items-center justify-center">
                      <span className="text-[7px] text-white font-mono tracking-widest">BARCODE 128</span>
                    </div>
                    <div className="text-[9px] font-mono font-bold">
                      {activeRow?.TrackingNo || 'ML-8839014881'}
                    </div>
                  </div>
                  <div className="text-[8px] font-mono flex justify-between border-t border-slate-300 pt-1 text-slate-700">
                    <span>QTY: {quantity} PCS</span>
                    <span>{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {printSuccessMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{printSuccessMsg}</span>
                </div>
              )}
            </div>

            {/* BIG TOUCH PRINT BUTTON */}
            <button
              onClick={handleQuickPrint}
              disabled={isPrinting}
              className="w-full py-5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 active:scale-[0.98] text-white rounded-2xl font-bold text-lg shadow-xl shadow-emerald-950 flex items-center justify-center space-x-3 transition-all disabled:opacity-50"
            >
              <Printer className="w-6 h-6" />
              <span>{isPrinting ? 'PRINTING JOB...' : `PRINT ${quantity} LABEL(S) NOW`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
