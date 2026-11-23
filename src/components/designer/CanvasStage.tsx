'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { useDataStore } from '@/store/data-store';
import { DataInterpolator } from '@/lib/data-interpolator';
import { CanvasElement, TextElement, BarcodeElement, ShapeElement, ImageElement } from '@/types/label';
import { BarcodeRenderer } from './BarcodeRenderer';
import { Lock } from 'lucide-react';

const SCREEN_PIXELS_PER_MM = 3.7795; // 96 DPI standard scale

interface CanvasStageProps {
  onCursorMove?: (pos: { x: number; y: number } | null) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({ onCursorMove }) => {
  const {
    template,
    selectedElementId,
    setSelectedElementId,
    updateElement,
    deleteElement,
    zoom,
    undo,
    redo,
    commitHistory,
  } = useDesignerStore();

  const { datasets, activeDatasetId, previewRowIndex, serializer } = useDataStore();
  const activeDataset = datasets.find((d) => d.id === activeDatasetId);
  const activeRow = activeDataset?.rows[previewRowIndex];

  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const [mousePosMm, setMousePosMm] = useState<{ x: number; y: number } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; elemX: number; elemY: number } | null>(
    null
  );

  // Resize State
  const [resizingHandle, setResizingHandle] = useState<string | null>(null);
  const [resizeStart, setResizeStart] = useState<{
    x: number;
    y: number;
    elemX: number;
    elemY: number;
    elemW: number;
    elemH: number;
  } | null>(null);

  const canvasWidthPx = template.width * SCREEN_PIXELS_PER_MM * zoom;
  const canvasHeightPx = template.height * SCREEN_PIXELS_PER_MM * zoom;

  // Keyboard navigation & Shortcuts (Ctrl+Z Undo, Ctrl+Y Redo, Arrow Keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Handle Global Undo (Ctrl+Z / Cmd+Z)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
          e.preventDefault();
          undo();
          return;
        }
      }

      // Handle Global Redo (Ctrl+Y or Ctrl+Shift+Z)
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        if (!['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
          e.preventDefault();
          redo();
          return;
        }
      }

      if (!selectedElementId) return;
      if (['input', 'textarea', 'select'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        return;
      }

      const selectedElem = template.elements.find((el) => el.id === selectedElementId);
      if (!selectedElem || selectedElem.locked) return;

      const step = e.shiftKey ? 1.0 : 0.1;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateElement(selectedElementId, { x: Math.max(0, Math.round((selectedElem.x - step) * 10) / 10) });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateElement(selectedElementId, { x: Math.min(template.width, Math.round((selectedElem.x + step) * 10) / 10) });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateElement(selectedElementId, { y: Math.max(0, Math.round((selectedElem.y - step) * 10) / 10) });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateElement(selectedElementId, { y: Math.min(template.height, Math.round((selectedElem.y + step) * 10) / 10) });
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteElement(selectedElementId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, template, updateElement, deleteElement, undo, redo]);

  // Handle Drag Move
  const handleElementMouseDown = (e: React.MouseEvent, elem: CanvasElement) => {
    e.stopPropagation();
    setSelectedElementId(elem.id);
    if (elem.locked) return;
    setDraggingId(elem.id);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      elemX: elem.x,
      elemY: elem.y,
    });
  };

  // Handle Resize Start
  const handleResizeHandleMouseDown = (e: React.MouseEvent, handle: string, elem: CanvasElement) => {
    e.stopPropagation();
    if (elem.locked) return;
    setResizingHandle(handle);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      elemX: elem.x,
      elemY: elem.y,
      elemW: elem.width,
      elemH: elem.height,
    });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      // Calculate cursor position in mm relative to top-left of label
      if (labelRef.current) {
        const rect = labelRef.current.getBoundingClientRect();
        const cursorXMm = (e.clientX - rect.left) / (SCREEN_PIXELS_PER_MM * zoom);
        const cursorYMm = (e.clientY - rect.top) / (SCREEN_PIXELS_PER_MM * zoom);
        const clampedPos = {
          x: Math.round(cursorXMm * 10) / 10,
          y: Math.round(cursorYMm * 10) / 10,
        };
        setMousePosMm(clampedPos);
        onCursorMove?.(clampedPos);
      }

      // 1. Dragging element position
      if (draggingId && dragStart) {
        const deltaX = (e.clientX - dragStart.x) / (SCREEN_PIXELS_PER_MM * zoom);
        const deltaY = (e.clientY - dragStart.y) / (SCREEN_PIXELS_PER_MM * zoom);

        const newX = Math.max(0, Math.min(template.width - 1, Math.round((dragStart.elemX + deltaX) * 10) / 10));
        const newY = Math.max(0, Math.min(template.height - 1, Math.round((dragStart.elemY + deltaY) * 10) / 10));

        updateElement(draggingId, { x: newX, y: newY }, false);
        return;
      }

      // 2. Resizing element
      if (resizingHandle && resizeStart && selectedElementId) {
        const deltaX = (e.clientX - resizeStart.x) / (SCREEN_PIXELS_PER_MM * zoom);
        const deltaY = (e.clientY - resizeStart.y) / (SCREEN_PIXELS_PER_MM * zoom);

        let newW = resizeStart.elemW;
        let newH = resizeStart.elemH;
        let newX = resizeStart.elemX;
        let newY = resizeStart.elemY;

        if (resizingHandle.includes('e')) newW = Math.max(2, resizeStart.elemW + deltaX);
        if (resizingHandle.includes('s')) newH = Math.max(2, resizeStart.elemH + deltaY);
        if (resizingHandle.includes('w')) {
          const proposedW = resizeStart.elemW - deltaX;
          if (proposedW > 2) {
            newW = proposedW;
            newX = resizeStart.elemX + deltaX;
          }
        }
        if (resizingHandle.includes('n')) {
          const proposedH = resizeStart.elemH - deltaY;
          if (proposedH > 2) {
            newH = proposedH;
            newY = resizeStart.elemY + deltaY;
          }
        }

        updateElement(selectedElementId, {
          x: Math.round(newX * 10) / 10,
          y: Math.round(newY * 10) / 10,
          width: Math.round(newW * 10) / 10,
          height: Math.round(newH * 10) / 10,
        }, false);
      }
    },
    [draggingId, dragStart, resizingHandle, resizeStart, selectedElementId, zoom, template, updateElement, onCursorMove]
  );

  const handleMouseUp = () => {
    if (draggingId || resizingHandle) {
      commitHistory();
    }
    setDraggingId(null);
    setDragStart(null);
    setResizingHandle(null);
    setResizeStart(null);
  };

  // Generate Metric Ruler Ticks (every 1mm, 5mm, 10mm)
  const rulerTicksX = Array.from({ length: Math.ceil(template.width / 10) + 2 });
  const rulerTicksY = Array.from({ length: Math.ceil(template.height / 10) + 2 });

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        setMousePosMm(null);
        onCursorMove?.(null);
        handleMouseUp();
      }}
      onClick={() => setSelectedElementId(null)}
      className="flex-1 bg-[#121214] overflow-auto flex flex-col relative select-none"
    >
      {/* Top Metric Ruler */}
      <div className="h-6 bg-[#18181B] border-b border-[#27272A] flex shrink-0 sticky top-0 z-10 pl-6 text-[9px] font-mono text-[#71717A]">
        <div className="relative h-full flex-1">
          {rulerTicksX.map((_, i) => {
            const mmVal = i * 10;
            const xPx = mmVal * SCREEN_PIXELS_PER_MM * zoom;
            return (
              <div
                key={i}
                className="absolute top-0 flex flex-col items-center"
                style={{ left: `${xPx + 48}px` }}
              >
                <span className="leading-none pt-0.5 text-[9px]">{mmVal}</span>
                <div className="h-2 w-[1px] bg-[#3F3F46] mt-0.5" />
              </div>
            );
          })}

          {/* Red Cursor Guide Tick */}
          {mousePosMm && (
            <div
              className="absolute top-0 bottom-0 w-[1.5px] bg-red-500 z-20 pointer-events-none transition-transform duration-75"
              style={{
                left: `${mousePosMm.x * SCREEN_PIXELS_PER_MM * zoom + 48}px`,
              }}
            />
          )}
        </div>
      </div>

      {/* Main Canvas Area with Left Ruler */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Left Metric Ruler */}
        <div className="w-6 bg-[#18181B] border-r border-[#27272A] shrink-0 sticky left-0 z-10 text-[9px] font-mono text-[#71717A] pt-12">
          <div className="relative w-full h-full">
            {rulerTicksY.map((_, i) => {
              const mmVal = i * 10;
              const yPx = mmVal * SCREEN_PIXELS_PER_MM * zoom;
              return (
                <div
                  key={i}
                  className="absolute left-0 right-0 flex items-center justify-end pr-1"
                  style={{ top: `${yPx}px` }}
                >
                  <span className="text-[8px] mr-1">{mmVal}</span>
                  <div className="w-2 h-[1px] bg-[#3F3F46]" />
                </div>
              );
            })}

            {/* Red Cursor Guide Tick on Left Ruler */}
            {mousePosMm && (
              <div
                className="absolute left-0 right-0 h-[1.5px] bg-red-500 z-20 pointer-events-none transition-transform duration-75"
                style={{
                  top: `${mousePosMm.y * SCREEN_PIXELS_PER_MM * zoom}px`,
                }}
              />
            )}
          </div>
        </div>

        {/* Center Workbench Stage */}
        <div className="flex-1 overflow-auto flex items-center justify-center p-16 relative">
          {/* Engineering CAD Dot Grid Pattern */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(#52525B 1px, transparent 1px)`,
              backgroundSize: `${10 * zoom * (SCREEN_PIXELS_PER_MM / 3.7795)}px ${10 * zoom * (SCREEN_PIXELS_PER_MM / 3.7795)}px`,
            }}
          />

          {/* Realistic Thermal Roll Backing Paper (Liner) */}
          <div
            className="relative bg-[#201F1D] p-3 rounded-md shadow-2xl border border-[#383733]"
            style={{
              width: `${canvasWidthPx + 24 * zoom}px`,
              minHeight: `${canvasHeightPx + 24 * zoom}px`,
            }}
          >
            {/* Realistic Die-Cut Label */}
            <div
              ref={labelRef}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-[3px] shadow-lg overflow-hidden border border-slate-300"
              style={{
                width: `${canvasWidthPx}px`,
                height: `${canvasHeightPx}px`,
                minWidth: `${canvasWidthPx}px`,
                minHeight: `${canvasHeightPx}px`,
              }}
            >
              {/* RFID Inlay Antenna Watermark (When RFID is enabled) */}
              {template.rfidConfig.enabled && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-25">
                  <div className="relative border-2 border-dashed border-purple-800 rounded-lg p-4 flex flex-col items-center justify-center w-3/4 h-2/3">
                    {/* Simulated RFID Loop Antenna Coils */}
                    <div className="w-full h-full border border-purple-900 rounded flex items-center justify-center relative">
                      <div className="w-6 h-6 bg-purple-900/60 rounded flex items-center justify-center text-[7px] font-mono text-purple-200 font-bold">
                        IC
                      </div>
                    </div>
                    <span className="absolute bottom-1 text-[8px] font-mono text-purple-900 font-bold uppercase tracking-widest">
                      UHF RFID EPC GEN2 INLAY
                    </span>
                  </div>
                </div>
              )}

              {/* Render Canvas Elements */}
              {template.elements.map((elem) => {
                if (elem.hidden) return null;
                const isSelected = elem.id === selectedElementId;
                const elemXPx = elem.x * SCREEN_PIXELS_PER_MM * zoom;
                const elemYPx = elem.y * SCREEN_PIXELS_PER_MM * zoom;
                const elemWidthPx = elem.width * SCREEN_PIXELS_PER_MM * zoom;
                const elemHeightPx = elem.height * SCREEN_PIXELS_PER_MM * zoom;

                return (
                  <div
                    key={elem.id}
                    onMouseDown={(e) => handleElementMouseDown(e, elem)}
                    className={`absolute transition-shadow ${
                      elem.locked ? 'cursor-default' : 'cursor-move'
                    } ${
                      isSelected
                        ? elem.locked
                          ? 'ring-1.5 ring-amber-500/80 ring-offset-0 z-30'
                          : 'ring-1.5 ring-emerald-500 ring-offset-0 z-30'
                        : 'hover:ring-1 hover:ring-emerald-400/60'
                    }`}
                    style={{
                      left: `${elemXPx}px`,
                      top: `${elemYPx}px`,
                      width: `${elemWidthPx}px`,
                      height: `${elemHeightPx}px`,
                      transform: `rotate(${elem.rotation || 0}deg)`,
                      zIndex: elem.zIndex,
                    }}
                  >
                    {/* Locked Indicator Badge */}
                    {elem.locked && isSelected && (
                      <div className="absolute -top-2.5 -right-2.5 bg-amber-600 text-white rounded-full p-0.5 shadow z-50 pointer-events-none">
                        <Lock className="w-2.5 h-2.5" />
                      </div>
                    )}
                    {/* 1. Text Element Rendering */}
                    {elem.type === 'text' && (
                      <div
                        className="w-full h-full flex items-center overflow-hidden font-sans select-none text-black"
                        style={{
                          fontSize: `${(elem as TextElement).fontSize * 1.33 * zoom}px`,
                          fontWeight: (elem as TextElement).bold ? 'bold' : 'normal',
                          fontStyle: (elem as TextElement).italic ? 'italic' : 'normal',
                          justifyContent:
                            (elem as TextElement).align === 'center'
                              ? 'center'
                              : (elem as TextElement).align === 'right'
                              ? 'flex-end'
                              : 'flex-start',
                          lineHeight: 1.15,
                          whiteSpace: 'pre-wrap',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        {DataInterpolator.interpolate((elem as TextElement).text, activeRow, previewRowIndex, serializer)}
                      </div>
                    )}

                    {/* 2. Real Barcode & QR Code Rendering (bwip-js) */}
                    {(elem.type === 'barcode' || elem.type === 'qrcode' || elem.type === 'datamatrix') && (
                      <BarcodeRenderer
                        barcodeType={
                          (elem as BarcodeElement).barcodeType ||
                          (elem.type === 'qrcode' ? 'qrcode' : elem.type === 'datamatrix' ? 'datamatrix' : 'code128')
                        }
                        data={DataInterpolator.interpolate((elem as BarcodeElement).data, activeRow, previewRowIndex, serializer)}
                        showText={(elem as BarcodeElement).showText}
                        altText={
                          (elem as BarcodeElement).altText
                            ? DataInterpolator.interpolate((elem as BarcodeElement).altText || '', activeRow, previewRowIndex, serializer)
                            : undefined
                        }
                        zoom={zoom}
                      />
                    )}

                    {/* 4. Shapes Rendering */}
                    {elem.type === 'rect' && (
                      <div
                        className="w-full h-full"
                        style={{
                          borderWidth: `${Math.max(1, (elem as ShapeElement).strokeWidth * SCREEN_PIXELS_PER_MM * zoom)}px`,
                          borderColor: (elem as ShapeElement).strokeColor || '#000000',
                          borderRadius: `${((elem as ShapeElement).cornerRadius || 0) * SCREEN_PIXELS_PER_MM * zoom}px`,
                          backgroundColor: (elem as ShapeElement).fillColor || 'transparent',
                        }}
                      />
                    )}

                    {elem.type === 'circle' && (
                      <div
                        className="w-full h-full rounded-full"
                        style={{
                          borderWidth: `${Math.max(1, (elem as ShapeElement).strokeWidth * SCREEN_PIXELS_PER_MM * zoom)}px`,
                          borderColor: (elem as ShapeElement).strokeColor || '#000000',
                          backgroundColor: (elem as ShapeElement).fillColor || 'transparent',
                        }}
                      />
                    )}

                    {elem.type === 'line' && (
                      <div
                        className="w-full"
                        style={{
                          height: `${Math.max(1, (elem as ShapeElement).strokeWidth * SCREEN_PIXELS_PER_MM * zoom)}px`,
                          backgroundColor: (elem as ShapeElement).strokeColor || '#000000',
                          marginTop: `${elemHeightPx / 2}px`,
                        }}
                      />
                    )}

                    {/* 5. Image / Logo Rendering */}
                    {elem.type === 'image' && (
                      <div className="w-full h-full flex items-center justify-center overflow-hidden bg-white/20">
                        {((elem as ImageElement).previewSrc || (elem as ImageElement).src) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={(elem as ImageElement).previewSrc || (elem as ImageElement).src}
                            alt={elem.name}
                            className="w-full h-full object-contain pointer-events-none select-none"
                            style={{ imageRendering: 'pixelated' }}
                          />
                        ) : (
                          <div className="text-[9px] text-[#71717A] font-mono text-center p-1">No Image Data</div>
                        )}
                      </div>
                    )}

                    {/* 8-Point Transform Handles (CAD / Desktop Precision Box) */}
                    {isSelected && !elem.locked && (
                      <>
                        {/* 4 Corners */}
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'nw', elem)}
                          className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-white border border-[#27272A] rounded-[1px] cursor-nwse-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'ne', elem)}
                          className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-white border border-[#27272A] rounded-[1px] cursor-nesw-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'sw', elem)}
                          className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-white border border-[#27272A] rounded-[1px] cursor-nesw-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'se', elem)}
                          className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-white border border-[#27272A] rounded-[1px] cursor-nwse-resize z-40 hover:bg-emerald-400"
                        />

                        {/* 4 Mid-points */}
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'n', elem)}
                          className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-[#27272A] rounded-[1px] cursor-ns-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 's', elem)}
                          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 bg-white border border-[#27272A] rounded-[1px] cursor-ns-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'w', elem)}
                          className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-2 h-2 bg-white border border-[#27272A] rounded-[1px] cursor-ew-resize z-40 hover:bg-emerald-400"
                        />
                        <div
                          onMouseDown={(e) => handleResizeHandleMouseDown(e, 'e', elem)}
                          className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2 h-2 bg-white border border-[#27272A] rounded-[1px] cursor-ew-resize z-40 hover:bg-emerald-400"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tear-off Perforation Line simulation */}
            <div className="w-full border-b border-dashed border-[#52525B] mt-2" />
          </div>
        </div>
      </div>
    </div>
  );
};
