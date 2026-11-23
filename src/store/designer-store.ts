import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CanvasElement,
  ElementType,
  LabelTemplate,
  RfidConfig,
  TextElement,
  BarcodeElement,
  ShapeElement,
  ImageElement,
} from '@/types/label';

const DEFAULT_RFID_CONFIG: RfidConfig = {
  enabled: false,
  epcData: 'E280116060000215985C1234',
  epcDataType: 'hex',
  epcLengthBits: 96,
  readPower: 20,
  writePower: 24,
  antennaPort: 1,
  positionOffset: 'F0',
  retryCount: 3,
  errorAction: 'N',
};

const DEFAULT_TEMPLATE: LabelTemplate = {
  id: 'template_default',
  name: 'Sample Shipping & RFID Label',
  version: '1.0.0',
  width: 100, // 100 mm width (4 inches approx)
  height: 75, // 75 mm height (3 inches approx)
  dpi: 203,
  unit: 'mm',
  orientation: 'N',
  gap: 3,
  printSpeed: 4,
  darkness: 15,
  elements: [
    {
      id: 'elem_title',
      type: 'text',
      name: 'Title Header',
      x: 5,
      y: 5,
      width: 90,
      height: 8,
      rotation: 0,
      zIndex: 1,
      text: 'MATCHLABEL LOGISTICS HUB',
      fontFamily: 'Arial',
      fontSize: 14,
      bold: true,
      align: 'left',
    } as TextElement,
    {
      id: 'elem_box',
      type: 'rect',
      name: 'Border Box',
      x: 4,
      y: 15,
      width: 92,
      height: 55,
      rotation: 0,
      zIndex: 2,
      shapeType: 'roundRect',
      strokeWidth: 0.4,
      strokeColor: '#000000',
      cornerRadius: 2,
    } as ShapeElement,
    {
      id: 'elem_barcode',
      type: 'barcode',
      name: 'Tracking Code 128',
      x: 10,
      y: 20,
      width: 80,
      height: 18,
      rotation: 0,
      zIndex: 3,
      barcodeType: 'code128',
      data: 'ML-9948201488',
      showText: true,
      barWidth: 2,
      ratio: 3.0,
    } as BarcodeElement,
    {
      id: 'elem_qr',
      type: 'qrcode',
      name: 'Verification QR',
      x: 10,
      y: 43,
      width: 22,
      height: 22,
      rotation: 0,
      zIndex: 4,
      barcodeType: 'qrcode',
      data: 'https://matchlabel.io/track/ML-9948201488',
      showText: false,
      barWidth: 3,
      errorCorrection: 'M',
    } as BarcodeElement,
    {
      id: 'elem_desc',
      type: 'text',
      name: 'Item Details',
      x: 36,
      y: 45,
      width: 58,
      height: 18,
      rotation: 0,
      zIndex: 5,
      text: 'SKU: CP30-RFID-TAG\nDEST: BANGKOK DC\nQTY: 50 PCS',
      fontFamily: 'Arial',
      fontSize: 10,
      bold: false,
      align: 'left',
    } as TextElement,
  ],
  rfidConfig: DEFAULT_RFID_CONFIG,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

interface DesignerState {
  template: LabelTemplate;
  selectedElementId: string | null;
  zoom: number;
  history: LabelTemplate[];
  historyIndex: number;
  activeTab: 'designer' | 'rfid' | 'data' | 'station' | 'settings' | 'guide';

  // Actions
  setTemplate: (template: LabelTemplate) => void;
  updateTemplateMetadata: (partial: Partial<LabelTemplate>) => void;
  setSelectedElementId: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  setActiveTab: (tab: 'designer' | 'rfid' | 'data' | 'station' | 'settings' | 'guide') => void;

  // Element Actions
  addElement: (type: ElementType, customProps?: Partial<CanvasElement>) => void;
  updateElement: (id: string, partial: Partial<CanvasElement>, saveHistory?: boolean) => void;
  commitHistory: () => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  toggleLock: (id: string) => void;
  toggleVisibility: (id: string) => void;
  reorderElements: (sourceIndex: number, destinationIndex: number) => void;
  alignElement: (id: string, alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  centerOnCanvas: (id: string, axis?: 'horizontal' | 'vertical' | 'both') => void;

  // RFID Actions
  updateRfidConfig: (partial: Partial<RfidConfig>) => void;

  // History Actions
  undo: () => void;
  redo: () => void;
}

export const useDesignerStore = create<DesignerState>()(
  persist(
    (set, get) => ({
      template: DEFAULT_TEMPLATE,
  selectedElementId: 'elem_barcode',
  zoom: 1.2,
  history: [DEFAULT_TEMPLATE],
  historyIndex: 0,
  activeTab: 'designer',

  setTemplate: (template) => {
    set({ template, history: [template], historyIndex: 0 });
  },

  updateTemplateMetadata: (partial) => {
    const { template, history, historyIndex } = get();
    const updated = { ...template, ...partial, updatedAt: new Date().toISOString() };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updated);
    set({ template: updated, history: newHistory, historyIndex: newHistory.length - 1 });
  },

  setSelectedElementId: (id) => set({ selectedElementId: id }),

  setZoom: (zoom) => set({ zoom: Math.max(0.3, Math.min(3.5, zoom)) }),

  setActiveTab: (activeTab) => set({ activeTab }),

  addElement: (type, customProps) => {
    const { template, history, historyIndex } = get();
    const id = `elem_${Date.now()}`;
    const nextZIndex = template.elements.length + 1;

    let newElem: CanvasElement;
    const defaultX = 10;
    const defaultY = 10;

    switch (type) {
      case 'text':
        newElem = {
          id,
          type: 'text',
          name: `Text ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 50,
          height: 8,
          rotation: 0,
          zIndex: nextZIndex,
          text: 'New Text',
          fontFamily: 'Arial',
          fontSize: 12,
          bold: false,
          align: 'left',
        } as TextElement;
        break;

      case 'barcode':
        newElem = {
          id,
          type: 'barcode',
          name: `Barcode ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 60,
          height: 15,
          rotation: 0,
          zIndex: nextZIndex,
          barcodeType: 'code128',
          data: '1234567890',
          showText: true,
          barWidth: 2,
          ratio: 3.0,
        } as BarcodeElement;
        break;

      case 'qrcode':
        newElem = {
          id,
          type: 'qrcode',
          name: `QR Code ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 20,
          height: 20,
          rotation: 0,
          zIndex: nextZIndex,
          barcodeType: 'qrcode',
          data: 'https://matchlabel.io',
          showText: false,
          barWidth: 3,
          errorCorrection: 'M',
        } as BarcodeElement;
        break;

      case 'datamatrix':
        newElem = {
          id,
          type: 'datamatrix',
          name: `DataMatrix ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 20,
          height: 20,
          rotation: 0,
          zIndex: nextZIndex,
          barcodeType: 'datamatrix',
          data: '1234567890',
          showText: false,
        } as BarcodeElement;
        break;

      case 'rect':
        newElem = {
          id,
          type: 'rect',
          name: `Rectangle ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 40,
          height: 30,
          rotation: 0,
          zIndex: nextZIndex,
          shapeType: 'rect',
          strokeWidth: 0.3,
          strokeColor: '#000000',
        } as ShapeElement;
        break;

      case 'circle':
        newElem = {
          id,
          type: 'circle',
          name: `Circle ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 25,
          height: 25,
          rotation: 0,
          zIndex: nextZIndex,
          shapeType: 'circle',
          strokeWidth: 0.3,
          strokeColor: '#000000',
        } as ShapeElement;
        break;

      case 'line':
        newElem = {
          id,
          type: 'line',
          name: `Line ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 40,
          height: 2,
          rotation: 0,
          zIndex: nextZIndex,
          shapeType: 'line',
          strokeWidth: 0.3,
          strokeColor: '#000000',
        } as ShapeElement;
        break;

      case 'image':
        newElem = {
          id,
          type: 'image',
          name: `Image ${nextZIndex}`,
          x: defaultX,
          y: defaultY,
          width: 30,
          height: 30,
          rotation: 0,
          zIndex: nextZIndex,
          src: '',
          threshold: 128,
          ditherMode: 'floyd-steinberg',
        } as ImageElement;
        break;

      default:
        return;
    }

    if (customProps) {
      newElem = { ...newElem, ...customProps } as CanvasElement;
    }

    const updatedElements = [...template.elements, newElem];
    const updatedTemplate = { ...template, elements: updatedElements, updatedAt: new Date().toISOString() };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedTemplate);

    set({
      template: updatedTemplate,
      selectedElementId: id,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  updateElement: (id, partial, saveHistory = true) => {
    const { template, history, historyIndex } = get();
    const updatedElements = template.elements.map((el) =>
      el.id === id ? ({ ...el, ...partial } as CanvasElement) : el
    );
    const updatedTemplate = { ...template, elements: updatedElements, updatedAt: new Date().toISOString() };

    if (saveHistory) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(updatedTemplate);
      set({
        template: updatedTemplate,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      });
    } else {
      set({ template: updatedTemplate });
    }
  },

  commitHistory: () => {
    const { template, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(template);
    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  deleteElement: (id) => {
    const { template, history, historyIndex, selectedElementId } = get();
    const updatedElements = template.elements.filter((el) => el.id !== id);
    const updatedTemplate = { ...template, elements: updatedElements, updatedAt: new Date().toISOString() };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedTemplate);

    set({
      template: updatedTemplate,
      selectedElementId: selectedElementId === id ? null : selectedElementId,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  duplicateElement: (id) => {
    const { template } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (!elem) return;

    const newId = `elem_${Date.now()}`;
    const duplicate: CanvasElement = {
      ...elem,
      id: newId,
      name: `${elem.name} (Copy)`,
      x: elem.x + 4,
      y: elem.y + 4,
      zIndex: template.elements.length + 1,
    };

    const updatedElements = [...template.elements, duplicate];
    const updatedTemplate = { ...template, elements: updatedElements, updatedAt: new Date().toISOString() };
    set({ template: updatedTemplate, selectedElementId: newId });
  },

  bringForward: (id) => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (elem) {
      updateElement(id, { zIndex: elem.zIndex + 1 });
    }
  },

  sendBackward: (id) => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (elem && elem.zIndex > 1) {
      updateElement(id, { zIndex: elem.zIndex - 1 });
    }
  },

  bringToFront: (id) => {
    const { template, updateElement } = get();
    const maxZ = Math.max(...template.elements.map((e) => e.zIndex), 0);
    updateElement(id, { zIndex: maxZ + 1 });
  },

  sendToBack: (id) => {
    const { template, updateElement } = get();
    const minZ = Math.min(...template.elements.map((e) => e.zIndex), 1);
    updateElement(id, { zIndex: Math.max(0, minZ - 1) });
  },

  toggleLock: (id) => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (elem) {
      updateElement(id, { locked: !elem.locked });
    }
  },

  toggleVisibility: (id) => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (elem) {
      updateElement(id, { hidden: !elem.hidden });
    }
  },

  reorderElements: (sourceIndex, destinationIndex) => {
    const { template, history, historyIndex } = get();
    const elements = [...template.elements];
    const [moved] = elements.splice(sourceIndex, 1);
    elements.splice(destinationIndex, 0, moved);

    const updated = elements.map((elem, idx) => ({
      ...elem,
      zIndex: idx + 1,
    }));

    const updatedTemplate = { ...template, elements: updated, updatedAt: new Date().toISOString() };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedTemplate);
    set({ template: updatedTemplate, history: newHistory, historyIndex: newHistory.length - 1 });
  },

  alignElement: (id, alignment) => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (!elem) return;

    switch (alignment) {
      case 'left':
        updateElement(id, { x: 2 });
        break;
      case 'center':
        updateElement(id, { x: Math.max(0, Math.round(((template.width - elem.width) / 2) * 10) / 10) });
        break;
      case 'right':
        updateElement(id, { x: Math.max(0, Math.round((template.width - elem.width - 2) * 10) / 10) });
        break;
      case 'top':
        updateElement(id, { y: 2 });
        break;
      case 'middle':
        updateElement(id, { y: Math.max(0, Math.round(((template.height - elem.height) / 2) * 10) / 10) });
        break;
      case 'bottom':
        updateElement(id, { y: Math.max(0, Math.round((template.height - elem.height - 2) * 10) / 10) });
        break;
    }
  },

  centerOnCanvas: (id, axis = 'both') => {
    const { template, updateElement } = get();
    const elem = template.elements.find((e) => e.id === id);
    if (!elem) return;

    const updates: Partial<CanvasElement> = {};
    if (axis === 'horizontal' || axis === 'both') {
      updates.x = Math.max(0, Math.round(((template.width - elem.width) / 2) * 10) / 10);
    }
    if (axis === 'vertical' || axis === 'both') {
      updates.y = Math.max(0, Math.round(((template.height - elem.height) / 2) * 10) / 10);
    }
    updateElement(id, updates);
  },

  updateRfidConfig: (partial) => {
    const { template, history, historyIndex } = get();
    const updatedRfid: RfidConfig = { ...template.rfidConfig, ...partial };
    const updatedTemplate = { ...template, rfidConfig: updatedRfid, updatedAt: new Date().toISOString() };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedTemplate);

    set({
      template: updatedTemplate,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      set({ template: prev, historyIndex: historyIndex - 1 });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      set({ template: next, historyIndex: historyIndex + 1 });
    }
  },
}),
    {
      name: 'matchlabel_designer_store',
      partialize: (state) => ({ template: state.template }),
    }
  )
);
