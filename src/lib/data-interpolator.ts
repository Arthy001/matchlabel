import { CanvasElement, LabelTemplate, RfidConfig } from '@/types/label';
import { DatasetRow, SerializerConfig } from '@/types/data';

export class DataInterpolator {
  /**
   * Interpolates dynamic variables in a string (e.g. {{TrackingNo}}, {{DATE}}, <#0001>)
   */
  public static interpolate(
    text: string,
    row?: DatasetRow,
    rowIndex: number = 0,
    serializer?: SerializerConfig
  ): string {
    if (!text) return '';

    let result = text;

    // 1. Replace Excel/CSV Row columns {{ColumnName}}
    if (row) {
      Object.keys(row).forEach((col) => {
        const val = String(row[col] ?? '');
        const regex = new RegExp(`{{\\s*${col}\\s*}}`, 'gi');
        result = result.replace(regex, val);
      });
    }

    // 2. Replace Serial Numbers: <#0001>, <#SN>, <#AUTO>
    if (serializer) {
      const currentNum = serializer.startValue + rowIndex * serializer.step;
      const padded = String(currentNum).padStart(serializer.padDigits, '0');
      const fullSerial = `${serializer.prefix}${padded}${serializer.suffix}`;

      result = result.replace(/<#(0+|\w+)>/gi, fullSerial);
      result = result.replace(/{{SERIAL}}/gi, fullSerial);
      result = result.replace(/{{SN}}/gi, fullSerial);
    }

    // 3. Replace System Date / Time
    const now = new Date();
    const isoDate = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const isoTime = now.toTimeString().split(' ')[0]; // HH:mm:ss

    result = result.replace(/{{DATE}}/gi, isoDate);
    result = result.replace(/{{TIME}}/gi, isoTime);
    result = result.replace(/{{YEAR}}/gi, String(now.getFullYear()));
    result = result.replace(/{{MONTH}}/gi, String(now.getMonth() + 1).padStart(2, '0'));
    result = result.replace(/{{DAY}}/gi, String(now.getDate()).padStart(2, '0'));

    // 4. Handle Expiry Date Offsets: {{EXPIRY+30}} -> Date + 30 days
    const expiryMatch = result.match(/{{EXPIRY\+(\d+)d?}}/i);
    if (expiryMatch) {
      const days = parseInt(expiryMatch[1], 10);
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + days);
      result = result.replace(expiryMatch[0], expDate.toISOString().split('T')[0]);
    }

    return result;
  }

  /**
   * Returns a copy of the LabelTemplate with all elements interpolated with the specified row data
   */
  public static interpolateTemplate(
    template: LabelTemplate,
    row?: DatasetRow,
    rowIndex: number = 0,
    serializer?: SerializerConfig
  ): LabelTemplate {
    const interpolatedElements: CanvasElement[] = template.elements.map((elem) => {
      if (elem.type === 'text') {
        return {
          ...elem,
          text: this.interpolate(elem.text, row, rowIndex, serializer),
        };
      }
      if (elem.type === 'barcode' || elem.type === 'qrcode' || elem.type === 'datamatrix') {
        return {
          ...elem,
          data: this.interpolate(elem.data, row, rowIndex, serializer),
        };
      }
      return { ...elem };
    });

    let interpolatedRfid: RfidConfig = { ...template.rfidConfig };
    if (template.rfidConfig.enabled) {
      interpolatedRfid = {
        ...template.rfidConfig,
        epcData: this.interpolate(template.rfidConfig.epcData, row, rowIndex, serializer),
      };
    }

    return {
      ...template,
      elements: interpolatedElements,
      rfidConfig: interpolatedRfid,
    };
  }
}
