'use client';

import React from 'react';
import { useDesignerStore } from '@/store/designer-store';
import {
  CanvasElement,
  TextElement,
  BarcodeElement,
  ShapeElement,
  Dpi,
  BarcodeType,
} from '@/types/label';
import {
  Sliders,
  Type,
  Barcode,
  Square,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Radio,
  HelpCircle,
  Hash,
  Move,
  Maximize,
  RotateCw,
} from 'lucide-react';

export const RightPropertyPanel: React.FC = () => {
  const {
    template,
    selectedElementId,
    updateElement,
    updateTemplateMetadata,
    updateRfidConfig,
  } = useDesignerStore();

  const selectedElem = template.elements.find((el) => el.id === selectedElementId);

  return (
    <aside className="w-72 bg-[#18181B] border-l border-[#27272A] text-[#D4D4D8] flex flex-col shrink-0 select-none overflow-y-auto font-sans text-xs">
      {selectedElem ? (
        <div className="p-3.5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
            <div className="flex items-center space-x-2">
              {selectedElem.type === 'text' && <Type className="w-4 h-4 text-blue-400" />}
              {selectedElem.type === 'barcode' && <Barcode className="w-4 h-4 text-amber-400" />}
              {selectedElem.type === 'rect' && <Square className="w-4 h-4 text-emerald-400" />}
              <span className="font-semibold text-white tracking-tight">{selectedElem.name}</span>
            </div>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 bg-[#27272A] text-[#A1A1AA] rounded border border-[#3F3F46]">
              {selectedElem.type}
            </span>
          </div>

          {/* Transform & Geometry (Metric mm) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1">
                <Move className="w-3 h-3 text-[#71717A]" />
                <span>Geometry (mm)</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                  <span>X Position</span>
                  <span className="font-mono">mm</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedElem.x}
                  onChange={(e) => updateElement(selectedElem.id, { x: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 mt-0.5"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                  <span>Y Position</span>
                  <span className="font-mono">mm</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedElem.y}
                  onChange={(e) => updateElement(selectedElem.id, { y: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 mt-0.5"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                  <span>Width</span>
                  <span className="font-mono">mm</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedElem.width}
                  onChange={(e) => updateElement(selectedElem.id, { width: parseFloat(e.target.value) || 1 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 mt-0.5"
                />
              </div>

              <div>
                <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                  <span>Height</span>
                  <span className="font-mono">mm</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={selectedElem.height}
                  onChange={(e) => updateElement(selectedElem.id, { height: parseFloat(e.target.value) || 1 })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 mt-0.5"
                />
              </div>
            </div>

            {/* Rotation Buttons */}
            <div className="mt-2.5">
              <label className="text-[10px] text-[#71717A]">Rotation Angle</label>
              <div className="grid grid-cols-4 gap-1 mt-1 font-mono">
                {[0, 90, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    onClick={() => updateElement(selectedElem.id, { rotation: deg })}
                    className={`py-0.5 text-[11px] rounded transition-colors ${
                      selectedElem.rotation === deg
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-[#121214] text-[#A1A1AA] hover:text-white border border-[#27272A]'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Type-Specific Properties */}
          {selectedElem.type === 'text' && (
            <div className="border-t border-[#27272A] pt-3 space-y-3">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1">
                <Type className="w-3 h-3 text-blue-400" />
                <span>Text Content</span>
              </span>

              <div>
                <label className="text-[10px] text-[#71717A]">String Value</label>
                <textarea
                  rows={3}
                  value={(selectedElem as TextElement).text}
                  onChange={(e) => updateElement(selectedElem.id, { text: e.target.value })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded p-2 text-xs text-white focus:outline-none focus:border-emerald-500 mt-1 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-[#71717A]">Font Size (pt)</label>
                  <input
                    type="number"
                    value={(selectedElem as TextElement).fontSize}
                    onChange={(e) =>
                      updateElement(selectedElem.id, { fontSize: parseInt(e.target.value, 10) || 8 })
                    }
                    className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none mt-1"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#71717A]">Native ZPL Font</label>
                  <select
                    value={(selectedElem as TextElement).zplFont || '0'}
                    onChange={(e) =>
                      updateElement(selectedElem.id, { zplFont: e.target.value as any })
                    }
                    className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white focus:outline-none mt-1"
                  >
                    <option value="0">Font 0 (Scalable)</option>
                    <option value="A">Font A (Matrix)</option>
                    <option value="B">Font B</option>
                    <option value="D">Font D</option>
                    <option value="E">Font E</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {(selectedElem.type === 'barcode' || selectedElem.type === 'qrcode') && (
            <div className="border-t border-[#27272A] pt-3 space-y-3">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1">
                <Barcode className="w-3 h-3 text-amber-400" />
                <span>Barcode Symbology</span>
              </span>

              <div>
                <label className="text-[10px] text-[#71717A]">Format</label>
                <select
                  value={(selectedElem as BarcodeElement).barcodeType}
                  onChange={(e) =>
                    updateElement(selectedElem.id, { barcodeType: e.target.value as BarcodeType })
                  }
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1.5 text-xs text-white focus:outline-none mt-1"
                >
                  <option value="code128">Code 128 (Standard Industrial)</option>
                  <option value="code39">Code 39</option>
                  <option value="ean13">EAN-13 (GS1 Retail)</option>
                  <option value="qrcode">QR Code (2D Matrix)</option>
                  <option value="datamatrix">Data Matrix (ECC 200)</option>
                  <option value="pdf417">PDF417 (Stacked)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-[#71717A]">Barcode Data Payload</label>
                <input
                  type="text"
                  value={(selectedElem as BarcodeElement).data}
                  onChange={(e) => updateElement(selectedElem.id, { data: e.target.value })}
                  className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1.5 text-xs text-emerald-400 font-mono focus:outline-none focus:border-emerald-500 mt-1"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="showTextProp"
                  checked={(selectedElem as BarcodeElement).showText ?? true}
                  onChange={(e) => updateElement(selectedElem.id, { showText: e.target.checked })}
                  className="rounded bg-[#121214] border-[#27272A] text-emerald-600 focus:ring-0"
                />
                <label htmlFor="showTextProp" className="text-xs text-[#A1A1AA]">
                  Human-readable text line
                </label>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Template & Printer Global Properties */
        <div className="p-3.5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#27272A] pb-2.5">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-white tracking-tight">Label Roll & Printer</span>
          </div>

          <div>
            <label className="text-[10px] text-[#71717A]">Label Template Name</label>
            <input
              type="text"
              value={template.name}
              onChange={(e) => updateTemplateMetadata({ name: e.target.value })}
              className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 mt-1 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                <span>Width</span>
                <span className="font-mono">mm</span>
              </label>
              <input
                type="number"
                value={template.width}
                onChange={(e) =>
                  updateTemplateMetadata({ width: parseFloat(e.target.value) || 10 })
                }
                className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none mt-1"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                <span>Height</span>
                <span className="font-mono">mm</span>
              </label>
              <input
                type="number"
                value={template.height}
                onChange={(e) =>
                  updateTemplateMetadata({ height: parseFloat(e.target.value) || 10 })
                }
                className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#71717A]">Printer DPI</label>
              <select
                value={template.dpi}
                onChange={(e) =>
                  updateTemplateMetadata({ dpi: parseInt(e.target.value, 10) as Dpi })
                }
                className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white focus:outline-none mt-1 font-mono"
              >
                <option value="203">203 DPI (8 d/mm)</option>
                <option value="300">300 DPI (12 d/mm)</option>
                <option value="600">600 DPI (24 d/mm)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-[#71717A] flex items-center justify-between">
                <span>Gap Pitch</span>
                <span className="font-mono">mm</span>
              </label>
              <input
                type="number"
                value={template.gap}
                onChange={(e) =>
                  updateTemplateMetadata({ gap: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-[#121214] border border-[#27272A] rounded px-2 py-1 text-xs text-white font-mono focus:outline-none mt-1"
              />
            </div>
          </div>

          {/* Quick RFID Toggle Section */}
          <div className="border-t border-[#27272A] pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1">
                <Radio className="w-3 h-3 text-purple-400" />
                <span>RFID Inlay (CP30)</span>
              </span>
              <input
                type="checkbox"
                checked={template.rfidConfig.enabled}
                onChange={(e) => updateRfidConfig({ enabled: e.target.checked })}
                className="rounded bg-[#121214] border-[#27272A] text-purple-600 focus:ring-0"
              />
            </div>
            {template.rfidConfig.enabled && (
              <div className="bg-[#121214] p-2.5 rounded border border-purple-500/20 space-y-2">
                <div>
                  <label className="text-[10px] text-[#71717A]">EPC Hex String</label>
                  <input
                    type="text"
                    value={template.rfidConfig.epcData}
                    onChange={(e) => updateRfidConfig({ epcData: e.target.value })}
                    className="w-full bg-[#18181B] border border-[#27272A] rounded px-2 py-1 text-[11px] text-purple-300 font-mono focus:outline-none mt-0.5"
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#71717A]">
                  <span>Power: {template.rfidConfig.writePower} dBm</span>
                  <span>Port {template.rfidConfig.antennaPort}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
