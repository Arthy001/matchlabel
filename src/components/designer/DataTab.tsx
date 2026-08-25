'use client';

import React, { useState, useRef } from 'react';
import { useDataStore } from '@/store/data-store';
import { useDesignerStore } from '@/store/designer-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import { PrintClient } from '@/lib/print-client';
import {
  Database,
  FileSpreadsheet,
  Upload,
  Search,
  Hash,
  Clock,
  Printer,
  Check,
  Copy,
  Trash2,
  Play,
  CheckCircle2,
  FileCode,
  Layers,
} from 'lucide-react';

export const DataTab: React.FC = () => {
  const {
    datasets,
    activeDatasetId,
    setActiveDatasetId,
    previewRowIndex,
    setPreviewRowIndex,
    importFile,
    deleteDataset,
    serializer,
    updateSerializer,
  } = useDataStore();

  const { template, setActiveTab } = useDesignerStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedTag, setCopiedTag] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  // Batch Print Modal State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [batchProgress, setBatchProgress] = useState<number>(0);
  const [batchResult, setBatchResult] = useState<string | null>(null);

  const activeDataset = datasets.find((d) => d.id === activeDatasetId) || datasets[0];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMessage('Reading and parsing file...');

    const res = await importFile(file);
    setIsUploading(false);
    setUploadMessage(res.message);
    setTimeout(() => setUploadMessage(null), 4000);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopyTag = (tagName: string) => {
    navigator.clipboard.writeText(`{{${tagName}}}`);
    setCopiedTag(tagName);
    setTimeout(() => setCopiedTag(null), 1500);
  };

  const filteredRows = activeDataset
    ? activeDataset.rows.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
      )
    : [];

  const handleStartBatchPrint = async () => {
    if (!activeDataset || activeDataset.rows.length === 0) return;

    setIsPrinting(true);
    setBatchProgress(10);
    setBatchResult('Compiling multi-label ZPL-II stream...');

    const batchZpl = ZplCompiler.compileBatch(template, activeDataset.rows, serializer);

    setBatchProgress(50);
    setBatchResult(`Dispatching ${activeDataset.rows.length} serialized labels to Chainway CP30...`);

    const res = await PrintClient.sendPrintJob(batchZpl, {
      printerType: 'network',
      targetIp: '192.168.1.150',
      targetPort: 9100,
      quantity: 1,
    });

    setBatchProgress(100);
    setBatchResult(res.message || `Successfully sent ${activeDataset.rows.length} labels to printer.`);
    setIsPrinting(false);
  };

  return (
    <div className="flex-1 bg-[#121214] text-[#D4D4D8] overflow-y-auto p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-11 h-11 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Dynamic Data Sources & Batch Printing
              </h2>
              <p className="text-xs text-[#71717A] mt-0.5">
                Import Excel (.xlsx) / CSV spreadsheets, bind columns to barcodes & RFID, and print thousands of labels in one batch.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="file"
              ref={fileInputRef}
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{isUploading ? 'Importing...' : 'Upload Excel / CSV'}</span>
            </button>

            {activeDataset && (
              <button
                onClick={() => setIsBatchModalOpen(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold shadow-sm transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Batch Print ({activeDataset.rows.length} Labels)</span>
              </button>
            )}
          </div>
        </div>

        {uploadMessage && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{uploadMessage}</span>
          </div>
        )}

        {/* Dataset Selector & Variable Tag Picker */}
        {activeDataset && (
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <div className="flex items-center space-x-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-xs text-white uppercase tracking-wider">
                  Active Dataset: {activeDataset.fileName} ({activeDataset.rowCount} Records)
                </span>
              </div>

              {/* Search in Dataset */}
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[#71717A]" />
                <input
                  type="text"
                  placeholder="Filter rows..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#121214] border border-[#27272A] rounded-md pl-8 pr-2 py-1 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>
            </div>

            {/* Quick Copy Column Tags */}
            <div>
              <div className="text-[11px] text-[#71717A] mb-1.5 flex items-center space-x-1">
                <span>Click column tag to copy variable code for Text / Barcode / RFID:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeDataset.headers.map((header) => (
                  <button
                    key={header}
                    onClick={() => handleCopyTag(header)}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-[#121214] hover:bg-emerald-600/20 text-[#D4D4D8] hover:text-emerald-300 border border-[#27272A] hover:border-emerald-500/40 rounded text-xs font-mono transition-all"
                  >
                    <span>{`{{${header}}}`}</span>
                    {copiedTag === header ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-[#71717A]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto border border-[#27272A] rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#121214] text-[#A1A1AA] uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-2.5 w-12 text-center">Row</th>
                    {activeDataset.headers.map((h) => (
                      <th key={h} className="p-2.5">
                        {h}
                      </th>
                    ))}
                    <th className="p-2.5 text-right w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272A] text-[#D4D4D8]">
                  {filteredRows.slice(0, 10).map((row, idx) => {
                    const isPreviewed = previewRowIndex === idx;
                    return (
                      <tr
                        key={idx}
                        className={`hover:bg-[#27272A]/50 transition-colors ${
                          isPreviewed ? 'bg-emerald-600/10' : ''
                        }`}
                      >
                        <td className="p-2.5 text-center font-mono text-[#71717A]">
                          {idx + 1}
                        </td>
                        {activeDataset.headers.map((h) => (
                          <td key={h} className="p-2.5 font-mono text-[11px]">
                            {String(row[h] ?? '')}
                          </td>
                        ))}
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => {
                              setPreviewRowIndex(idx);
                              setActiveTab('designer');
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                              isPreviewed
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[#27272A] hover:bg-[#3F3F46] text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {isPreviewed ? 'Active' : 'Preview'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredRows.length > 10 && (
              <div className="text-[11px] text-[#71717A] text-right font-mono">
                Showing first 10 of {filteredRows.length} records.
              </div>
            )}
          </div>
        )}

        {/* Auto-Increment Serializer & Dynamic Date Generators */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Serializer Rule Engine */}
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 border-b border-[#27272A] pb-3">
              <Hash className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-xs text-white uppercase tracking-wider">
                Auto-Increment Sequence Generator
              </h3>
            </div>

            <p className="text-xs text-[#71717A]">
              Insert <code className="text-emerald-400 font-mono">{`<#0001>`}</code> or <code className="text-emerald-400 font-mono">{`{{SERIAL}}`}</code> in Text/Barcodes to increment on every printed label.
            </p>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-[#71717A]">Prefix</label>
                <input
                  type="text"
                  value={serializer.prefix}
                  onChange={(e) => updateSerializer({ prefix: e.target.value })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono mt-1"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#71717A]">Start Number</label>
                <input
                  type="number"
                  value={serializer.startValue}
                  onChange={(e) => updateSerializer({ startValue: parseInt(e.target.value, 10) || 1 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono mt-1"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#71717A]">Padding Digits</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={serializer.padDigits}
                  onChange={(e) => updateSerializer({ padDigits: parseInt(e.target.value, 10) || 1 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono mt-1"
                />
              </div>
            </div>

            <div className="bg-[#121214] p-2.5 rounded border border-[#27272A] text-xs font-mono text-[#A1A1AA] flex items-center justify-between">
              <span>Preview Next 3 Labels:</span>
              <span className="text-amber-300 font-bold">
                {`${serializer.prefix}${String(serializer.startValue).padStart(serializer.padDigits, '0')}`},{' '}
                {`${serializer.prefix}${String(serializer.startValue + 1).padStart(serializer.padDigits, '0')}`},{' '}
                {`${serializer.prefix}${String(serializer.startValue + 2).padStart(serializer.padDigits, '0')}`}...
              </span>
            </div>
          </div>

          {/* Dynamic Timestamps */}
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 border-b border-[#27272A] pb-3">
              <Clock className="w-4 h-4 text-blue-400" />
              <h3 className="font-semibold text-xs text-white uppercase tracking-wider">
                Dynamic Timestamps & Expiry Tags
              </h3>
            </div>

            <p className="text-xs text-[#71717A]">
              Dynamic date & time codes automatically evaluated at print-time:
            </p>

            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex items-center justify-between bg-[#121214] p-2 rounded border border-[#27272A]">
                <span className="text-emerald-400">{`{{DATE}}`}</span>
                <span className="text-[#71717A] text-[11px]">Today (e.g. 2026-08-25)</span>
              </div>
              <div className="flex items-center justify-between bg-[#121214] p-2 rounded border border-[#27272A]">
                <span className="text-emerald-400">{`{{TIME}}`}</span>
                <span className="text-[#71717A] text-[11px]">Current Time (e.g. 14:30:00)</span>
              </div>
              <div className="flex items-center justify-between bg-[#121214] p-2 rounded border border-[#27272A]">
                <span className="text-emerald-400">{`{{EXPIRY+30d}}`}</span>
                <span className="text-[#71717A] text-[11px]">Expiration date +30 days offset</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Print Wizard Modal */}
      {isBatchModalOpen && activeDataset && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 border-b border-[#27272A] pb-3">
              <Printer className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-white text-sm">Batch Printing Dispatch Wizard</h3>
            </div>

            <div className="space-y-2 text-xs text-[#D4D4D8]">
              <div className="flex justify-between py-1 border-b border-[#27272A]">
                <span className="text-[#71717A]">Target Template:</span>
                <strong className="text-white">{template.name}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-[#27272A]">
                <span className="text-[#71717A]">Dataset:</span>
                <strong className="text-white">{activeDataset.fileName}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-[#27272A]">
                <span className="text-[#71717A]">Total Records to Print:</span>
                <strong className="text-emerald-400 font-mono text-sm">{activeDataset.rows.length} Labels</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-[#27272A]">
                <span className="text-[#71717A]">Target Hardware:</span>
                <strong className="text-white">Chainway CP30 (192.168.1.150:9100)</strong>
              </div>
            </div>

            {batchProgress > 0 && (
              <div className="space-y-1">
                <div className="w-full bg-[#121214] rounded-full h-2 overflow-hidden border border-[#27272A]">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${batchProgress}%` }}
                  />
                </div>
                <div className="text-[11px] text-center text-[#71717A]">{batchResult}</div>
              </div>
            )}

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsBatchModalOpen(false)}
                disabled={isPrinting}
                className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-[#D4D4D8] rounded-lg text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleStartBatchPrint}
                disabled={isPrinting}
                className="flex items-center space-x-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isPrinting ? 'Streaming ZPL...' : 'Start Batch Print'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
