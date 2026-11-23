'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import {
  TextElement,
  BarcodeElement,
  ImageElement,
  Dpi,
  BarcodeType,
} from '@/types/label';
import { ImageProcessor } from '@/lib/image-processor';
import { mmToDots } from '@/lib/units';
import {
  Sliders,
  Type,
  Barcode,
  Square,
  Image as ImageIcon,
  Radio,
  Move,
  Layers,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Trash2,
  Copy,
  ArrowUpToLine,
  ArrowDownToLine,
  QrCode,
  Circle,
  Minus,
} from 'lucide-react';

export const RightPropertyPanel: React.FC = () => {
  const [panelView, setPanelView] = useState<'properties' | 'layers'>('properties');
  const {
    template,
    selectedElementId,
    setSelectedElementId,
    updateElement,
    deleteElement,
    duplicateElement,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    toggleLock,
    toggleVisibility,
    updateTemplateMetadata,
    updateRfidConfig,
  } = useDesignerStore();

  const selectedElem = template.elements.find((el) => el.id === selectedElementId);
  const sortedLayers = [...template.elements].sort((a, b) => b.zIndex - a.zIndex);

  const handleImagePropertyChange = async (updates: Partial<ImageElement>) => {
    if (!selectedElem || selectedElem.type !== 'image') return;
    const imgElem = selectedElem as ImageElement;
    const newThreshold = updates.threshold ?? imgElem.threshold ?? 128;
    const newDitherMode = updates.ditherMode ?? imgElem.ditherMode ?? 'floyd-steinberg';
    const newInvert = updates.invert ?? imgElem.invert ?? false;
    const widthMm = updates.width ?? imgElem.width;
    const heightMm = updates.height ?? imgElem.height;

    try {
      const img = await ImageProcessor.loadImage(imgElem.src);
      const widthDots = mmToDots(widthMm, template.dpi);
      const heightDots = mmToDots(heightMm, template.dpi);
      const processed = ImageProcessor.processImage(img, {
        widthDots,
        heightDots,
        threshold: newThreshold,
        ditherMode: newDitherMode,
        invert: newInvert,
      });

      updateElement(selectedElem.id, {
        ...updates,
        threshold: newThreshold,
        ditherMode: newDitherMode,
        invert: newInvert,
        previewSrc: processed.previewDataUrl,
        ditheredHex: processed.zplGfa,
      });
    } catch (e) {
      console.error('Failed to re-process image:', e);
      updateElement(selectedElem.id, updates);
    }
  };

  return (
    <aside className="w-72 bg-[#18181B] border-l border-[#27272A] text-[#D4D4D8] flex flex-col shrink-0 select-none overflow-y-auto font-sans text-xs">
      {/* Top Tab Switcher */}
      <div className="flex border-b border-[#27272A] bg-[#141416] p-1 gap-1 shrink-0">
        <button
          type="button"
          onClick={() => setPanelView('properties')}
          className={`flex-1 py-1.5 rounded text-[11px] font-medium transition-colors flex items-center justify-center space-x-1.5 ${
            panelView === 'properties'
              ? 'bg-[#27272A] text-white shadow-xs'
              : 'text-[#71717A] hover:text-[#D4D4D8]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-emerald-400" />
          <span>Properties</span>
        </button>
        <button
          type="button"
          onClick={() => setPanelView('layers')}
          className={`flex-1 py-1.5 rounded text-[11px] font-medium transition-colors flex items-center justify-center space-x-1.5 ${
            panelView === 'layers'
              ? 'bg-[#27272A] text-white shadow-xs'
              : 'text-[#71717A] hover:text-[#D4D4D8]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span>Layers</span>
          <span className="text-[10px] bg-[#18181B] border border-[#3F3F46] px-1 rounded-full font-mono text-[#A1A1AA]">
            {template.elements.length}
          </span>
        </button>
      </div>

      {panelView === 'layers' ? (
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-white tracking-tight">Layers & Z-Index</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#27272A] text-[#A1A1AA] rounded border border-[#3F3F46]">
              {template.elements.length} items
            </span>
          </div>

          {/* Quick Actions for Selected Layer */}
          {selectedElem && (
            <div className="flex items-center justify-between bg-[#121214] border border-[#27272A] rounded p-1.5 text-[#A1A1AA]">
              <span className="text-[10px] truncate max-w-[90px] text-emerald-400 font-medium">
                {selectedElem.name}
              </span>
              <div className="flex items-center space-x-0.5">
                <button
                  type="button"
                  onClick={() => bringToFront(selectedElem.id)}
                  title="Bring to Front"
                  className="p-1 hover:text-white hover:bg-[#27272A] rounded"
                >
                  <ArrowUpToLine className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => bringForward(selectedElem.id)}
                  title="Bring Forward"
                  className="p-1 hover:text-white hover:bg-[#27272A] rounded"
                >
                  <ChevronUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => sendBackward(selectedElem.id)}
                  title="Send Backward"
                  className="p-1 hover:text-white hover:bg-[#27272A] rounded"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => sendToBack(selectedElem.id)}
                  title="Send to Back"
                  className="p-1 hover:text-white hover:bg-[#27272A] rounded"
                >
                  <ArrowDownToLine className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => duplicateElement(selectedElem.id)}
                  title="Duplicate"
                  className="p-1 hover:text-white hover:bg-[#27272A] rounded"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* Layers List (Sorted top to bottom by zIndex) */}
          <div className="space-y-1">
            {sortedLayers.map((el) => {
              const isSelected = el.id === selectedElementId;
              return (
                <div
                  key={el.id}
                  onClick={() => setSelectedElementId(el.id)}
                  className={`flex items-center justify-between px-2.5 py-2 rounded cursor-pointer transition-colors border ${
                    isSelected
                      ? 'bg-[#27272A] border-emerald-500/60 text-white'
                      : 'bg-[#121214] border-[#27272A] text-[#A1A1AA] hover:text-[#D4D4D8] hover:border-[#3F3F46]'
                  } ${el.hidden ? 'opacity-40' : ''}`}
                >
                  <div className="flex items-center space-x-2 min-w-0 flex-1 mr-2">
                    {el.type === 'text' && <Type className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                    {el.type === 'barcode' && <Barcode className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    {el.type === 'qrcode' && <QrCode className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                    {el.type === 'rect' && <Square className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    {el.type === 'circle' && <Circle className="w-3.5 h-3.5 text-pink-400 shrink-0" />}
                    {el.type === 'line' && <Minus className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                    {el.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-orange-400 shrink-0" />}
                    <span className="text-[11px] font-medium truncate">{el.name}</span>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    {/* Visibility */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVisibility(el.id);
                      }}
                      title={el.hidden ? 'Show element' : 'Hide element'}
                      className={`p-1 rounded hover:bg-[#3F3F46] transition-colors ${
                        el.hidden ? 'text-red-400' : 'text-[#71717A] hover:text-white'
                      }`}
                    >
                      {el.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>

                    {/* Lock */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLock(el.id);
                      }}
                      title={el.locked ? 'Unlock element' : 'Lock element'}
                      className={`p-1 rounded hover:bg-[#3F3F46] transition-colors ${
                        el.locked ? 'text-amber-400' : 'text-[#71717A] hover:text-white'
                      }`}
                    >
                      {el.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(el.id);
                      }}
                      title="Delete element"
                      className="p-1 rounded hover:bg-red-500/20 text-[#71717A] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}

            {template.elements.length === 0 && (
              <div className="text-center py-8 text-[#71717A] font-sans text-xs">
                No elements on canvas
              </div>
            )}
          </div>
        </div>
      ) : selectedElem ? (
        <div className="p-3.5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2.5">
            <div className="flex items-center space-x-2">
              {selectedElem.type === 'text' && <Type className="w-4 h-4 text-blue-400" />}
              {selectedElem.type === 'barcode' && <Barcode className="w-4 h-4 text-amber-400" />}
              {selectedElem.type === 'rect' && <Square className="w-4 h-4 text-emerald-400" />}
              {selectedElem.type === 'image' && <ImageIcon className="w-4 h-4 text-orange-400" />}
              <span className="font-semibold text-white tracking-tight">{selectedElem.name}</span>
            </div>
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => toggleVisibility(selectedElem.id)}
                title={selectedElem.hidden ? 'Show element' : 'Hide element'}
                className={`p-1 rounded hover:bg-[#27272A] transition-colors ${
                  selectedElem.hidden ? 'text-red-400' : 'text-[#71717A] hover:text-white'
                }`}
              >
                {selectedElem.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => toggleLock(selectedElem.id)}
                title={selectedElem.locked ? 'Unlock element' : 'Lock element'}
                className={`p-1 rounded hover:bg-[#27272A] transition-colors ${
                  selectedElem.locked ? 'text-amber-400' : 'text-[#71717A] hover:text-white'
                }`}
              >
                {selectedElem.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => duplicateElement(selectedElem.id)}
                title="Duplicate element"
                className="p-1 rounded hover:bg-[#27272A] text-[#71717A] hover:text-white transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => deleteElement(selectedElem.id)}
                title="Delete element"
                className="p-1 rounded hover:bg-red-500/20 text-[#71717A] hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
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
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 1;
                    if (selectedElem.type === 'image') {
                      handleImagePropertyChange({ width: val });
                    } else {
                      updateElement(selectedElem.id, { width: val });
                    }
                  }}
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
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 1;
                    if (selectedElem.type === 'image') {
                      handleImagePropertyChange({ height: val });
                    } else {
                      updateElement(selectedElem.id, { height: val });
                    }
                  }}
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
                      updateElement(selectedElem.id, { zplFont: e.target.value as TextElement['zplFont'] })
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

          {selectedElem.type === 'image' && (
            <div className="border-t border-[#27272A] pt-3 space-y-3">
              <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1">
                <ImageIcon className="w-3 h-3 text-orange-400" />
                <span>Monochrome Dithering</span>
              </span>

              {/* Preview Box */}
              {(selectedElem as ImageElement).previewSrc && (
                <div className="bg-[#121214] p-2 rounded border border-[#27272A] flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={(selectedElem as ImageElement).previewSrc}
                    alt="1-bit preview"
                    className="max-h-24 max-w-full object-contain border border-[#3F3F46] bg-white rounded p-1"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <span className="text-[10px] text-[#71717A] mt-1 font-mono">
                    {mmToDots(selectedElem.width, template.dpi)} x {mmToDots(selectedElem.height, template.dpi)} dots @ {template.dpi} DPI
                  </span>
                </div>
              )}

              {/* Algorithm */}
              <div>
                <label className="text-[10px] text-[#71717A]">Algorithm</label>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  <button
                    type="button"
                    onClick={() => handleImagePropertyChange({ ditherMode: 'floyd-steinberg' })}
                    className={`px-2 py-1.5 text-xs rounded transition-colors text-center ${
                      ((selectedElem as ImageElement).ditherMode || 'floyd-steinberg') === 'floyd-steinberg'
                        ? 'bg-orange-600/80 text-white font-medium border border-orange-500'
                        : 'bg-[#121214] text-[#A1A1AA] hover:text-white border border-[#27272A]'
                    }`}
                  >
                    Floyd-Steinberg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleImagePropertyChange({ ditherMode: 'threshold' })}
                    className={`px-2 py-1.5 text-xs rounded transition-colors text-center ${
                      (selectedElem as ImageElement).ditherMode === 'threshold'
                        ? 'bg-orange-600/80 text-white font-medium border border-orange-500'
                        : 'bg-[#121214] text-[#A1A1AA] hover:text-white border border-[#27272A]'
                    }`}
                  >
                    Threshold
                  </button>
                </div>
              </div>

              {/* Threshold Slider */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-[#71717A]">Threshold Level</label>
                  <span className="text-[10px] font-mono text-orange-400">
                    {(selectedElem as ImageElement).threshold ?? 128}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="245"
                  step="1"
                  value={(selectedElem as ImageElement).threshold ?? 128}
                  onChange={(e) =>
                    handleImagePropertyChange({ threshold: parseInt(e.target.value, 10) })
                  }
                  className="w-full mt-1.5 accent-orange-500 cursor-pointer"
                />
              </div>

              {/* Invert Checkbox */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="invertProp"
                  checked={(selectedElem as ImageElement).invert ?? false}
                  onChange={(e) => handleImagePropertyChange({ invert: e.target.checked })}
                  className="rounded bg-[#121214] border-[#27272A] text-orange-600 focus:ring-0"
                />
                <label htmlFor="invertProp" className="text-xs text-[#A1A1AA]">
                  Invert Monochrome (White on Black)
                </label>
              </div>
            </div>
          )}

          {/* Layer Stacking & Order */}
          <div className="border-t border-[#27272A] pt-3">
            <span className="text-[11px] font-semibold text-[#A1A1AA] uppercase tracking-wider flex items-center space-x-1 mb-2">
              <Layers className="w-3 h-3 text-emerald-400" />
              <span>Layer Order & Z-Index</span>
            </span>
            <div className="grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => bringToFront(selectedElem.id)}
                title="Bring to Front"
                className="p-1.5 bg-[#121214] hover:bg-[#27272A] text-[#A1A1AA] hover:text-white border border-[#27272A] rounded flex flex-col items-center justify-center transition-colors"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 mb-0.5 text-blue-400" />
                <span className="text-[9px]">Front</span>
              </button>
              <button
                type="button"
                onClick={() => bringForward(selectedElem.id)}
                title="Bring Forward"
                className="p-1.5 bg-[#121214] hover:bg-[#27272A] text-[#A1A1AA] hover:text-white border border-[#27272A] rounded flex flex-col items-center justify-center transition-colors"
              >
                <ChevronUp className="w-3.5 h-3.5 mb-0.5" />
                <span className="text-[9px]">Forward</span>
              </button>
              <button
                type="button"
                onClick={() => sendBackward(selectedElem.id)}
                title="Send Backward"
                className="p-1.5 bg-[#121214] hover:bg-[#27272A] text-[#A1A1AA] hover:text-white border border-[#27272A] rounded flex flex-col items-center justify-center transition-colors"
              >
                <ChevronDown className="w-3.5 h-3.5 mb-0.5" />
                <span className="text-[9px]">Backward</span>
              </button>
              <button
                type="button"
                onClick={() => sendToBack(selectedElem.id)}
                title="Send to Back"
                className="p-1.5 bg-[#121214] hover:bg-[#27272A] text-[#A1A1AA] hover:text-white border border-[#27272A] rounded flex flex-col items-center justify-center transition-colors"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 mb-0.5 text-amber-400" />
                <span className="text-[9px]">Back</span>
              </button>
            </div>
          </div>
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
