export interface PrintJobOptions {
  printerType?: 'network' | 'usb' | 'sdk';
  targetIp?: string;
  targetPort?: number;
  printerName?: string;
  quantity?: number;
}

export interface AgentStatus {
  online: boolean;
  version?: string;
  platform?: string;
  uptimeSeconds?: number;
  message?: string;
}

export interface PrinterInfo {
  name: string;
  driverName?: string;
  portName?: string;
  status?: string;
  isDefault?: boolean;
}

export interface RfidResponse {
  success: boolean;
  command?: string;
  offset?: string;
  readPower?: number;
  writePower?: number;
  antennaPort?: number;
  zplEmitted?: string;
  message?: string;
  error?: string;
}

export class PrintClient {
  private static AGENT_URL = 'http://127.0.0.1:9191';

  /**
   * Checks if the Local Print Agent is active on localhost
   */
  public static async checkHealth(): Promise<AgentStatus> {
    try {
      const res = await fetch(`${this.AGENT_URL}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        return {
          online: true,
          version: data.version,
          platform: data.platform,
          uptimeSeconds: data.uptimeSeconds,
        };
      }
      return { online: false, message: 'Agent returned non-200 response' };
    } catch {
      return { online: false, message: 'Agent service not running on 127.0.0.1:9191' };
    }
  }

  /**
   * Fetches installed printers from the local machine
   */
  public static async getPrinters(): Promise<PrinterInfo[]> {
    try {
      const res = await fetch(`${this.AGENT_URL}/printers`);
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch {
      return [];
    }
  }

  /**
   * Sends raw ZPL print stream directly to printer
   */
  public static async sendPrintJob(
    rawZpl: string,
    options: PrintJobOptions = {}
  ): Promise<{ success: boolean; message: string; simulated?: boolean }> {
    try {
      const res = await fetch(`${this.AGENT_URL}/print`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawZpl,
          printerType: options.printerType || 'network',
          targetIp: options.targetIp || '192.168.1.150',
          targetPort: options.targetPort || 9100,
          printerName: options.printerName || 'Chainway CP30',
          quantity: options.quantity || 1,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return {
          success: true,
          message: data.message || data.notice || 'Print job sent successfully!',
          simulated: data.simulated,
        };
      } else {
        const err = await res.json();
        return {
          success: false,
          message: err.error || 'Failed to dispatch print job.',
        };
      }
    } catch {
      return {
        success: false,
        message: 'Could not communicate with Local Print Agent at 127.0.0.1:9191. Please start the agent service.',
      };
    }
  }

  /**
   * Calibrate RFID Transponder position
   */
  public static async calibrateRfid(positionOffset: string = 'F0'): Promise<RfidResponse> {
    try {
      const res = await fetch(`${this.AGENT_URL}/rfid/calibrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positionOffset }),
      });
      return await res.json();
    } catch (e: unknown) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      return { success: false, error: errorMsg };
    }
  }

  /**
   * Adjust RFID Read/Write power levels
   */
  public static async setRfidPower(readPower: number, writePower: number, antennaPort: number = 1): Promise<RfidResponse> {
    try {
      const res = await fetch(`${this.AGENT_URL}/rfid/power`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ readPower, writePower, antennaPort }),
      });
      return await res.json();
    } catch (e: unknown) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      return { success: false, error: errorMsg };
    }
  }
}
