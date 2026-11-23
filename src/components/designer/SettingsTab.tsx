'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { PrintClient, AgentStatus, PrinterInfo } from '@/lib/print-client';
import { Sliders, ShieldCheck, RefreshCw, Network, Usb, Printer } from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { template, updateTemplateMetadata } = useDesignerStore();
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [printersList, setPrintersList] = useState<PrinterInfo[]>([]);

  const checkStatus = useCallback(async () => {
    setIsChecking(true);
    setTestResult(null);
    try {
      const status = await PrintClient.checkHealth();
      setAgentStatus(status);
      if (status.online) {
        const printers = await PrintClient.getPrinters();
        setPrintersList(printers);
      }
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    PrintClient.checkHealth().then(async (status) => {
      if (!isMounted) return;
      setAgentStatus(status);
      if (status.online) {
        const printers = await PrintClient.getPrinters();
        if (isMounted) setPrintersList(printers);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const handleTestPing = async () => {
    setIsChecking(true);
    setTestResult('Connecting to printer on 192.168.1.150:9100...');
    const res = await PrintClient.sendPrintJob('^XA^HH^XZ', {
      printerType: 'network',
      targetIp: '192.168.1.150',
      targetPort: 9100,
    });
    setTestResult(res.message);
    setIsChecking(false);
  };

  return (
    <div className="flex-1 bg-[#121214] text-[#D4D4D8] overflow-y-auto p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div className="flex items-center space-x-4">
            <div className="w-11 h-11 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Printer Hardware & Print Agent Configuration</h2>
              <p className="text-xs text-[#71717A] mt-0.5">
                Configure Chainway CP30 communication port, Local Print Agent service, and thermal printhead parameters.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-emerald-300 text-xs font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>Industrial License Active</span>
          </div>
        </div>

        {/* Local Print Agent Status Banner */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`w-3 h-3 rounded-full ${
                agentStatus?.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <div>
              <div className="text-xs font-semibold text-white">
                Local Print Agent Service (127.0.0.1:9191)
              </div>
              <div className="text-[11px] text-[#71717A] mt-0.5">
                {agentStatus?.online
                  ? `Running on ${agentStatus.platform} | Uptime: ${agentStatus.uptimeSeconds}s | Direct Hardware Access Ready`
                  : 'Agent not detected. Start with "npm start --prefix print-agent" to enable direct USB/TCP dispatch.'}
              </div>
            </div>
          </div>

          <button
            onClick={checkStatus}
            disabled={isChecking}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-lg text-xs font-medium transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
            <span>Check Agent</span>
          </button>
        </div>

        {/* Printer Connection Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Network LAN TCP Socket 9100 */}
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#27272A] pb-3">
              <Network className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-xs text-white uppercase tracking-wider">Network Direct (Raw TCP Port 9100)</h3>
            </div>

            <div>
              <label className="text-[11px] text-[#71717A] font-medium">Printer Static IP Address</label>
              <input
                type="text"
                defaultValue="192.168.1.150"
                className="w-full bg-[#121214] border border-[#27272A] rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 mt-1"
              />
            </div>

            <div>
              <label className="text-[11px] text-[#71717A] font-medium">Port</label>
              <input
                type="number"
                defaultValue={9100}
                className="w-full bg-[#121214] border border-[#27272A] rounded-lg p-2 text-xs text-white font-mono focus:outline-none mt-1"
              />
            </div>

            <button
              onClick={handleTestPing}
              disabled={isChecking}
              className="w-full py-2 bg-[#27272A] hover:bg-[#3F3F46] text-xs text-white rounded-lg transition-colors font-medium border border-[#3F3F46]"
            >
              Test Printer Connection (Socket Ping)
            </button>

            {testResult && (
              <p className="text-[11px] text-emerald-400 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                {testResult}
              </p>
            )}
          </div>

          {/* USB / Windows Spooler */}
          <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#27272A] pb-3">
              <Usb className="w-4 h-4 text-blue-400" />
              <h3 className="font-semibold text-xs text-white uppercase tracking-wider">USB / Local Driver Dispatch</h3>
            </div>

            <div>
              <label className="text-[11px] text-[#71717A] font-medium">Detected Local Printers</label>
              <select className="w-full bg-[#121214] border border-[#27272A] rounded-lg p-2 text-xs text-white focus:outline-none mt-1">
                {printersList.length > 0 ? (
                  printersList.map((p, i) => (
                    <option key={i} value={p.name}>
                      {p.name} ({p.portName || 'USB'})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="cp30">Chainway CP30 (USB Direct)</option>
                    <option value="zebra">Zebra ZT411 ZPL Driver</option>
                  </>
                )}
              </select>
            </div>

            <div className="text-xs text-[#71717A] bg-[#121214] p-3 rounded-lg border border-[#27272A] space-y-1">
              <div className="font-medium text-white">Chainway C DLL Native SDK</div>
              <p className="text-[11px]">
                Direct integration with <code className="text-emerald-400 font-mono">ZPL Windows SDK DLL</code> for hardware calibration and high-speed multi-tag RFID encoding.
              </p>
            </div>
          </div>
        </div>

        {/* Thermal Print Head Settings */}
        <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#27272A] pb-3">
            <Printer className="w-4 h-4 text-purple-400" />
            <h3 className="font-semibold text-xs text-white uppercase tracking-wider">Thermal Head Burn Temperature & Speed</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs text-[#71717A] font-medium">
                Print Darkness: <span className="text-white font-mono">{template.darkness}</span>
              </label>
              <input
                type="range"
                min="0"
                max="30"
                value={template.darkness}
                onChange={(e) => updateTemplateMetadata({ darkness: parseInt(e.target.value, 10) })}
                className="w-full mt-2 accent-emerald-500"
              />
              <span className="text-[10px] text-[#71717A]">Range: 0 (Light) to 30 (Very Dark)</span>
            </div>

            <div>
              <label className="text-xs text-[#71717A] font-medium">
                Print Speed: <span className="text-white font-mono">{template.printSpeed} IPS</span>
              </label>
              <input
                type="range"
                min="2"
                max="14"
                value={template.printSpeed}
                onChange={(e) => updateTemplateMetadata({ printSpeed: parseInt(e.target.value, 10) })}
                className="w-full mt-2 accent-purple-500"
              />
              <span className="text-[10px] text-[#71717A]">Inches Per Second (2 to 14 IPS)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
