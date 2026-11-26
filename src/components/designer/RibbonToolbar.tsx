'use client';

import React, { useState, useRef } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { TextElement } from '@/types/label';
import { ImageProcessor } from '@/lib/image-processor';
import { mmToDots } from '@/lib/units';
import {
  Type,
  Barcode,
  QrCode,
  Square,
  Circle,
  Minus,
  Image as ImageIcon,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  BringToFront,
  SendToBack,
  Copy,
  Trash2,
  FileCode,
  Printer,
  RotateCw,
  Undo2,
  Redo2,
  Flame,
  Cloud,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import { ZplPreviewModal } from './ZplPreviewModal';
import { GS1WizardModal } from './GS1WizardModal';
import { PrintheadCalibrateModal } from './PrintheadCalibrateModal';
import { CloudTemplateHubModal } from '@/components/cloud/CloudTemplateHubModal';
import { QuickGuideModal } from './QuickGuideModal';

export const RibbonToolbar: React.FC = () => {
  const {
    template,
    selectedElementId,
    addElement,
    updateElement,
    deleteElement,
    duplicateElement,
    bringForward,
    sendBackward,
    alignElement,
    centerOnCanvas,
    history,
    historyIndex,
    undo,
    redo,
  } = useDesignerStore();

  const [isZplModalOpen, setIsZplModalOpen] = useState(false);
  const [isGs1ModalOpen, setIsGs1ModalOpen] = useState(false);
  const [isCalibrateModalOpen, setIsCalibrateModalOpen] = useState(false);
  const [isCloudHubModalOpen, setIsCloudHubModalOpen] = useState(false);
  const [isQuickGuideOpen, setIsQuickGuideOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedElem = template.elements.find((el) => el.id === selectedElementId);
  const isText = selectedElem?.type === 'text';
  const textElem = isText ? (selectedElem as TextElement) : null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const img = await ImageProcessor.loadImage(file);
      const aspect = (img.naturalWidth || img.width) / (img.naturalHeight || img.height || 1);
      const widthMm = Math.min(35, Math.round(template.width * 0.4));
      const heightMm = Math.max(5, Math.round(widthMm / aspect));

      const widthDots = mmToDots(widthMm, template.dpi);
      const heightDots = mmToDots(heightMm, template.dpi);

      const processed = ImageProcessor.processImage(img, {
        widthDots,
        heightDots,
        threshold: 128,
        ditherMode: 'floyd-steinberg',
      });

      addElement('image', {
        name: file.name.replace(/\.[^/.]+$/, '').substring(0, 16) || 'Image',
        src: img.src,
        previewSrc: processed.previewDataUrl,
        ditheredHex: processed.zplGfa,
        width: widthMm,
        height: heightMm,
        threshold: 128,
        ditherMode: 'floyd-steinberg',
      });
    } catch (err) {
      console.error('Image upload failed:', err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <div className="h-10 bg-[#1C1C20] border-b border-[#27272A] flex items-center justify-between px-3 text-xs text-[#D4D4D8] select-none shrink-0 z-20 font-sans">
        {/* Left Section: Undo / Redo and Insert Tools */}
        <div className="flex items-center space-x-1">
          {/* Undo / Redo */}
          <div className="flex items-center space-x-0.5 border-r border-[#27272A] pr-2 mr-2">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              title="Undo (Ctrl+Z)"
              className="p-1.5 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white rounded disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
              className="p-1.5 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white rounded disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center space-x-1 border-r border-[#27272A] pr-2 mr-2">
            <span className="text-[10px] uppercase font-mono text-[#71717A] mr-1 hidden sm:inline">
              Insert:
            </span>

            <button
              onClick={() => addElement('text')}
              title="Insert Text Field"
              className="flex items-center space-x-1 px-2 py-1 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded text-[11px] font-medium transition-colors"
            >
              <Type className="w-3.5 h-3.5 text-blue-400" />
              <span>Text</span>
            </button>

          <button
            onClick={() => addElement('barcode')}
            title="Insert 1D Barcode (Code 128 / EAN)"
            className="flex items-center space-x-1 px-2 py-1 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded text-[11px] font-medium transition-colors"
          >
            <Barcode className="w-3.5 h-3.5 text-amber-400" />
            <span>1D Barcode</span>
          </button>

          <button
            onClick={() => addElement('qrcode')}
            title="Insert 2D QR Code"
            className="flex items-center space-x-1 px-2 py-1 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded text-[11px] font-medium transition-colors"
          >
            <QrCode className="w-3.5 h-3.5 text-purple-400" />
            <span>QR Code</span>
          </button>

          <button
            onClick={() => addElement('rect')}
            title="Insert Rectangle"
            className="p-1.5 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded transition-colors"
          >
            <Square className="w-3.5 h-3.5 text-emerald-400" />
          </button>

          <button
            onClick={() => addElement('circle')}
            title="Insert Circle"
            className="p-1.5 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded transition-colors"
          >
            <Circle className="w-3.5 h-3.5 text-pink-400" />
          </button>

          <button
            onClick={() => addElement('line')}
            title="Insert Line"
            className="p-1.5 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded transition-colors"
          >
            <Minus className="w-3.5 h-3.5 text-cyan-400" />
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            title="Insert Image / Logo (Floyd-Steinberg Dithered)"
            className="flex items-center space-x-1 px-2 py-1 bg-[#27272A]/70 hover:bg-[#3F3F46] hover:text-white rounded text-[11px] font-medium transition-colors"
          >
            <ImageIcon className="w-3.5 h-3.5 text-orange-400" />
            <span>Image</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />
        </div>
        </div>

        {/* Center: Selected Element Formatting Controls */}
        <div className="flex items-center space-x-1 flex-1 overflow-x-auto">
          {selectedElem ? (
            <>
              {isText && textElem && (
                <>
                  {/* Font Size & Weight */}
                  <div className="flex items-center space-x-1 bg-[#121214] px-1.5 py-0.5 rounded border border-[#27272A]">
                    <span className="text-[10px] text-[#71717A]">Size:</span>
                    <input
                      type="number"
                      value={textElem.fontSize}
                      onChange={(e) =>
                        updateElement(selectedElem.id, {
                          fontSize: parseInt(e.target.value, 10) || 8,
                        })
                      }
                      className="w-10 bg-transparent text-xs text-white text-center font-mono focus:outline-none"
                    />
                    <span className="text-[10px] text-[#71717A]">pt</span>
                  </div>

                  <button
                    onClick={() => updateElement(selectedElem.id, { bold: !textElem.bold })}
                    className={`p-1 rounded text-xs border ${
                      textElem.bold
                        ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50'
                        : 'bg-[#27272A]/60 text-[#A1A1AA] border-[#27272A] hover:text-white'
                    }`}
                  >
                    <Bold className="w-3 h-3" />
                  </button>

                  <button
                    onClick={() => updateElement(selectedElem.id, { italic: !textElem.italic })}
                    className={`p-1 rounded text-xs border ${
                      textElem.italic
                        ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50'
                        : 'bg-[#27272A]/60 text-[#A1A1AA] border-[#27272A] hover:text-white'
                    }`}
                  >
                    <Italic className="w-3 h-3" />
                  </button>

                  <div className="h-4 w-[1px] bg-[#27272A] mx-1" />

                  {/* Alignment */}
                  <button
                    onClick={() => updateElement(selectedElem.id, { align: 'left' })}
                    className={`p-1 rounded text-xs ${
                      textElem.align === 'left' || !textElem.align
                        ? 'bg-[#27272A] text-white'
                        : 'text-[#71717A] hover:text-white'
                    }`}
                  >
                    <AlignLeft className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateElement(selectedElem.id, { align: 'center' })}
                    className={`p-1 rounded text-xs ${
                      textElem.align === 'center'
                        ? 'bg-[#27272A] text-white'
                        : 'text-[#71717A] hover:text-white'
                    }`}
                  >
                    <AlignCenter className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateElement(selectedElem.id, { align: 'right' })}
                    className={`p-1 rounded text-xs ${
                      textElem.align === 'right'
                        ? 'bg-[#27272A] text-white'
                        : 'text-[#71717A] hover:text-white'
                    }`}
                  >
                    <AlignRight className="w-3 h-3" />
                  </button>
                </>
              )}

              <div className="h-4 w-[1px] bg-[#27272A] mx-1" />

              {/* Element Alignment Tools */}
              <div className="flex items-center space-x-0.5 bg-[#121214] p-0.5 rounded border border-[#27272A]">
                <button
                  onClick={() => alignElement(selectedElem.id, 'left')}
                  title="Align to Left Edge"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded"
                >
                  <AlignLeft className="w-3 h-3" />
                </button>
                <button
                  onClick={() => centerOnCanvas(selectedElem.id, 'horizontal')}
                  title="Center Horizontally on Canvas"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded"
                >
                  <AlignCenter className="w-3 h-3" />
                </button>
                <button
                  onClick={() => alignElement(selectedElem.id, 'right')}
                  title="Align to Right Edge"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded"
                >
                  <AlignRight className="w-3 h-3" />
                </button>
                <button
                  onClick={() => alignElement(selectedElem.id, 'top')}
                  title="Align to Top"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded text-[10px] font-mono"
                >
                  ▲
                </button>
                <button
                  onClick={() => centerOnCanvas(selectedElem.id, 'vertical')}
                  title="Center Vertically on Canvas"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded text-[10px] font-mono"
                >
                  ◆
                </button>
                <button
                  onClick={() => alignElement(selectedElem.id, 'bottom')}
                  title="Align to Bottom"
                  className="p-1 text-[#71717A] hover:text-white hover:bg-[#27272A] rounded text-[10px] font-mono"
                >
                  ▼
                </button>
              </div>

              <div className="h-4 w-[1px] bg-[#27272A] mx-1" />

              {/* Rotation */}
              <button
                onClick={() =>
                  updateElement(selectedElem.id, {
                    rotation: ((selectedElem.rotation || 0) + 90) % 360,
                  })
                }
                title="Rotate 90°"
                className="flex items-center space-x-1 px-1.5 py-0.5 bg-[#27272A]/60 hover:bg-[#3F3F46] text-[#A1A1AA] hover:text-white rounded text-[11px]"
              >
                <RotateCw className="w-3 h-3" />
                <span className="font-mono text-[10px]">{selectedElem.rotation}°</span>
              </button>

              {/* Layer Actions */}
              <button
                onClick={() => bringForward(selectedElem.id)}
                title="Bring Forward"
                className="p-1 text-[#A1A1AA] hover:text-white hover:bg-[#27272A] rounded"
              >
                <BringToFront className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => sendBackward(selectedElem.id)}
                title="Send Backward"
                className="p-1 text-[#A1A1AA] hover:text-white hover:bg-[#27272A] rounded"
              >
                <SendToBack className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => duplicateElement(selectedElem.id)}
                title="Duplicate (Ctrl+D)"
                className="p-1 text-[#A1A1AA] hover:text-white hover:bg-[#27272A] rounded"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => deleteElement(selectedElem.id)}
                title="Delete (Del)"
                className="p-1 text-[#A1A1AA] hover:text-red-400 hover:bg-red-950/30 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <span className="text-[11px] text-[#71717A] italic">
              Click an element on the canvas to inspect and format properties
            </span>
          )}
        </div>

        {/* Right Section: Help, Cloud Hub, GS1 Wizard & Print Trigger */}
        <div className="flex items-center space-x-2 border-l border-[#27272A] pl-2 ml-2">
          <button
            onClick={() => setIsQuickGuideOpen(true)}
            title="Quick Start Guide"
            className="flex items-center space-x-1 px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[11px] font-medium transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Guide</span>
          </button>

          <Link
            href="/help"
            target="_blank"
            title="Full Documentation & PDF Manual"
            className="flex items-center space-x-1 px-2 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded text-[11px] font-medium transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Docs</span>
          </Link>

          <button
            onClick={() => setIsCloudHubModalOpen(true)}
            title="Neon Cloud Template Hub (Sync & Share)"
            className="flex items-center space-x-1 px-2.5 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded text-[11px] font-medium transition-colors"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Cloud Hub</span>
          </button>

          <button
            onClick={() => setIsGs1ModalOpen(true)}
            title="GS1-128 Application Identifier Wizard"
            className="flex items-center space-x-1 px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded text-[11px] font-medium transition-colors"
          >
            <Barcode className="w-3.5 h-3.5" />
            <span>GS1-128</span>
          </button>

          <button
            onClick={() => setIsCalibrateModalOpen(true)}
            title="Printhead Calibration & Darkness"
            className="flex items-center space-x-1 px-2 py-1 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded text-[11px] font-medium transition-colors"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Calibrate</span>
          </button>

          <button
            onClick={() => setIsZplModalOpen(true)}
            className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] rounded text-[11px] font-medium border border-[#3F3F46] transition-colors"
          >
            <FileCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>ZPL</span>
          </button>

          <button
            onClick={() => setIsZplModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
        </div>
      </div>

      <ZplPreviewModal isOpen={isZplModalOpen} onClose={() => setIsZplModalOpen(false)} />
      <GS1WizardModal isOpen={isGs1ModalOpen} onClose={() => setIsGs1ModalOpen(false)} />
      <PrintheadCalibrateModal isOpen={isCalibrateModalOpen} onClose={() => setIsCalibrateModalOpen(false)} />
      <CloudTemplateHubModal isOpen={isCloudHubModalOpen} onClose={() => setIsCloudHubModalOpen(false)} />
      <QuickGuideModal isOpen={isQuickGuideOpen} onClose={() => setIsQuickGuideOpen(false)} />
    </>
  );
};
