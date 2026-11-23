'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { useDataStore } from '@/store/data-store';
import { useAuditStore } from '@/store/audit-store';
import { DataInterpolator } from '@/lib/data-interpolator';
import { PREBUILT_TEMPLATES } from '@/store/template-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import { PrintClient } from '@/lib/print-client';
import { BarcodeRenderer } from './BarcodeRenderer';
import { BarcodeElement } from '@/types/label';
import {
  Monitor,
  Printer,
  Radio,
  Plus,
  Minus,
  CheckCircle2,
  Search,
  ArrowRight,
  History,
  Trash2,
  Wifi,
  Zap,
  AlertCircle,
} from 'lucide-react';

interface PrinterProfile {
  id: string;
  name: string;
  type: 'network' | 'usb';
  ip?: string;
  port?: number;
  usbName?: string;
}

const PRINTER_PROFILES: PrinterProfile[] = [
  {
    id: 'cp30_lan',
    name: 'Chainway CP30 (LAN Direct)',
    type: 'network',
    ip: '192.168.1.150',
    port: 9100,
  },
  {
    id: 'cp30_usb',
    name: 'Chainway CP30 (Windows USB Spooler)',
    type: 'usb',
    usbName: 'Chainway CP30',
  },
  {
    id: 'zebra_lan',
    name: 'Zebra ZD421 / ZT411 (LAN 9100)',
    type: 'network',
    ip: '192.168.1.151',
    port: 9100,
  },
];

export const PrintStationTab: React.FC = () => {
  const { template, setTemplate } = useDesignerStore();
  const { datasets, activeDatasetId, previewRowIndex, setPreviewRowIndex, serializer } = useDataStore();
  const { logs, addLog, clearLogs } = useAuditStore();

  const [selectedPrinter, setSelectedPrinter] = useState<PrinterProfile>(PRINTER_PROFILES[0]);
  const [agentOnline, setAgentOnline] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(1);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [printSuccessMsg, setPrintSuccessMsg] = useState<string | null>(null);
  const [printErrorMsg, setPrintErrorMsg] = useState<string | null>(null);
  const [scanLookupQuery, setScanLookupQuery] = useState<string>('');
  const [autoPrintOnScan, setAutoPrintOnScan] = useState<boolean>(false);

  const scanInputRef = useRef<HTMLInputElement>(null);

  const activeDataset = datasets.find((d) => d.id === activeDatasetId) || datasets[0];
  const activeRow = activeDataset?.rows[previewRowIndex];

  // Check agent status on load
  useEffect(() => {
    let mounted = true;
    PrintClient.checkHealth().then((status) => {
      if (mounted) setAgentOnline(status.online);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Primary barcode in template for live visual preview
  const primaryBarcodeElem = template.elements.find(
    (el) => el.type === 'barcode' || el.type === 'qrcode'
  ) as BarcodeElement | undefined;

  const previewBarcodeValue = primaryBarcodeElem
    ? DataInterpolator.interpolate(primaryBarcodeElem.data, activeRow, previewRowIndex, serializer)
    : String(activeRow?.TrackingNo || activeRow?.ItemNo || 'ML-9948201488');

  const executePrint = async (rowIndex: number = previewRowIndex, advance: boolean = false) => {
    setIsPrinting(true);
    setPrintSuccessMsg(null);
    setPrintErrorMsg(null);

    const rowToPrint = activeDataset?.rows[rowIndex];
    const zpl = rowToPrint
      ? ZplCompiler.compile(
          DataInterpolator.interpolateTemplate(template, rowToPrint, rowIndex, serializer),
          { quantity }
        )
      : ZplCompiler.compile(template, { quantity });

    try {
      const res = await PrintClient.sendPrintJob(zpl, {
        printerType: selectedPrinter.type,
        targetIp: selectedPrinter.ip,
        targetPort: selectedPrinter.port,
        printerName: selectedPrinter.usbName || selectedPrinter.name,
        quantity,
      });

      const channel = selectedPrinter.type === 'network' ? 'NETWORK' : 'USB_SPOOLER';
      const status = res.success ? (res.simulated ? 'SIMULATED' : 'SUCCESS') : 'FAILED';
      const targetLabel =
        selectedPrinter.type === 'network'
          ? `${selectedPrinter.ip}:${selectedPrinter.port}`
          : selectedPrinter.usbName || 'USB';

      addLog({
        templateName: template.name,
        printerTarget: targetLabel,
        channel,
        quantity,
        status,
        recordSnippet: rowToPrint
          ? Object.entries(rowToPrint)
              .slice(0, 2)
              .map(([k, v]) => `${k}:${v}`)
              .join(' | ')
          : undefined,
        message: res.message,
        zplBytes: zpl.length,
      });

      if (res.success) {
        setPrintSuccessMsg(res.message || `Dispatched ${quantity} label(s) to ${selectedPrinter.name}`);
        setTimeout(() => setPrintSuccessMsg(null), 4000);

        if (advance && activeDataset && activeDataset.rows.length > 1) {
          setPreviewRowIndex((rowIndex + 1) % activeDataset.rows.length);
        }
      } else {
        setPrintErrorMsg(res.message || 'Print job failed.');
      }
    } catch (err) {
      const errMsg = String(err);
      setPrintErrorMsg(errMsg);
      addLog({
        templateName: template.name,
        printerTarget: selectedPrinter.name,
        channel: selectedPrinter.type === 'network' ? 'NETWORK' : 'USB_SPOOLER',
        quantity,
        status: 'FAILED',
        message: errMsg,
        zplBytes: zpl.length,
      });
    } finally {
      setIsPrinting(false);
    }
  };

  const handleScanLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanLookupQuery.trim() || !activeDataset) return;
    const query = scanLookupQuery.trim().toLowerCase();

    const foundIdx = activeDataset.rows.findIndex((r) =>
      Object.values(r).some((val) => String(val).toLowerCase().includes(query))
    );

    if (foundIdx >= 0) {
      setPreviewRowIndex(foundIdx);
      if (autoPrintOnScan) {
        await executePrint(foundIdx, false);
      }
      setScanLookupQuery('');
    } else {
      setPrintErrorMsg(`No record matching "${scanLookupQuery}" found in active dataset.`);
      setTimeout(() => setPrintErrorMsg(null), 3500);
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
                <span className="text-xs text-[#71717A]">• High-Speed Production Mode</span>
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
                MatchLabel Industrial Print Terminal
              </h2>
            </div>
          </div>

          {/* Printer Target Selector & Agent Health */}
          <div className="flex items-center space-x-3 bg-[#121214] px-4 py-2 rounded-xl border border-[#27272A]">
            <div
              className={`w-3 h-3 rounded-full ${
                agentOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <div className="text-left">
              <div className="flex items-center space-x-2">
                <select
                  value={selectedPrinter.id}
                  onChange={(e) => {
                    const match = PRINTER_PROFILES.find((p) => p.id === e.target.value);
                    if (match) setSelectedPrinter(match);
                  }}
                  className="bg-transparent text-xs font-bold text-white border-0 focus:outline-none cursor-pointer"
                >
                  {PRINTER_PROFILES.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#18181B] text-white">
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-[10px] font-mono text-[#71717A] flex items-center space-x-1">
                <Wifi className="w-2.5 h-2.5" />
                <span>
                  {agentOnline ? 'Print Agent (127.0.0.1:9191) Online' : 'Agent Standalone'}
                </span>
              </div>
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

            {/* 2. Barcode Wedge Scanner / Record Lookup */}
            {activeDataset && (
              <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    2. Barcode Scanner / Lot Lookup
                  </span>
                  <div className="flex items-center space-x-2">
                    <label className="text-[11px] text-[#A1A1AA] flex items-center space-x-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoPrintOnScan}
                        onChange={(e) => setAutoPrintOnScan(e.target.checked)}
                        className="rounded bg-[#121214] border-[#27272A] text-emerald-600 focus:ring-0"
                      />
                      <span>Auto-Print on Scan</span>
                    </label>
                    <span className="text-xs font-mono text-[#71717A]">
                      ({previewRowIndex + 1}/{activeDataset.rows.length})
                    </span>
                  </div>
                </div>

                <form onSubmit={handleScanLookup} className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#71717A]" />
                    <input
                      ref={scanInputRef}
                      type="text"
                      placeholder="Scan Tracking No / SKU barcode (Press Enter)..."
                      value={scanLookupQuery}
                      onChange={(e) => setScanLookupQuery(e.target.value)}
                      className="w-full bg-[#121214] border border-[#27272A] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-xl text-xs font-semibold transition-colors"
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

          {/* Right Section: Live Label Card & Touch Print Buttons (5 cols) */}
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
                    <span>UHF RFID Active</span>
                  </span>
                )}
              </div>

              {/* Real Barcode & Label Render Box */}
              <div className="bg-[#121214] p-5 rounded-xl border border-[#27272A] flex items-center justify-center min-h-[220px]">
                <div className="bg-white text-black p-4 rounded shadow-2xl w-full max-w-[280px] aspect-[4/3] flex flex-col justify-between border border-slate-300">
                  <div className="flex items-center justify-between border-b border-black pb-1">
                    <span className="text-[10px] font-bold tracking-tight uppercase truncate">
                      {template.name}
                    </span>
                    <span className="text-[8px] font-mono text-slate-600">{template.dpi} DPI</span>
                  </div>

                  <div className="text-center py-2 space-y-1">
                    <div className="flex items-center justify-center h-14 overflow-hidden">
                      <BarcodeRenderer
                        barcodeType={primaryBarcodeElem?.barcodeType || 'code128'}
                        data={previewBarcodeValue}
                        showText={primaryBarcodeElem?.showText ?? true}
                        zoom={0.8}
                      />
                    </div>
                  </div>

                  <div className="text-[8px] font-mono flex justify-between border-t border-slate-300 pt-1 text-slate-700">
                    <span>QTY: {quantity} PCS</span>
                    <span>{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Status Alert Banners */}
              {printSuccessMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{printSuccessMsg}</span>
                </div>
              )}
              {printErrorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center space-x-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{printErrorMsg}</span>
                </div>
              )}
            </div>

            {/* ACTION PRINT BUTTONS */}
            <div className="space-y-2">
              <button
                onClick={() => executePrint(previewRowIndex, false)}
                disabled={isPrinting}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 active:scale-[0.98] text-white rounded-2xl font-bold text-base shadow-xl shadow-emerald-950 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                <Printer className="w-5 h-5" />
                <span>{isPrinting ? 'PRINTING JOB...' : `PRINT ${quantity} LABEL(S)`}</span>
              </button>

              {activeDataset && activeDataset.rows.length > 1 && (
                <button
                  onClick={() => executePrint(previewRowIndex, true)}
                  disabled={isPrinting}
                  className="w-full py-3 bg-[#27272A] hover:bg-[#3F3F46] active:scale-[0.98] text-[#E4E4E7] rounded-xl font-semibold text-xs border border-[#3F3F46] flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>PRINT & ADVANCE TO NEXT RECORD</span>
                  <ArrowRight className="w-4 h-4 text-[#71717A]" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Audit Log / Recent Print History Table */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
            <div className="flex items-center space-x-2">
              <History className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Print History & Audit Log
              </span>
            </div>
            {logs.length > 0 && (
              <button
                onClick={clearLogs}
                className="flex items-center space-x-1 text-[11px] text-[#71717A] hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {logs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-[#27272A] text-[#71717A]">
                    <th className="py-2 pr-4 font-normal">Timestamp</th>
                    <th className="py-2 pr-4 font-normal">Template</th>
                    <th className="py-2 pr-4 font-normal">Record</th>
                    <th className="py-2 pr-4 font-normal">Target</th>
                    <th className="py-2 pr-4 font-normal">Qty</th>
                    <th className="py-2 pr-4 font-normal">Channel</th>
                    <th className="py-2 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A]/50">
                  {logs.slice(0, 8).map((log) => (
                    <tr key={log.id} className="hover:bg-[#141416] transition-colors">
                      <td className="py-2 pr-4 text-[#A1A1AA]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2 pr-4 text-white font-medium truncate max-w-[120px]">
                        {log.templateName}
                      </td>
                      <td className="py-2 pr-4 text-[#71717A] truncate max-w-[160px]">
                        {log.recordSnippet || '-'}
                      </td>
                      <td className="py-2 pr-4 text-[#A1A1AA]">{log.printerTarget}</td>
                      <td className="py-2 pr-4 text-white font-bold">{log.quantity}</td>
                      <td className="py-2 pr-4 text-[#71717A] text-[10px]">{log.channel}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : log.status === 'SIMULATED'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-[#71717A]">
              No print jobs logged yet today. Dispatched jobs will appear here in real time.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
