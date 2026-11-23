import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LabelTemplate } from '@/types/label';

export interface PrebuiltTemplate {
  id: string;
  category: 'logistics' | 'rfid' | 'retail' | 'manufacturing';
  name: string;
  description: string;
  thumbnailBadge: string;
  template: LabelTemplate;
}

export const PREBUILT_TEMPLATES: PrebuiltTemplate[] = [
  {
    id: 'tpl_cp30_rfid',
    category: 'rfid',
    name: 'Chainway CP30 UHF RFID Pallet Label',
    description: '100×75 mm industrial shipping label with EPC Gen2 encoding and 1D Code 128.',
    thumbnailBadge: 'RFID CP30',
    template: {
      id: 'tpl_cp30_rfid',
      name: 'Chainway CP30 UHF RFID Pallet Label',
      version: '1.0.0',
      width: 100,
      height: 75,
      dpi: 203,
      unit: 'mm',
      orientation: 'N',
      gap: 3,
      printSpeed: 4,
      darkness: 16,
      elements: [
        {
          id: 't1',
          type: 'text',
          name: 'Company Header',
          x: 6,
          y: 5,
          width: 88,
          height: 8,
          rotation: 0,
          zIndex: 1,
          text: 'CHAINWAY LOGISTICS ASIA',
          fontFamily: 'Arial',
          fontSize: 13,
          bold: true,
          align: 'left',
        },
        {
          id: 'b1',
          type: 'rect',
          name: 'Outer Frame',
          x: 4,
          y: 14,
          width: 92,
          height: 56,
          rotation: 0,
          zIndex: 2,
          shapeType: 'roundRect',
          strokeWidth: 0.4,
          strokeColor: '#000000',
          cornerRadius: 2,
        },
        {
          id: 'bc1',
          type: 'barcode',
          name: 'Tracking Barcode',
          x: 10,
          y: 18,
          width: 80,
          height: 18,
          rotation: 0,
          zIndex: 3,
          barcodeType: 'code128',
          data: '{{TrackingNo}}',
          showText: true,
          barWidth: 2,
          ratio: 3.0,
        },
        {
          id: 'qr1',
          type: 'qrcode',
          name: 'Digital Verification QR',
          x: 10,
          y: 43,
          width: 22,
          height: 22,
          rotation: 0,
          zIndex: 4,
          barcodeType: 'qrcode',
          data: 'https://matchlabel.io/verify/{{TrackingNo}}',
          showText: false,
          barWidth: 3,
          errorCorrection: 'M',
        },
        {
          id: 't2',
          type: 'text',
          name: 'Pallet Details',
          x: 36,
          y: 45,
          width: 58,
          height: 20,
          rotation: 0,
          zIndex: 5,
          text: 'SKU: {{SKU}}\nDEST: {{Destination}}\nQTY: {{Quantity}} PCS',
          fontFamily: 'Arial',
          fontSize: 10,
          bold: false,
          align: 'left',
        },
      ],
      rfidConfig: {
        enabled: true,
        epcData: '{{EPC_Hex}}',
        epcDataType: 'hex',
        epcLengthBits: 96,
        readPower: 20,
        writePower: 24,
        antennaPort: 1,
        positionOffset: 'F0',
        retryCount: 3,
        errorAction: 'N',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'tpl_amazon_fba',
    category: 'logistics',
    name: 'Amazon FBA Standard Carton Label',
    description: '100×150 mm (4×6 inch) full carton shipping label with FBA shipment IDs.',
    thumbnailBadge: '4×6 inch',
    template: {
      id: 'tpl_amazon_fba',
      name: 'Amazon FBA Carton Label',
      version: '1.0.0',
      width: 100,
      height: 150,
      dpi: 203,
      unit: 'mm',
      orientation: 'N',
      gap: 3,
      printSpeed: 6,
      darkness: 18,
      elements: [
        {
          id: 'af_h1',
          type: 'text',
          name: 'Ship From',
          x: 6,
          y: 6,
          width: 88,
          height: 14,
          rotation: 0,
          zIndex: 1,
          text: 'SHIP FROM:\nMatchLabel Fulfillment Centre\nBangkok, TH 10110',
          fontFamily: 'Arial',
          fontSize: 9,
          bold: false,
        },
        {
          id: 'af_h2',
          type: 'text',
          name: 'Ship To',
          x: 6,
          y: 24,
          width: 88,
          height: 18,
          rotation: 0,
          zIndex: 2,
          text: 'SHIP TO:\nAMAZON.COM DEDICATED FC (BKK1)\nSamut Prakan Hub, 10540',
          fontFamily: 'Arial',
          fontSize: 11,
          bold: true,
        },
        {
          id: 'af_line1',
          type: 'line',
          name: 'Divider 1',
          x: 4,
          y: 46,
          width: 92,
          height: 1,
          rotation: 0,
          zIndex: 3,
          shapeType: 'line',
          strokeWidth: 0.5,
          strokeColor: '#000000',
        },
        {
          id: 'af_fba_bc',
          type: 'barcode',
          name: 'FBA Shipment ID',
          x: 10,
          y: 52,
          width: 80,
          height: 25,
          rotation: 0,
          zIndex: 4,
          barcodeType: 'code128',
          data: 'FBA15K889948U001',
          showText: true,
          barWidth: 2,
          ratio: 3.0,
        },
        {
          id: 'af_line2',
          type: 'line',
          name: 'Divider 2',
          x: 4,
          y: 86,
          width: 92,
          height: 1,
          rotation: 0,
          zIndex: 5,
          shapeType: 'line',
          strokeWidth: 0.5,
          strokeColor: '#000000',
        },
        {
          id: 'af_box_bc',
          type: 'barcode',
          name: 'Box 1 of 1 Barcode',
          x: 10,
          y: 92,
          width: 80,
          height: 30,
          rotation: 0,
          zIndex: 6,
          barcodeType: 'code128',
          data: 'amzn.ss.package.0019948201',
          showText: true,
          barWidth: 2,
          ratio: 3.0,
        },
        {
          id: 'af_footer',
          type: 'text',
          name: 'Single SKU Note',
          x: 6,
          y: 130,
          width: 88,
          height: 12,
          rotation: 0,
          zIndex: 7,
          text: 'PLEASE LEAVE THIS LABEL UNCOVERED\nSINGLE SKU: CP30-RFID-SET',
          fontFamily: 'Arial',
          fontSize: 9,
          bold: true,
          align: 'center',
        },
      ],
      rfidConfig: {
        enabled: false,
        epcData: '',
        epcDataType: 'hex',
        epcLengthBits: 96,
        readPower: 20,
        writePower: 20,
        antennaPort: 1,
        positionOffset: 'F0',
        retryCount: 3,
        errorAction: 'N',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  {
    id: 'tpl_retail_price',
    category: 'retail',
    name: 'Retail Garment Tag with EAN-13',
    description: '50×40 mm compact product tag with EAN-13 retail barcode, price, and color/size.',
    thumbnailBadge: '50×40 mm',
    template: {
      id: 'tpl_retail_price',
      name: 'Retail Garment Tag',
      version: '1.0.0',
      width: 50,
      height: 40,
      dpi: 300,
      unit: 'mm',
      orientation: 'N',
      gap: 2,
      printSpeed: 4,
      darkness: 15,
      elements: [
        {
          id: 'rt_brand',
          type: 'text',
          name: 'Brand Name',
          x: 4,
          y: 3,
          width: 42,
          height: 6,
          rotation: 0,
          zIndex: 1,
          text: 'URBAN APPAREL CO.',
          fontFamily: 'Arial',
          fontSize: 9,
          bold: true,
          align: 'center',
        },
        {
          id: 'rt_sku',
          type: 'text',
          name: 'Size / Color',
          x: 4,
          y: 9,
          width: 42,
          height: 5,
          rotation: 0,
          zIndex: 2,
          text: 'SIZE: XL | COLOR: BLACK',
          fontFamily: 'Arial',
          fontSize: 7,
          align: 'center',
        },
        {
          id: 'rt_ean',
          type: 'barcode',
          name: 'EAN-13 Barcode',
          x: 5,
          y: 15,
          width: 40,
          height: 14,
          rotation: 0,
          zIndex: 3,
          barcodeType: 'ean13',
          data: '8851234567890',
          showText: true,
          barWidth: 2,
        },
        {
          id: 'rt_price',
          type: 'text',
          name: 'Price Tag',
          x: 4,
          y: 32,
          width: 42,
          height: 6,
          rotation: 0,
          zIndex: 4,
          text: 'THB 890.-',
          fontFamily: 'Arial',
          fontSize: 12,
          bold: true,
          align: 'center',
        },
      ],
      rfidConfig: {
        enabled: false,
        epcData: '',
        epcDataType: 'hex',
        epcLengthBits: 96,
        readPower: 20,
        writePower: 20,
        antennaPort: 1,
        positionOffset: 'F0',
        retryCount: 3,
        errorAction: 'N',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
];

interface TemplateStoreState {
  savedTemplates: LabelTemplate[];
  activeCategory: 'all' | 'logistics' | 'rfid' | 'retail' | 'manufacturing';

  // Actions
  setActiveCategory: (cat: 'all' | 'logistics' | 'rfid' | 'retail' | 'manufacturing') => void;
  saveTemplate: (template: LabelTemplate) => void;
  deleteSavedTemplate: (id: string) => void;
  exportTemplateJson: (template: LabelTemplate) => void;
}

export const useTemplateStore = create<TemplateStoreState>()(
  persist(
    (set, get) => ({
      savedTemplates: [],
      activeCategory: 'all',

      setActiveCategory: (activeCategory) => set({ activeCategory }),

      saveTemplate: (template) => {
        const { savedTemplates } = get();
        const existingIndex = savedTemplates.findIndex((t) => t.id === template.id);
        let updated: LabelTemplate[];

        if (existingIndex >= 0) {
          updated = [...savedTemplates];
          updated[existingIndex] = { ...template, updatedAt: new Date().toISOString() };
        } else {
          updated = [{ ...template, updatedAt: new Date().toISOString() }, ...savedTemplates];
        }

        set({ savedTemplates: updated });
      },

      deleteSavedTemplate: (id) => {
        const { savedTemplates } = get();
        set({ savedTemplates: savedTemplates.filter((t) => t.id !== id) });
      },

      exportTemplateJson: (template) => {
        const jsonStr = JSON.stringify(template, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${template.name.toLowerCase().replace(/\s+/g, '_')}_template.json`;
        a.click();
        URL.revokeObjectURL(url);
      },
    }),
    {
      name: 'matchlabel_templates_store',
      partialize: (state) => ({ savedTemplates: state.savedTemplates }),
    }
  )
);
