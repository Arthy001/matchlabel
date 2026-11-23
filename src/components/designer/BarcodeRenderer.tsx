'use client';

import React, { useMemo } from 'react';
import bwipjs from 'bwip-js';
import { BarcodeType } from '@/types/label';

interface BarcodeRendererProps {
  barcodeType: BarcodeType;
  data: string;
  showText?: boolean;
  altText?: string;
  zoom: number;
}

export const BarcodeRenderer: React.FC<BarcodeRendererProps> = ({
  barcodeType,
  data,
  showText = false,
  altText,
  zoom,
}) => {
  const is2D = barcodeType === 'qrcode' || barcodeType === 'datamatrix';

  const { svgMarkup, error } = useMemo(() => {
    if (!data || !data.trim()) {
      return { svgMarkup: null, error: 'Empty barcode data' };
    }

    try {
      // Map BarcodeType to bwip-js bcid
      let bcid = barcodeType as string;
      if (barcodeType === 'upca') bcid = 'upca';
      if (barcodeType === 'upce') bcid = 'upce';
      if (barcodeType === 'ean13') bcid = 'ean13';
      if (barcodeType === 'ean8') bcid = 'ean8';

      let rawSvg = bwipjs.toSVG({
        bcid,
        text: data,
        includetext: false,
        padding: 0,
      });

      // For 1D barcodes, allow non-uniform stretching to match label dimensions
      if (!is2D) {
        rawSvg = rawSvg.replace('<svg ', '<svg preserveAspectRatio="none" ');
      } else {
        rawSvg = rawSvg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid meet" ');
      }

      return { svgMarkup: rawSvg, error: null };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { svgMarkup: null, error: msg };
    }
  }, [barcodeType, data, is2D]);

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-1 bg-red-50 text-red-600 border border-dashed border-red-300 rounded text-[9px] font-mono select-none overflow-hidden">
        <span className="font-bold text-[9px]">Barcode Error</span>
        <span className="truncate max-w-full text-center text-[8px] opacity-80" title={error}>
          {error.replace(/^bwipp\.\w+:\s*/, '')}
        </span>
      </div>
    );
  }

  const displayText = altText || data;

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-0.5 bg-white overflow-hidden select-none">
      <div
        className="w-full flex-1 flex items-center justify-center overflow-hidden [&>svg]:w-full [&>svg]:h-full [&>svg]:max-h-full"
        dangerouslySetInnerHTML={{ __html: svgMarkup || '' }}
      />
      {showText && !is2D && (
        <span
          className="font-mono tracking-wider text-black mt-0.5 leading-none shrink-0 truncate max-w-full text-center font-semibold"
          style={{ fontSize: `${Math.max(7, Math.round(9 * zoom))}px` }}
        >
          {displayText}
        </span>
      )}
    </div>
  );
};
