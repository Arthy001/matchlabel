export type Unit = 'mm' | 'inch' | 'dot';
export type Dpi = 203 | 300 | 600;
export type Orientation = 'N' | 'R' | 'I' | 'B'; // Normal, Rotated 90, Inverted 180, Bottom-up 270

export type ElementType = 'text' | 'barcode' | 'qrcode' | 'datamatrix' | 'rect' | 'circle' | 'line' | 'image';

export type BarcodeType =
  | 'code128'
  | 'code39'
  | 'ean13'
  | 'ean8'
  | 'upca'
  | 'upce'
  | 'qrcode'
  | 'datamatrix'
  | 'pdf417';

export type VariableType = 'static' | 'counter' | 'datetime' | 'database' | 'prompt';

export interface VariableBinding {
  type: VariableType;
  // Counter settings
  prefix?: string;
  suffix?: string;
  startValue?: number;
  currentValue?: number;
  step?: number;
  padDigits?: number; // e.g. 5 for 00001
  // Date/Time settings
  dateFormat?: string; // e.g. YYYY-MM-DD, HH:mm:ss
  dateOffsetDays?: number;
  // Database / Prompt settings
  fieldName?: string;
  promptText?: string;
  defaultValue?: string;
}

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  x: number; // in mm
  y: number; // in mm
  width: number; // in mm
  height: number; // in mm
  rotation: number; // 0, 90, 180, 270 degrees
  locked?: boolean;
  hidden?: boolean;
  zIndex: number;
  variableBinding?: VariableBinding;
}

export interface TextElement extends BaseElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number; // in pt
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  align?: 'left' | 'center' | 'right';
  zplFont?: '0' | 'A' | 'B' | 'D' | 'E' | 'F' | 'G' | 'H'; // ZPL native font designation
  color?: string;
}

export interface BarcodeElement extends BaseElement {
  type: 'barcode' | 'qrcode' | 'datamatrix';
  barcodeType: BarcodeType;
  data: string;
  showText?: boolean;
  altText?: string;
  textPosition?: 'bottom' | 'top' | 'none';
  barWidth?: number; // module width in dots (1 to 10)
  ratio?: number; // wide to narrow bar ratio (2.0 to 3.0)
  errorCorrection?: 'L' | 'M' | 'Q' | 'H'; // for QR Code
}

export interface ShapeElement extends BaseElement {
  type: 'rect' | 'circle' | 'line';
  shapeType: 'rect' | 'roundRect' | 'circle' | 'ellipse' | 'line' | 'diagonalLine';
  strokeWidth: number; // in mm or dots
  strokeColor: string;
  fillColor?: string;
  cornerRadius?: number; // in mm (for roundRect)
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string; // Base64 data url
  previewSrc?: string; // 1-bit monochrome preview data url
  ditheredHex?: string; // Cached ZPL ^GFA binary hex
  threshold?: number; // 0 - 255 for black/white binarization
  ditherMode?: 'floyd-steinberg' | 'threshold';
  invert?: boolean;
}

export type CanvasElement = TextElement | BarcodeElement | ShapeElement | ImageElement;

export interface RfidConfig {
  enabled: boolean;
  // EPC Bank configuration
  epcData: string;
  epcDataType: 'hex' | 'ascii';
  epcLengthBits: number; // 96, 128, etc.
  // User Memory configuration
  userMemoryData?: string;
  userMemoryBlock?: number;
  // Locking & Passwords
  accessPassword?: string; // 8 Hex digits
  killPassword?: string; // 8 Hex digits
  lockMemoryBank?: 'EPC' | 'TID' | 'User' | 'Access' | 'None';
  lockType?: 'U' | 'L' | 'O' | 'P'; // Unlocked, Locked, Permanent Unlock, Permanent Lock
  // Hardware & Power settings
  readPower: number; // 0 to 30 dBm
  writePower: number; // 0 to 30 dBm
  antennaPort: 1 | 2;
  positionOffset: string; // e.g. "F0", "F10", "B5"
  retryCount: number; // 1 to 10
  errorAction: 'N' | 'P' | 'E'; // None, Pause, Error
}

export interface LabelTemplate {
  id: string;
  name: string;
  version: string;
  width: number; // in mm
  height: number; // in mm
  dpi: Dpi;
  unit: Unit;
  orientation: Orientation;
  gap: number; // gap between labels in mm
  printSpeed: number; // 2 to 14 ips
  darkness: number; // 0 to 30
  elements: CanvasElement[];
  rfidConfig: RfidConfig;
  createdAt: string;
  updatedAt: string;
}
