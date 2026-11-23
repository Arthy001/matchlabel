import {
  BarcodeElement,
  CanvasElement,
  Dpi,
  ImageElement,
  LabelTemplate,
  RfidConfig,
  ShapeElement,
  TextElement,
} from '@/types/label';
import { DatasetRow, SerializerConfig } from '@/types/data';
import { mmToDots } from './units';
import { DataInterpolator } from './data-interpolator';

export class ZplCompiler {
  /**
   * Compiles a LabelTemplate into raw ZPL-II print stream
   */
  public static compile(template: LabelTemplate, options: { quantity?: number } = {}): string {
    const dpi = template.dpi;
    const printWidthDots = mmToDots(template.width, dpi);
    const labelLengthDots = mmToDots(template.height, dpi);
    const quantity = options.quantity ?? 1;

    const zplLines: string[] = [];

    // Header
    zplLines.push('^XA'); // Start Format
    zplLines.push('^CI28'); // UTF-8 Encoding support
    zplLines.push(`^PW${printWidthDots}`); // Print Width
    zplLines.push(`^LL${labelLengthDots}`); // Label Length
    zplLines.push('^LH0,0'); // Label Home

    if (template.printSpeed) {
      zplLines.push(`^PR${template.printSpeed}`);
    }
    if (template.darkness) {
      zplLines.push(`~SD${template.darkness}`);
    }

    // 1. RFID Configuration Commands (if enabled)
    if (template.rfidConfig && template.rfidConfig.enabled) {
      zplLines.push(...this.compileRfid(template.rfidConfig));
    }

    // 2. Sort elements by zIndex
    const sortedElements = [...template.elements].sort((a, b) => a.zIndex - b.zIndex);

    // 3. Compile Visual Elements
    for (const elem of sortedElements) {
      if (elem.hidden) continue;
      const elementZpl = this.compileElement(elem, template);
      if (elementZpl) {
        zplLines.push(elementZpl);
      }
    }

    // Print Quantity
    zplLines.push(`^PQ${quantity},0,1,Y`);

    // Footer
    zplLines.push('^XZ'); // End Format

    return zplLines.join('\n');
  }

  /**
   * Compiles an entire array of dataset records into a continuous multi-label ZPL stream
   */
  public static compileBatch(
    template: LabelTemplate,
    rows: DatasetRow[],
    serializer?: SerializerConfig,
    options: { quantityPerRow?: number } = {}
  ): string {
    const qty = options.quantityPerRow ?? 1;
    const batchZpl: string[] = [];

    rows.forEach((row, idx) => {
      const interpolated = DataInterpolator.interpolateTemplate(template, row, idx, serializer);
      const labelZpl = this.compile(interpolated, { quantity: qty });
      batchZpl.push(labelZpl);
    });

    return batchZpl.join('\n\n');
  }

  /**
   * Compiles individual CanvasElement into ZPL
   */
  private static compileElement(elem: CanvasElement, template: LabelTemplate): string {
    const dpi = template.dpi;
    const x = mmToDots(elem.x, dpi);
    const y = mmToDots(elem.y, dpi);

    switch (elem.type) {
      case 'text':
        return this.compileText(elem as TextElement, x, y, dpi);
      case 'barcode':
      case 'qrcode':
      case 'datamatrix':
        return this.compileBarcode(elem as BarcodeElement, x, y, dpi);
      case 'rect':
      case 'circle':
      case 'line':
        return this.compileShape(elem as ShapeElement, x, y, dpi);
      case 'image':
        return this.compileImage(elem as ImageElement, x, y);
      default:
        return '';
    }
  }

  /**
   * Compiles Text element (^A0, ^FD, ^FS)
   */
  private static compileText(elem: TextElement, x: number, y: number, dpi: Dpi): string {
    // Height in dots: 1 pt approx 1.33 px / convert based on DPI
    // Standard formula: height_dots = (fontSize_pt * dpi) / 72
    const heightDots = Math.round((elem.fontSize * dpi) / 72);
    const widthDots = Math.round(heightDots * 0.85); // Standard font aspect ratio
    const font = elem.zplFont || '0';
    const orientation = this.getZplOrientation(elem.rotation);

    // Escape special ZPL characters: caret (^), tilde (~), backslash (\)
    const escapedText = elem.text.replace(/[\^~]/g, '');

    return `^FO${x},${y}^A${font}${orientation},${heightDots},${widthDots}^FD${escapedText}^FS`;
  }

  /**
   * Compiles Barcode elements (Code 128, QR Code, Data Matrix, etc.)
   */
  private static compileBarcode(elem: BarcodeElement, x: number, y: number, dpi: Dpi): string {
    const orientation = this.getZplOrientation(elem.rotation);
    const heightDots = mmToDots(elem.height, dpi);
    const barWidth = elem.barWidth || 2;
    const ratio = elem.ratio || 3.0;
    const showText = elem.showText ? 'Y' : 'N';

    switch (elem.barcodeType) {
      case 'code128':
        return `^FO${x},${y}^BY${barWidth},${ratio},${heightDots}^BC${orientation},${heightDots},${showText},N,N^FD${elem.data}^FS`;

      case 'code39':
        return `^FO${x},${y}^BY${barWidth},${ratio},${heightDots}^B3${orientation},N,${heightDots},${showText},N^FD${elem.data}^FS`;

      case 'ean13':
        return `^FO${x},${y}^BY${barWidth},${ratio},${heightDots}^BE${orientation},${heightDots},${showText},N^FD${elem.data}^FS`;

      case 'qrcode': {
        // QR Code magnification (1 to 10)
        const mag = Math.max(1, Math.min(10, Math.round(barWidth * 1.5)));
        const ecc = elem.errorCorrection || 'M';
        return `^FO${x},${y}^BQ${orientation},2,${mag},${ecc},7^FDQA,${elem.data}^FS`;
      }

      case 'datamatrix': {
        const dimDots = Math.max(10, Math.round(heightDots * 0.5));
        return `^FO${x},${y}^BX${orientation},${dimDots},200,,,,^FD${elem.data}^FS`;
      }

      case 'pdf417':
        return `^FO${x},${y}^BY${barWidth},${ratio},${heightDots}^B7${orientation},${heightDots},1,,,^FD${elem.data}^FS`;

      default:
        return `^FO${x},${y}^BY${barWidth},${ratio},${heightDots}^BC${orientation},${heightDots},${showText},N,N^FD${elem.data}^FS`;
    }
  }

  /**
   * Compiles Vector Shapes (^GB - Graphic Box / Circle / Line)
   */
  private static compileShape(elem: ShapeElement, x: number, y: number, dpi: Dpi): string {
    const widthDots = mmToDots(elem.width, dpi);
    const heightDots = mmToDots(elem.height, dpi);
    const thicknessDots = Math.max(1, mmToDots(elem.strokeWidth || 0.2, dpi));
    const roundness = elem.cornerRadius ? Math.min(8, Math.round(elem.cornerRadius)) : 0;

    if (elem.shapeType === 'circle' || elem.shapeType === 'ellipse') {
      return `^FO${x},${y}^GE${widthDots},${heightDots},${thicknessDots},B^FS`;
    }

    if (elem.shapeType === 'line') {
      return `^FO${x},${y}^GB${widthDots},${thicknessDots},${thicknessDots}^FS`;
    }

    return `^FO${x},${y}^GB${widthDots},${heightDots},${thicknessDots},B,${roundness}^FS`;
  }

  /**
   * Compiles Image Elements
   */
  private static compileImage(elem: ImageElement, x: number, y: number): string {
    if (elem.ditheredHex) {
      return `^FO${x},${y}${elem.ditheredHex}^FS`;
    }
    return '';
  }

  /**
   * Compiles RFID configuration into native ZPL RFID instructions
   */
  private static compileRfid(rfid: RfidConfig): string[] {
    const lines: string[] = [];

    // Set Antenna Power Level & Port: ^RS[antenna],,,[write_pwr],[read_pwr]
    lines.push(`^RS${rfid.antennaPort},,,${rfid.writePower},${rfid.readPower},N`);

    // Set Calibration Position Offset if defined
    if (rfid.positionOffset) {
      lines.push(`^RR${rfid.positionOffset}`);
    }

    // Set Retry count
    if (rfid.retryCount) {
      lines.push(`^RI${rfid.retryCount},${rfid.errorAction || 'N'}`);
    }

    // Write EPC Data
    if (rfid.epcData) {
      const format = rfid.epcDataType === 'ascii' ? 'A' : 'H';
      lines.push(`^RFW,${format},1,2,0^FD${rfid.epcData}^FS`);
    }

    // Write User Memory if configured
    if (rfid.userMemoryData) {
      lines.push(`^RFW,H,3,0,0^FD${rfid.userMemoryData}^FS`);
    }

    // Set Lock and Passwords if configured
    if (rfid.accessPassword && rfid.lockType && rfid.lockMemoryBank && rfid.lockMemoryBank !== 'None') {
      const blockCode = rfid.lockMemoryBank.charAt(0); // E for EPC, T for TID, U for User, A for Access
      lines.push(`^RFL,${rfid.accessPassword},${blockCode},${rfid.lockType}`);
    }

    return lines;
  }

  /**
   * Converts degree angles to ZPL orientation flags
   */
  private static getZplOrientation(degrees: number): 'N' | 'R' | 'I' | 'B' {
    const normalized = ((degrees % 360) + 360) % 360;
    if (normalized === 90) return 'R';
    if (normalized === 180) return 'I';
    if (normalized === 270) return 'B';
    return 'N';
  }
}
