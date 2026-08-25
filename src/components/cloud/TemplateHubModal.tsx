'use client';

import React, { useState } from 'react';
import { useTemplateStore, PREBUILT_TEMPLATES, PrebuiltTemplate } from '@/store/template-store';
import { useDesignerStore } from '@/store/designer-store';
import {
  X,
  FolderOpen,
  Plus,
  Save,
  Download,
  Upload,
  Radio,
  Barcode,
  Package,
  Layers,
  Sparkles,
  Check,
} from 'lucide-react';

interface TemplateHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateHubModal: React.FC<TemplateHubModalProps> = ({ isOpen, onClose }) => {
  const { savedTemplates, saveTemplate, exportTemplateJson } = useTemplateStore();
  const { template, setTemplate } = useDesignerStore();

  const [activeTab, setActiveTab] = useState<'prebuilt' | 'my-templates'>('prebuilt');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const filteredPrebuilts = PREBUILT_TEMPLATES.filter(
    (t) => selectedCategory === 'all' || t.category === selectedCategory
  );

  const handleLoadTemplate = (tpl: PrebuiltTemplate) => {
    setTemplate(tpl.template);
    onClose();
  };

  const handleSaveCurrent = () => {
    saveTemplate(template);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-sans text-[#D4D4D8]">
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#27272A] bg-[#121214] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FolderOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Cloud Template Hub & Gallery</h3>
              <p className="text-[11px] text-[#71717A]">
                Load industry-standard label designs or manage your organization's cloud templates.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveCurrent}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] border border-[#3F3F46] rounded-lg text-xs font-medium transition-colors"
            >
              {saveSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saveSuccess ? 'Saved to Cloud!' : 'Save Current Template'}</span>
            </button>

            <button
              onClick={() => exportTemplateJson(template)}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] border border-[#3F3F46] rounded-lg text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-[#27272A] rounded-lg text-[#71717A] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab & Filter Bar */}
        <div className="px-6 py-3 border-b border-[#27272A] bg-[#141416] flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 bg-[#121214] p-1 rounded-lg border border-[#27272A]">
            <button
              onClick={() => setActiveTab('prebuilt')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeTab === 'prebuilt'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-[#71717A] hover:text-white'
              }`}
            >
              Pre-built Gallery
            </button>
            <button
              onClick={() => setActiveTab('my-templates')}
              className={`px-3 py-1 rounded-md font-medium transition-all ${
                activeTab === 'my-templates'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-[#71717A] hover:text-white'
              }`}
            >
              My Cloud Library ({savedTemplates.length})
            </button>
          </div>

          {activeTab === 'prebuilt' && (
            <div className="flex items-center space-x-1 font-mono text-[11px]">
              {(['all', 'rfid', 'logistics', 'retail'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md uppercase transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#27272A] text-emerald-400 font-bold border border-[#3F3F46]'
                      : 'text-[#71717A] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Templates Grid Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'prebuilt' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredPrebuilts.map((tpl) => (
                <div
                  key={tpl.id}
                  className="bg-[#121214] border border-[#27272A] hover:border-emerald-500/50 rounded-xl p-4 flex flex-col justify-between space-y-4 hover:shadow-lg transition-all group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#27272A] text-emerald-300 border border-[#3F3F46]">
                        {tpl.thumbnailBadge}
                      </span>
                      {tpl.template.rfidConfig.enabled && (
                        <span className="flex items-center space-x-1 text-[10px] text-purple-400 font-mono">
                          <Radio className="w-3 h-3" />
                          <span>UHF RFID</span>
                        </span>
                      )}
                    </div>

                    <h4 className="font-bold text-white text-xs group-hover:text-emerald-300 transition-colors">
                      {tpl.name}
                    </h4>
                    <p className="text-[11px] text-[#71717A] leading-relaxed">
                      {tpl.description}
                    </p>

                    <div className="text-[10px] text-[#52525B] font-mono">
                      Dimensions: {tpl.template.width}×{tpl.template.height} mm ({tpl.template.dpi} DPI)
                    </div>
                  </div>

                  <button
                    onClick={() => handleLoadTemplate(tpl)}
                    className="w-full py-1.5 bg-[#27272A] hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-colors"
                  >
                    Load into Designer
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div>
              {savedTemplates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {savedTemplates.map((t) => (
                    <div
                      key={t.id}
                      className="bg-[#121214] border border-[#27272A] rounded-xl p-4 space-y-3"
                    >
                      <h4 className="font-bold text-white text-xs">{t.name}</h4>
                      <p className="text-[10px] text-[#71717A] font-mono">
                        {t.width}×{t.height} mm • Updated: {new Date(t.updatedAt).toLocaleDateString()}
                      </p>
                      <button
                        onClick={() => {
                          setTemplate(t);
                          onClose();
                        }}
                        className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium"
                      >
                        Open Template
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 space-y-3 text-[#71717A]">
                  <Layers className="w-10 h-10 mx-auto text-[#3F3F46]" />
                  <p className="text-xs">No saved cloud templates yet.</p>
                  <p className="text-[11px]">
                    Click "Save Current Template" at the top to store designs in your cloud library.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#27272A] bg-[#121214] flex items-center justify-between text-xs text-[#71717A]">
          <span>Templates are fully compatible with ZPL-II thermal heads and Chainway CP30.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] text-white rounded-lg text-xs font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
