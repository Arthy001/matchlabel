import { Dpi, Unit } from '@/types/label';

// DPI constants:
// 203 DPI = 8 dots / mm
// 300 DPI = 11.811 dots / mm
// 600 DPI = 23.622 dots / mm

export function getDotsPerMm(dpi: Dpi): number {
  switch (dpi) {
    case 203:
      return 8; // 203.2 / 25.4
    case 300:
      return 11.811;
    case 600:
      return 23.622;
    default:
      return 8;
  }
}

export function mmToDots(mm: number, dpi: Dpi): number {
  return Math.round(mm * getDotsPerMm(dpi));
}

export function dotsToMm(dots: number, dpi: Dpi): number {
  return Math.round((dots / getDotsPerMm(dpi)) * 100) / 100;
}

export function inchToMm(inch: number): number {
  return Math.round(inch * 25.4 * 100) / 100;
}

export function mmToInch(mm: number): number {
  return Math.round((mm / 25.4) * 100) / 100;
}

export function convertUnit(value: number, from: Unit, to: Unit, dpi: Dpi): number {
  if (from === to) return value;

  // Convert from input to mm first
  let mm = value;
  if (from === 'inch') mm = inchToMm(value);
  else if (from === 'dot') mm = dotsToMm(value, dpi);

  // Convert from mm to target
  if (to === 'inch') return mmToInch(mm);
  if (to === 'dot') return mmToDots(mm, dpi);
  return mm;
}
