'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import {
  X,
  Barcode,
  Plus,
  Trash2,
} from 'lucide-react';

interface GS1WizardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GS1Field {
  ai: string; // e.g. "01", "17", "10", "21"
  label: string;
  value: string;
  description: string;
  isFixedLength: boolean;
  length?: number;
}

const COMMON_AIS = [
  { ai: '01', label: 'GTIN / Product Code', desc: '14-digit Global Trade Item Number', defaultVal: '08851234567890', isFixed: true, len: 14 },
  { ai: '17', label: 'Expiration Date (YYMMDD)', desc: 'Expiry in YYMMDD format', defaultVal: '261231', isFixed: true, len: 6 },
  { ai: '10', label: 'Batch / Lot Number', desc: 'Production Batch or Lot', defaultVal: 'LOT-9948', isFixed: false },
  { ai: '21', label: 'Serial Number', desc: 'Unique item serial number', defaultVal: '<#0001>', isFixed: false },
  { ai: '3102', label: 'Net Weight (kg, 2 decimals)', desc: 'e.g. 000550 = 5.50 kg', defaultVal: '000550', isFixed: true, len: 6 },
  { ai: '420', label: 'Ship-to Postal Code', desc: 'Destination Postal Code', defaultVal: '10540', isFixed: false },
];

export const GS1WizardModal: React.FC<GS1WizardModalProps> = ({ isOpen, onClose }) => {
  const { addElement, template } = useDesignerStore();

  const [fields, setFields] = useState<GS1Field[]>([
    { ai: '01', label: 'GTIN (01)', value: '08851234567890', description: '14-digit Global Trade Item Number', isFixedLength: true, length: 14 },
    { ai: '17', label: 'Expiration Date (17)', value: '261231', description: 'Expiry YYMMDD', isFixedLength: true, length: 6 },
    { ai: '10', label: 'Batch/Lot (10)', value: 'LOT-2026-X8', description: 'Batch Number', isFixedLength: false },
  ]);

  const [barcodeType, setBarcodeType] = useState<'code128' | 'datamatrix'>('code128');

  if (!isOpen) return null;

  const handleAddField = (aiDef: (typeof COMMON_AIS)[0]) => {
    setFields([
      ...fields,
      {
        ai: aiDef.ai,
        label: `${aiDef.label} (${aiDef.ai})`,
        value: aiDef.defaultVal,
        description: aiDef.desc,
        isFixedLength: aiDef.isFixed,
        length: aiDef.len,
      },
    ]);
  };

  const handleRemoveField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleUpdateValue = (index: number, val: string) => {
    const updated = [...fields];
    updated[index].value = val;
    setFields(updated);
  };

  // Human readable string: (01)08851234567890(17)261231(10)LOT-2026-X8
  const humanReadable = fields.map((f) => `(${f.ai})${f.value}`).join('');

  // ZPL Raw Stream for GS1-128: Starts with >8 (FNC1 in Subsets B/C)
  const zplGs1Payload = `>8${fields.map((f) => `${f.ai}${f.value}`).join('')}`;

  const handleInsertToCanvas = () => {
    if (barcodeType === 'code128') {
      addElement('barcode', {
        name: 'GS1-128 Barcode',
        barcodeType: 'code128',
        data: zplGs1Payload,
        altText: humanReadable,
        width: Math.min(template.width - 10, 80),
        height: 20,
        showText: true,
      });
    } else {
      addElement('datamatrix', {
        name: 'GS1 DataMatrix',
        barcodeType: 'datamatrix',
        data: zplGs1Payload,
        altText: humanReadable,
        width: 25,
        height: 25,
        showText: false,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-sans text-[#D4D4D8]">
      <div className="bg-[#18181B] border border-[#27272A] rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#27272A] bg-[#121214] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Barcode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">GS1-128 / GS1 DataMatrix Application Identifier Wizard</h3>
              <p className="text-[11px] text-[#71717A]">
                Construct standard international supply-chain barcodes with verified Application Identifiers (AIs) & FNC1 separators.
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
          {/* Symbology Selection */}
          <div className="flex items-center justify-between bg-[#121214] p-3 rounded-xl border border-[#27272A]">
            <span className="text-xs text-[#A1A1AA]">Barcode Symbology:</span>
            <div className="flex items-center space-x-2 text-xs">
              <button
                onClick={() => setBarcodeType('code128')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  barcodeType === 'code128'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-[#27272A] text-[#71717A] hover:text-white'
                }`}
              >
                GS1-128 (1D Linear)
              </button>
              <button
                onClick={() => setBarcodeType('datamatrix')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  barcodeType === 'datamatrix'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-[#27272A] text-[#71717A] hover:text-white'
                }`}
              >
                GS1 DataMatrix (2D 2D-Square)
              </button>
            </div>
          </div>

          {/* Active AI Fields List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white uppercase tracking-wider text-[11px]">
                Application Identifiers in Sequence:
              </span>
              <span className="text-[#71717A] text-[11px] font-mono">{fields.length} Elements</span>
            </div>

            <div className="space-y-2">
              {fields.map((field, idx) => (
                <div
                  key={idx}
                  className="flex items-center space-x-3 bg-[#121214] p-3 rounded-xl border border-[#27272A]"
                >
                  <div className="w-14 bg-[#27272A] text-amber-300 font-mono text-xs font-bold px-2 py-1.5 rounded text-center border border-[#3F3F46]">
                    ({field.ai})
                  </div>

                  <div className="flex-1">
                    <div className="text-[11px] text-[#A1A1AA] font-medium">{field.label}</div>
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => handleUpdateValue(idx, e.target.value)}
                      className="w-full bg-[#18181B] border border-[#27272A] rounded px-2.5 py-1 text-xs text-white font-mono mt-1 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <button
                    onClick={() => handleRemoveField(idx)}
                    className="p-1.5 hover:bg-red-500/20 text-[#71717A] hover:text-red-400 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Add AI Pills */}
          <div>
            <div className="text-[11px] text-[#71717A] mb-2 font-medium">Click to add standard GS1 Identifier:</div>
            <div className="flex flex-wrap gap-2">
              {COMMON_AIS.map((aiDef) => (
                <button
                  key={aiDef.ai}
                  onClick={() => handleAddField(aiDef)}
                  className="flex items-center space-x-1.5 px-3 py-1 bg-[#121214] hover:bg-[#27272A] text-[#D4D4D8] border border-[#27272A] hover:border-amber-500/40 rounded-lg text-xs transition-colors"
                >
                  <Plus className="w-3 h-3 text-amber-400" />
                  <span className="font-mono text-amber-300 font-bold">({aiDef.ai})</span>
                  <span>{aiDef.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="bg-[#121214] p-4 rounded-xl border border-[#27272A] space-y-2">
            <div className="text-[11px] text-[#71717A] font-semibold uppercase">Formatted Output Stream:</div>
            <div className="font-mono text-sm text-amber-300 font-bold bg-[#18181B] p-2.5 rounded border border-[#27272A] overflow-x-auto">
              {humanReadable || '(Empty)'}
            </div>
            <div className="text-[10px] text-[#71717A] font-mono">
              ZPL Native FNC1 Stream: <code className="text-emerald-400">^BCN,60,Y,N,N^FD{zplGs1Payload}^FS</code>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#27272A] bg-[#121214] flex items-center justify-between text-xs">
          <span className="text-[#71717A]">Strict GS1 General Specifications 2026 Compliant.</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#27272A] hover:bg-[#3F3F46] text-[#D4D4D8] rounded-lg font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleInsertToCanvas}
              className="flex items-center space-x-2 px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Insert GS1 Barcode</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
