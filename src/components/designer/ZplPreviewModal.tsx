'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import { PrintClient } from '@/lib/print-client';
import { X, Copy, Check, Printer, Download, Terminal, CheckCircle2, AlertCircle, Radio } from 'lucide-react';

interface ZplPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ZplPreviewModal: React.FC<ZplPreviewModalProps> = ({ isOpen, onClose }) => {
  const { template } = useDesignerStore();
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [statusResult, setStatusResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const zplCode = ZplCompiler.compile(template, { quantity });

  const handleCopy = () => {
    navigator.clipboard.writeText(zplCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    const blob = new Blob([zplCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.name.toLowerCase().replace(/\s+/g, '_')}.zpl`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSendToLocalAgent = async () => {
    setIsSending(true);
    setStatusResult(null);

    const res = await PrintClient.sendPrintJob(zplCode, {
      printerType: 'network',
      targetIp: '192.168.1.150',
      targetPort: 9100,
      printerName: 'Chainway CP30',
      quantity,
    });

    setStatusResult({
      success: res.success,
      message: res.message,
    });
    setIsSending(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none font-sans">
      <div className="bg-[#18181B] border border-[#27272A] rounded-xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-[#D4D4D8] animate-in fade-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#27272A] bg-[#121214]">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h3 className="font-semibold text-white text-sm">ZPL-II Command Stream & Direct Print Dispatch</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#27272A] rounded text-[#71717A] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body / Code View */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3 font-mono text-xs">
          <div className="relative">
            <pre className="bg-[#121214] p-4 rounded-lg border border-[#27272A] text-emerald-400 overflow-x-auto leading-relaxed max-h-80 select-text">
              {zplCode}
            </pre>
            <div className="absolute top-2.5 right-2.5 flex items-center space-x-1.5">
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1 px-2.5 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] border border-[#3F3F46] rounded text-[11px] font-sans transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handleDownloadFile}
                className="flex items-center space-x-1 px-2.5 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] border border-[#3F3F46] rounded text-[11px] font-sans transition-colors"
              >
                <Download className="w-3 h-3" />
                <span>.ZPL</span>
              </button>
            </div>
          </div>

          {/* Quantity & Print details */}
          <div className="flex items-center justify-between bg-[#121214] p-3.5 rounded-lg border border-[#27272A] font-sans text-xs">
            <div className="flex items-center space-x-3">
              <label className="font-medium text-[#A1A1AA]">Print Quantity:</label>
              <input
                type="number"
                min="1"
                max="9999"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-16 bg-[#18181B] border border-[#27272A] rounded px-2 py-1 text-white font-mono text-center"
              />
            </div>

            <div className="flex items-center space-x-4 text-xs text-[#71717A]">
              <span>Resolution: <strong className="text-white font-mono">{template.dpi} DPI</strong></span>
              <span>Size: <strong className="text-white font-mono">{template.width}×{template.height} mm</strong></span>
              {template.rfidConfig.enabled && (
                <span className="flex items-center space-x-1 text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  <Radio className="w-3 h-3" />
                  <span>RFID EPC Active</span>
                </span>
              )}
            </div>
          </div>

          {statusResult && (
            <div
              className={`p-3 rounded-lg text-xs font-sans flex items-start space-x-2 border ${
                statusResult.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              {statusResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              )}
              <span>{statusResult.message}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-[#27272A] bg-[#121214] flex items-center justify-between font-sans">
          <div className="text-[11px] text-[#71717A]">
            Direct output via Local Agent (127.0.0.1:9191) to Chainway CP30 / Zebra.
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-[#D4D4D8] rounded text-xs font-medium transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleSendToLocalAgent}
              disabled={isSending}
              className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isSending ? 'Dispatching...' : 'Dispatch Print Job'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
