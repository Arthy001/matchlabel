import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Dataset, DatasetRow, SerializerConfig } from '@/types/data';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

const SAMPLE_DATASET: Dataset = {
  id: 'ds_sample',
  name: 'Sample Shipment Batch (August 2026)',
  fileName: 'shipment_batch_sample.xlsx',
  headers: ['TrackingNo', 'SKU', 'ItemName', 'Quantity', 'Destination', 'EPC_Hex'],
  rowCount: 5,
  rows: [
    {
      TrackingNo: 'ML-8839014881',
      SKU: 'CP30-TAG-M8',
      ItemName: 'UHF RFID Pallet Tag 96-bit',
      Quantity: 100,
      Destination: 'BANGKOK HUB',
      EPC_Hex: 'E280116060000215985C0001',
    },
    {
      TrackingNo: 'ML-8839014882',
      SKU: 'CP30-TAG-M8',
      ItemName: 'UHF RFID Pallet Tag 96-bit',
      Quantity: 250,
      Destination: 'CHIANG MAI DC',
      EPC_Hex: 'E280116060000215985C0002',
    },
    {
      TrackingNo: 'ML-8839014883',
      SKU: 'CP30-TAG-L4',
      ItemName: 'UHF RFID Carton Tag 128-bit',
      Quantity: 50,
      Destination: 'PHUKET LOGISTICS',
      EPC_Hex: 'E280116060000215985C0003',
    },
    {
      TrackingNo: 'ML-8839014884',
      SKU: 'CP30-TAG-S1',
      ItemName: 'UHF RFID Metal Tag Mini',
      Quantity: 500,
      Destination: 'CHONBURI EEC HUB',
      EPC_Hex: 'E280116060000215985C0004',
    },
    {
      TrackingNo: 'ML-8839014885',
      SKU: 'CP30-TAG-S1',
      ItemName: 'UHF RFID Metal Tag Mini',
      Quantity: 120,
      Destination: 'KHON KAEN DC',
      EPC_Hex: 'E280116060000215985C0005',
    },
  ],
  uploadedAt: new Date().toISOString(),
};

interface DataState {
  datasets: Dataset[];
  activeDatasetId: string | null;
  previewRowIndex: number;
  serializer: SerializerConfig;

  // Actions
  importFile: (file: File) => Promise<{ success: boolean; message: string }>;
  setActiveDatasetId: (id: string | null) => void;
  setPreviewRowIndex: (index: number) => void;
  updateSerializer: (partial: Partial<SerializerConfig>) => void;
  deleteDataset: (id: string) => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      datasets: [SAMPLE_DATASET],
  activeDatasetId: 'ds_sample',
  previewRowIndex: 0,
  serializer: {
    prefix: 'SN-2026-',
    suffix: '',
    startValue: 1,
    currentValue: 1,
    step: 1,
    padDigits: 5,
  },

  setActiveDatasetId: (id) => set({ activeDatasetId: id, previewRowIndex: 0 }),

  setPreviewRowIndex: (previewRowIndex) => set({ previewRowIndex }),

  updateSerializer: (partial) => {
    const { serializer } = get();
    set({ serializer: { ...serializer, ...partial } });
  },

  deleteDataset: (id) => {
    const { datasets, activeDatasetId } = get();
    const updated = datasets.filter((d) => d.id !== id);
    set({
      datasets: updated,
      activeDatasetId: activeDatasetId === id ? (updated[0]?.id || null) : activeDatasetId,
      previewRowIndex: 0,
    });
  },

  importFile: async (file: File) => {
    try {
      const fileName = file.name;
      const isCsv = fileName.endsWith('.csv');

      if (isCsv) {
        return new Promise((resolve) => {
          Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
              const rows = results.data as DatasetRow[];
              const headers = results.meta.fields || (rows[0] ? Object.keys(rows[0]) : []);

              const newDataset: Dataset = {
                id: `ds_${Date.now()}`,
                name: fileName.replace(/\.[^/.]+$/, ''),
                fileName,
                headers,
                rows,
                rowCount: rows.length,
                uploadedAt: new Date().toISOString(),
              };

              const { datasets } = get();
              set({
                datasets: [newDataset, ...datasets],
                activeDatasetId: newDataset.id,
                previewRowIndex: 0,
              });

              resolve({
                success: true,
                message: `Imported ${rows.length} records from CSV successfully!`,
              });
            },
            error: (err) => {
              resolve({ success: false, message: err.message });
            },
          });
        });
      }

      // Excel .xlsx / .xls parsing
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json<DatasetRow>(worksheet);

      if (!rows || rows.length === 0) {
        return { success: false, message: 'The uploaded Excel file contains no data rows.' };
      }

      const headers = Object.keys(rows[0]);

      const newDataset: Dataset = {
        id: `ds_${Date.now()}`,
        name: fileName.replace(/\.[^/.]+$/, ''),
        fileName,
        headers,
        rows,
        rowCount: rows.length,
        uploadedAt: new Date().toISOString(),
      };

      const { datasets } = get();
      set({
        datasets: [newDataset, ...datasets],
        activeDatasetId: newDataset.id,
        previewRowIndex: 0,
      });

      return {
        success: true,
        message: `Imported ${rows.length} records from Excel sheet '${firstSheetName}' successfully!`,
      };
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return { success: false, message: `Import failed: ${msg}` };
    }
  },
}),
    {
      name: 'matchlabel_data_store',
      partialize: (state) => ({
        datasets: state.datasets,
        activeDatasetId: state.activeDatasetId,
        serializer: state.serializer,
      }),
    }
  )
);
