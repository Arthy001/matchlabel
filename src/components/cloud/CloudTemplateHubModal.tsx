'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { LabelTemplate, CanvasElement, RfidConfig } from '@/types/label';
import {
  X,
  Cloud,
  CloudUpload,
  CloudDownload,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Layers,
  Radio,
  Loader2,
} from 'lucide-react';

interface CloudTemplateRecord {
  id: string;
  name: string;
  description?: string | null;
  width: number;
  height: number;
  dpi: number;
  gap: number;
  elementsJson: unknown;
  rfidConfigJson?: unknown;
  version: number;
  updatedAt: string;
}

interface CloudTemplateHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CloudTemplateHubModal: React.FC<CloudTemplateHubModalProps> = ({ isOpen, onClose }) => {
  const { template, setTemplate } = useDesignerStore();
  const [cloudTemplates, setCloudTemplates] = useState<CloudTemplateRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [saveName, setSaveName] = useState<string>(() => template.name || 'My Label Template');
  const [saveDescription, setSaveDescription] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchTemplates = useCallback(async () => {
    setIsLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/templates');
      const data = await res.json();
      if (data.success && Array.isArray(data.templates)) {
        setCloudTemplates(data.templates);
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to load templates' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Network error: ${String(err)}` });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;

    const loadInitial = async () => {
      try {
        const res = await fetch('/api/templates');
        const data = await res.json();
        if (isMounted) {
          if (data.success && Array.isArray(data.templates)) {
            setCloudTemplates(data.templates);
          } else {
            setStatusMsg({ type: 'error', text: data.error || 'Failed to load templates' });
          }
        }
      } catch (err) {
        if (isMounted) {
          setStatusMsg({ type: 'error', text: `Network error: ${String(err)}` });
        }
      }
    };

    void loadInitial();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveToCloud = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) return;

    setIsSaving(true);
    setStatusMsg(null);

    try {
      const payload = {
        name: saveName.trim(),
        description: saveDescription.trim() || undefined,
        width: template.width,
        height: template.height,
        dpi: template.dpi,
        gap: template.gap,
        elementsJson: template.elements,
        rfidConfigJson: template.rfidConfig,
      };

      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setStatusMsg({
          type: 'success',
          text: `Template "${saveName}" saved to Neon Cloud successfully!`,
        });
        setSaveDescription('');
        fetchTemplates();
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to save template' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Failed to save: ${String(err)}` });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadTemplate = (rec: CloudTemplateRecord) => {
    try {
      const elements = Array.isArray(rec.elementsJson) ? (rec.elementsJson as CanvasElement[]) : [];
      const rfidConfig = (rec.rfidConfigJson as RfidConfig) || template.rfidConfig;

      const loadedTemplate: LabelTemplate = {
        id: rec.id,
        name: rec.name,
        version: String(rec.version || '1'),
        width: rec.width,
        height: rec.height,
        dpi: (rec.dpi as LabelTemplate['dpi']) || 203,
        unit: template.unit || 'mm',
        orientation: template.orientation || 'N',
        gap: rec.gap || 3.0,
        printSpeed: template.printSpeed || 4,
        darkness: template.darkness || 15,
        elements,
        rfidConfig,
        createdAt: rec.updatedAt,
        updatedAt: rec.updatedAt,
      };

      setTemplate(loadedTemplate);
      setStatusMsg({
        type: 'success',
        text: `Loaded "${rec.name}" into canvas editor!`,
      });
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Failed to parse template: ${String(err)}` });
    }
  };

  const handleDeleteTemplate = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from Neon Cloud?`)) return;

    try {
      const res = await fetch(`/api/templates?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setCloudTemplates((prev) => prev.filter((t) => t.id !== id));
        setStatusMsg({ type: 'success', text: `Removed "${name}" from cloud.` });
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Delete failed.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: `Delete error: ${String(err)}` });
    }
  };

  const filtered = cloudTemplates.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none font-sans text-[#D4D4D8]">
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#27272A] bg-[#121214] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-white text-base">Neon Cloud Template Hub</h3>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-mono px-2 py-0.5 rounded border border-blue-500/30">
                  PostgreSQL Sync
                </span>
              </div>
              <p className="text-xs text-[#71717A] mt-0.5">
                Save and sync industrial label templates across your company and production lines.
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

        {/* Status Alert Banner */}
        {statusMsg && (
          <div
            className={`px-6 py-2.5 text-xs flex items-center space-x-2 border-b ${
              statusMsg.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                : 'bg-red-500/10 border-red-500/20 text-red-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* 2-Column Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Form: Save current template (5 cols) */}
          <div className="md:col-span-5 space-y-4 border-r md:border-[#27272A] md:pr-6">
            <div className="flex items-center space-x-2 text-xs font-bold text-white uppercase tracking-wider">
              <CloudUpload className="w-4 h-4 text-emerald-400" />
              <span>Save Current Label to Cloud</span>
            </div>

            <form onSubmit={handleSaveToCloud} className="space-y-3">
              <div>
                <label className="text-[11px] text-[#A1A1AA] block mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="e.g. CP30 UHF Pallet Tag"
                  className="w-full bg-[#121214] border border-[#27272A] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#A1A1AA] block mb-1">Description / Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={saveDescription}
                  onChange={(e) => setSaveDescription(e.target.value)}
                  placeholder="e.g. Standard 100x75mm with GS1-128 and EPC Bank"
                  className="w-full bg-[#121214] border border-[#27272A] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans resize-none"
                />
              </div>

              {/* Summary snapshot */}
              <div className="bg-[#121214] p-3 rounded-xl border border-[#27272A] space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between text-[#71717A]">
                  <span>Geometry:</span>
                  <span className="text-white font-bold">{template.width}×{template.height} mm</span>
                </div>
                <div className="flex justify-between text-[#71717A]">
                  <span>Resolution:</span>
                  <span className="text-white">{template.dpi} DPI</span>
                </div>
                <div className="flex justify-between text-[#71717A]">
                  <span>Total Elements:</span>
                  <span className="text-emerald-400 font-bold">{template.elements.length} items</span>
                </div>
                <div className="flex justify-between text-[#71717A]">
                  <span>RFID EPC Inlay:</span>
                  <span className={template.rfidConfig.enabled ? 'text-purple-400 font-bold' : 'text-[#71717A]'}>
                    {template.rfidConfig.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white rounded-xl text-xs font-semibold shadow-md flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CloudUpload className="w-4 h-4" />}
                <span>{isSaving ? 'Uploading to Neon...' : 'Save to Cloud Hub'}</span>
              </button>
            </form>
          </div>

          {/* Right List: Browse Cloud Templates (7 cols) */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold text-white uppercase tracking-wider">
                <CloudDownload className="w-4 h-4 text-blue-400" />
                <span>Company Cloud Templates</span>
                <span className="text-[10px] font-mono text-[#71717A]">({filtered.length})</span>
              </div>

              <button
                onClick={fetchTemplates}
                disabled={isLoading}
                title="Refresh templates"
                className="p-1.5 bg-[#27272A] hover:bg-[#3F3F46] rounded-lg text-[#A1A1AA] hover:text-white transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#71717A]" />
              <input
                type="text"
                placeholder="Search templates in cloud..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#121214] border border-[#27272A] rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Templates list */}
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {isLoading ? (
                <div className="text-center py-12 text-xs text-[#71717A] flex flex-col items-center space-y-2">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                  <span>Loading templates from Neon Database...</span>
                </div>
              ) : filtered.length > 0 ? (
                filtered.map((item) => {
                  const elemCount = Array.isArray(item.elementsJson) ? item.elementsJson.length : 0;
                  const hasRfid = !!(item.rfidConfigJson && typeof item.rfidConfigJson === 'object' && (item.rfidConfigJson as { enabled?: boolean }).enabled);

                  return (
                    <div
                      key={item.id}
                      className="bg-[#121214] border border-[#27272A] hover:border-[#3F3F46] p-3.5 rounded-xl flex items-center justify-between transition-colors gap-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-semibold text-white text-xs truncate">{item.name}</span>
                          <span className="text-[9px] font-mono bg-[#27272A] text-[#A1A1AA] px-1.5 py-0.2 rounded border border-[#3F3F46]">
                            v{item.version}
                          </span>
                          {hasRfid && (
                            <span className="text-[9px] font-mono text-purple-400 flex items-center space-x-0.5">
                              <Radio className="w-2.5 h-2.5" />
                              <span>RFID</span>
                            </span>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-[11px] text-[#71717A] line-clamp-1">{item.description}</p>
                        )}

                        <div className="flex items-center space-x-3 text-[10px] font-mono text-[#71717A] pt-0.5">
                          <span>{item.width}×{item.height} mm</span>
                          <span>•</span>
                          <span>{item.dpi} DPI</span>
                          <span>•</span>
                          <span className="flex items-center space-x-1">
                            <Layers className="w-3 h-3 text-[#52525B]" />
                            <span>{elemCount} layers</span>
                          </span>
                          <span>•</span>
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3 text-[#52525B]" />
                            <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          onClick={() => handleLoadTemplate(item)}
                          className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 rounded-lg text-xs font-medium transition-colors flex items-center space-x-1"
                        >
                          <CloudDownload className="w-3.5 h-3.5" />
                          <span>Load</span>
                        </button>
                        <button
                          onClick={() => handleDeleteTemplate(item.id, item.name)}
                          title="Delete from cloud"
                          className="p-1.5 hover:bg-red-500/20 text-[#71717A] hover:text-red-400 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-xs text-[#71717A] border border-dashed border-[#27272A] rounded-xl">
                  No templates found in cloud database. Save one using the form on the left!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
