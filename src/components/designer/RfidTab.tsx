'use client';

import React from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { RfidConfig } from '@/types/label';
import { Radio, Shield, Zap, RefreshCw, Cpu } from 'lucide-react';

export const RfidTab: React.FC = () => {
  const { template, updateRfidConfig } = useDesignerStore();
  const rfid = template.rfidConfig;

  return (
    <div className="flex-1 bg-slate-950 text-slate-200 overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <span>Chainway CP30 / UHF RFID Tag Encoding</span>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  ISO 18000-6C / EPC Gen2
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Configure RFID transponder memory banks, power levels, antenna calibration, and password locking.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-slate-400 font-medium">Enable RFID:</span>
            <button
              onClick={() => updateRfidConfig({ enabled: !rfid.enabled })}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                rfid.enabled ? 'bg-emerald-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  rfid.enabled ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Configuration Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. EPC Memory Bank */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-sm text-white">1. EPC Memory Bank</h3>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">EPC Data Format</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  onClick={() => updateRfidConfig({ epcDataType: 'hex' })}
                  className={`py-1.5 text-xs rounded-lg font-medium border ${
                    rfid.epcDataType === 'hex'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                >
                  HEX String (Standard)
                </button>
                <button
                  onClick={() => updateRfidConfig({ epcDataType: 'ascii' })}
                  className={`py-1.5 text-xs rounded-lg font-medium border ${
                    rfid.epcDataType === 'ascii'
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                >
                  ASCII Text
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">EPC Value to Encode</label>
              <input
                type="text"
                value={rfid.epcData}
                onChange={(e) => updateRfidConfig({ epcData: e.target.value })}
                placeholder="e.g. E280116060000215985C1234"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500 mt-1"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Supports variable binding (e.g. dynamic counter or Excel column).
              </p>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">EPC Bit Length</label>
              <select
                value={rfid.epcLengthBits}
                onChange={(e) => updateRfidConfig({ epcLengthBits: parseInt(e.target.value, 10) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none mt-1 font-mono"
              >
                <option value="96">96 bits (24 Hex characters)</option>
                <option value="128">128 bits (32 Hex characters)</option>
                <option value="496">496 bits (Extended)</option>
              </select>
            </div>
          </div>

          {/* 2. Reader & Antenna Hardware Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-sm text-white">2. Antenna & Power Levels</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-medium">
                  Write Power: <span className="text-white font-mono">{rfid.writePower} dBm</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={rfid.writePower}
                  onChange={(e) => updateRfidConfig({ writePower: parseInt(e.target.value, 10) })}
                  className="w-full mt-2 accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500">Range: 0 - 30 dBm</span>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium">
                  Read Power: <span className="text-white font-mono">{rfid.readPower} dBm</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={rfid.readPower}
                  onChange={(e) => updateRfidConfig({ readPower: parseInt(e.target.value, 10) })}
                  className="w-full mt-2 accent-emerald-500"
                />
                <span className="text-[10px] text-slate-500">Range: 0 - 30 dBm</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs text-slate-400 font-medium">Antenna Selection</label>
                <select
                  value={rfid.antennaPort}
                  onChange={(e) => updateRfidConfig({ antennaPort: parseInt(e.target.value, 10) as 1 | 2 })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none mt-1"
                >
                  <option value="1">Port 1 (Default Internal)</option>
                  <option value="2">Port 2 (External / Aux)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium">Calibration Offset</label>
                <input
                  type="text"
                  value={rfid.positionOffset}
                  onChange={(e) => updateRfidConfig({ positionOffset: e.target.value })}
                  placeholder="F0 or B5"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none mt-1"
                />
              </div>
            </div>
          </div>

          {/* 3. Passwords & Lock Protection */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <Shield className="w-4 h-4 text-blue-400" />
              <h3 className="font-semibold text-sm text-white">3. Passwords & Tag Lock</h3>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">Access Password (8 Hex digits)</label>
              <input
                type="text"
                maxLength={8}
                value={rfid.accessPassword || ''}
                onChange={(e) => updateRfidConfig({ accessPassword: e.target.value })}
                placeholder="e.g. 00000000"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white font-mono focus:outline-none mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-medium">Memory Segment</label>
                <select
                  value={rfid.lockMemoryBank || 'None'}
                  onChange={(e) => updateRfidConfig({ lockMemoryBank: e.target.value as RfidConfig['lockMemoryBank'] })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none mt-1"
                >
                  <option value="None">None</option>
                  <option value="EPC">EPC Memory</option>
                  <option value="TID">TID Memory</option>
                  <option value="User">User Memory</option>
                  <option value="Access">Access Password</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 font-medium">Lock Style</label>
                <select
                  value={rfid.lockType || 'U'}
                  onChange={(e) => updateRfidConfig({ lockType: e.target.value as RfidConfig['lockType'] })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none mt-1"
                >
                  <option value="U">Unlocked (U)</option>
                  <option value="L">Locked (L)</option>
                  <option value="O">Permanently Open (O)</option>
                  <option value="P">Permanently Locked (P)</option>
                </select>
              </div>
            </div>
          </div>

          {/* 4. Retry & Error Policies */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
              <RefreshCw className="w-4 h-4 text-purple-400" />
              <h3 className="font-semibold text-sm text-white">4. Retry Count & Error Handling</h3>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">
                Max Retries on Write Failure: <span className="text-white font-mono">{rfid.retryCount} times</span>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={rfid.retryCount}
                onChange={(e) => updateRfidConfig({ retryCount: parseInt(e.target.value, 10) })}
                className="w-full mt-2 accent-purple-500"
              />
              <span className="text-[10px] text-slate-500">Range: 1 - 10 retries</span>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-medium">Action on Encoding Error</label>
              <select
                value={rfid.errorAction}
                onChange={(e) => updateRfidConfig({ errorAction: e.target.value as RfidConfig['errorAction'] })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none mt-1"
              >
                <option value="N">Discard & Void Label (Continue next)</option>
                <option value="P">Pause Printer (Wait for operator)</option>
                <option value="E">Set Printer Error State</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
