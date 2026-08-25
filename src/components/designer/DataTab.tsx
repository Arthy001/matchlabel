'use client';

import React, { useState } from 'react';
import { Database, FileSpreadsheet, Plus, Hash, Clock, ArrowRight } from 'lucide-react';

export const DataTab: React.FC = () => {
  const [sampleData, setSampleData] = useState([
    { id: 1, tracking: 'ML-883901', sku: 'RFID-TAG-M8', qty: 100, dest: 'BANGKOK' },
    { id: 2, tracking: 'ML-883902', sku: 'RFID-TAG-M8', qty: 250, dest: 'CHIANGMAI' },
    { id: 3, tracking: 'ML-883903', sku: 'RFID-TAG-L4', qty: 50, dest: 'PHUKET' },
    { id: 4, tracking: 'ML-883904', sku: 'RFID-TAG-S1', qty: 500, dest: 'CHONBURI' },
  ]);

  return (
    <div className="flex-1 bg-slate-950 text-slate-200 overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Dynamic Data Sources & Serialization</h2>
              <p className="text-xs text-slate-400 mt-1">
                Connect Excel/CSV files, configure auto-incrementing serial numbers, and bind columns to barcodes or RFID tags.
              </p>
            </div>
          </div>

          <button className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Import Excel / CSV</span>
          </button>
        </div>

        {/* Data Source Table Preview */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-semibold text-sm text-white flex items-center space-x-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Imported Dataset: inventory_batch_aug2026.xlsx ({sampleData.length} records)</span>
            </h3>
            <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Ready for Batch Print
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-800/80 text-slate-300 uppercase font-mono text-[11px]">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Tracking No. (Barcode)</th>
                  <th className="p-3">SKU Model</th>
                  <th className="p-3">Quantity</th>
                  <th className="p-3">Destination</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {sampleData.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-500">{row.id}</td>
                    <td className="p-3 font-mono font-medium text-emerald-300">{row.tracking}</td>
                    <td className="p-3">{row.sku}</td>
                    <td className="p-3">{row.qty} PCS</td>
                    <td className="p-3">{row.dest}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Variable Generator Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Hash className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-sm text-white">Auto-Increment Serializer</h3>
            </div>
            <p className="text-xs text-slate-400">
              Generate sequence counters such as <span className="font-mono text-white">SN-0001</span> to <span className="font-mono text-white">SN-9999</span> during print runs.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-slate-400 text-[11px]">Prefix</label>
                <input
                  type="text"
                  defaultValue="SN-"
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono mt-1"
                />
              </div>
              <div>
                <label className="text-slate-400 text-[11px]">Start Number</label>
                <input
                  type="number"
                  defaultValue={1}
                  className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono mt-1"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Clock className="w-4 h-4 text-blue-400" />
              <h3 className="font-semibold text-sm text-white">Real-Time Timestamp</h3>
            </div>
            <p className="text-xs text-slate-400">
              Stamp production date or expiry dates dynamically at the time of printing.
            </p>
            <div>
              <label className="text-slate-400 text-[11px]">Format String</label>
              <input
                type="text"
                defaultValue="YYYY-MM-DD HH:mm:ss"
                className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white font-mono mt-1 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
