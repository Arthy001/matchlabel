import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PrintLogEntry {
  id: string;
  timestamp: string;
  templateName: string;
  printerTarget: string;
  channel: 'NETWORK' | 'USB_SPOOLER' | 'SIMULATED';
  quantity: number;
  status: 'SUCCESS' | 'FAILED' | 'SIMULATED';
  recordSnippet?: string;
  message?: string;
  zplBytes: number;
}

interface AuditState {
  logs: PrintLogEntry[];
  addLog: (entry: Omit<PrintLogEntry, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
}

export const useAuditStore = create<AuditState>()(
  persist(
    (set, get) => ({
      logs: [],
      addLog: (entry) => {
        const newLog: PrintLogEntry = {
          ...entry,
          id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          timestamp: new Date().toISOString(),
        };
        set({ logs: [newLog, ...get().logs].slice(0, 100) });
      },
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'matchlabel_audit_store',
    }
  )
);
