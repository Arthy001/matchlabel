'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { ZplCompiler } from '@/lib/zpl-compiler';
import {
  FileText,
  Printer,
  FileCode,
  Download,
  FolderOpen,
  Save,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Type,
  Barcode,
  QrCode,
  Square,
  Circle,
  Minus,
  Radio,
  Database,
  HelpCircle,
  Settings,
  Grid,
  Eye,
  Layers,
  Sparkles,
  CreditCard,
} from 'lucide-react';
import { ZplPreviewModal } from './ZplPreviewModal';
import { TemplateHubModal } from '../cloud/TemplateHubModal';
import { PricingModal } from '../cloud/PricingModal';

interface MenuItem {
  label?: string;
  shortcut?: string;
  icon?: React.ReactNode;
  action?: () => void;
  disabled?: boolean;
  separator?: boolean;
}

interface MenuCategory {
  id: string;
  label: string;
  items: MenuItem[];
}

export const DesktopMenuBar: React.FC = () => {
  const {
    template,
    activeTab,
    setActiveTab,
    undo,
    redo,
    historyIndex,
    history,
    addElement,
    selectedElementId,
    deleteElement,
    duplicateElement,
    zoom,
    setZoom,
    updateRfidConfig,
  } = useDesignerStore();

  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isZplModalOpen, setIsZplModalOpen] = useState(false);
  const [isTemplateHubOpen, setIsTemplateHubOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const menuBarRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDownloadZpl = () => {
    const zpl = ZplCompiler.compile(template);
    const blob = new Blob([zpl], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.name.toLowerCase().replace(/\s+/g, '_')}.zpl`;
    link.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  };

  const menuItems: MenuCategory[] = [
    {
      id: 'file',
      label: 'File',
      items: [
        { label: 'Template Gallery / Hub...', icon: <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />, action: () => { setIsTemplateHubOpen(true); setOpenMenu(null); } },
        { label: 'Save to Cloud Library...', shortcut: 'Ctrl+S', icon: <Save className="w-3.5 h-3.5" />, action: () => { setIsTemplateHubOpen(true); setOpenMenu(null); } },
        { separator: true },
        { label: 'Export ZPL-II Code...', shortcut: 'Ctrl+E', icon: <FileCode className="w-3.5 h-3.5" />, action: () => { setIsZplModalOpen(true); setOpenMenu(null); } },
        { label: 'Download .ZPL File', icon: <Download className="w-3.5 h-3.5" />, action: handleDownloadZpl },
        { separator: true },
        { label: 'Print to Chainway CP30...', shortcut: 'Ctrl+P', icon: <Printer className="w-3.5 h-3.5 text-emerald-400" />, action: () => { setIsZplModalOpen(true); setOpenMenu(null); } },
      ],
    },
    {
      id: 'edit',
      label: 'Edit',
      items: [
        { label: 'Undo', shortcut: 'Ctrl+Z', icon: <Undo2 className="w-3.5 h-3.5" />, disabled: historyIndex <= 0, action: () => { undo(); setOpenMenu(null); } },
        { label: 'Redo', shortcut: 'Ctrl+Y', icon: <Redo2 className="w-3.5 h-3.5" />, disabled: historyIndex >= history.length - 1, action: () => { redo(); setOpenMenu(null); } },
        { separator: true },
        { label: 'Duplicate Element', shortcut: 'Ctrl+D', icon: <Copy className="w-3.5 h-3.5" />, disabled: !selectedElementId, action: () => { if (selectedElementId) duplicateElement(selectedElementId); setOpenMenu(null); } },
        { label: 'Delete Element', shortcut: 'Del', icon: <Trash2 className="w-3.5 h-3.5 text-red-400" />, disabled: !selectedElementId, action: () => { if (selectedElementId) deleteElement(selectedElementId); setOpenMenu(null); } },
      ],
    },
    {
      id: 'insert',
      label: 'Insert',
      items: [
        { label: 'Text Field (Scalable/ZPL Font)', icon: <Type className="w-3.5 h-3.5 text-blue-400" />, action: () => { addElement('text'); setOpenMenu(null); } },
        { label: '1D Barcode (Code 128 / EAN-13)', icon: <Barcode className="w-3.5 h-3.5 text-amber-400" />, action: () => { addElement('barcode'); setOpenMenu(null); } },
        { label: '2D QR Code', icon: <QrCode className="w-3.5 h-3.5 text-purple-400" />, action: () => { addElement('qrcode'); setOpenMenu(null); } },
        { separator: true },
        { label: 'Rectangle / Border Box', icon: <Square className="w-3.5 h-3.5 text-emerald-400" />, action: () => { addElement('rect'); setOpenMenu(null); } },
        { label: 'Circle / Ellipse', icon: <Circle className="w-3.5 h-3.5 text-pink-400" />, action: () => { addElement('circle'); setOpenMenu(null); } },
        { label: 'Horizontal / Divider Line', icon: <Minus className="w-3.5 h-3.5 text-cyan-400" />, action: () => { addElement('line'); setOpenMenu(null); } },
      ],
    },
    {
      id: 'rfid',
      label: 'RFID',
      items: [
        { label: 'RFID Tag Settings (CP30)', icon: <Radio className="w-3.5 h-3.5 text-purple-400" />, action: () => { setActiveTab('rfid'); setOpenMenu(null); } },
        { label: template.rfidConfig.enabled ? 'Disable RFID Encoding' : 'Enable RFID EPC Gen2', action: () => { updateRfidConfig({ enabled: !template.rfidConfig.enabled }); setOpenMenu(null); } },
        { separator: true },
        { label: 'Calibrate Transponder Position...', action: () => { setActiveTab('rfid'); setOpenMenu(null); } },
        { label: 'Adjust Antenna Power (0 - 30 dBm)...', action: () => { setActiveTab('rfid'); setOpenMenu(null); } },
      ],
    },
    {
      id: 'database',
      label: 'Database',
      items: [
        { label: 'Import Excel / CSV Dataset...', icon: <Database className="w-3.5 h-3.5 text-emerald-400" />, action: () => { setActiveTab('data'); setOpenMenu(null); } },
        { label: 'Auto-Increment Serializer Setup...', action: () => { setActiveTab('data'); setOpenMenu(null); } },
      ],
    },
    {
      id: 'help',
      label: 'Help',
      items: [
        { label: 'MatchLabel User Manual (คู่มือการใช้งาน)', icon: <HelpCircle className="w-3.5 h-3.5 text-amber-400" />, action: () => { setActiveTab('guide'); setOpenMenu(null); } },
        { label: 'ZPL-II Command Reference', action: () => { setActiveTab('guide'); setOpenMenu(null); } },
        { separator: true },
        { label: 'About MatchLabel Pro (v1.0.0 Commercial)', action: () => setOpenMenu(null) },
      ],
    },
  ];

  return (
    <>
      <div
        ref={menuBarRef}
        className="h-8 bg-[#18181B] border-b border-[#27272A] flex items-center justify-between px-3 text-xs text-[#A1A1AA] select-none shrink-0 z-30 font-sans"
      >
        {/* Left: App Logo & Classic Menu Items */}
        <div className="flex items-center space-x-1">
          {/* App Branding Icon */}
          <div className="flex items-center space-x-2 mr-3 font-semibold text-[#FAFAFA]">
            <div className="w-4 h-4 rounded bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-[10px]">
              M
            </div>
            <span className="text-xs tracking-tight">MatchLabel</span>
            <span className="text-[9px] font-mono bg-[#27272A] text-[#A1A1AA] px-1.5 py-0.2 rounded border border-[#3F3F46]">
              v1.0
            </span>
          </div>

          {/* Menus */}
          {menuItems.map((menu) => (
            <div key={menu.id} className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === menu.id ? null : menu.id)}
                onMouseEnter={() => {
                  if (openMenu !== null) setOpenMenu(menu.id);
                }}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  openMenu === menu.id
                    ? 'bg-[#27272A] text-white font-medium'
                    : 'hover:bg-[#27272A]/70 hover:text-white'
                }`}
              >
                {menu.label}
              </button>

              {/* Dropdown Menu */}
              {openMenu === menu.id && (
                <div className="absolute top-full left-0 mt-0.5 w-60 bg-[#18181B] border border-[#27272A] rounded-md shadow-2xl py-1 text-xs text-[#D4D4D8] z-50 animate-in fade-in zoom-in-95 duration-100">
                  {menu.items.map((item, idx) => {
                    if (item.separator) {
                      return <div key={idx} className="h-[1px] bg-[#27272A] my-1" />;
                    }
                    return (
                      <button
                        key={idx}
                        disabled={item.disabled}
                        onClick={item.action}
                        className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-emerald-600/20 hover:text-white text-left disabled:opacity-40 disabled:hover:bg-transparent"
                      >
                        <div className="flex items-center space-x-2">
                          {item.icon && <span className="text-[#A1A1AA]">{item.icon}</span>}
                          <span>{item.label}</span>
                        </div>
                        {item.shortcut && (
                          <span className="text-[10px] font-mono text-[#71717A] ml-2">
                            {item.shortcut}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: Workspace Tab Switcher (Workstation Mode) */}
        <div className="flex items-center space-x-1 bg-[#121214] p-0.5 rounded border border-[#27272A]">
          <button
            onClick={() => setActiveTab('designer')}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
              activeTab === 'designer'
                ? 'bg-[#27272A] text-white shadow-xs'
                : 'text-[#71717A] hover:text-[#E4E4E7]'
            }`}
          >
            Design
          </button>
          <button
            onClick={() => setActiveTab('rfid')}
            className={`flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
              activeTab === 'rfid'
                ? 'bg-[#27272A] text-purple-300 shadow-xs'
                : 'text-[#71717A] hover:text-purple-300'
            }`}
          >
            <span>RFID</span>
            {template.rfidConfig.enabled && (
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
              activeTab === 'data'
                ? 'bg-[#27272A] text-emerald-300 shadow-xs'
                : 'text-[#71717A] hover:text-emerald-300'
            }`}
          >
            Data
          </button>
          <button
            onClick={() => setActiveTab('station')}
            className={`flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
              activeTab === 'station'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-400 hover:text-emerald-300 hover:bg-[#27272A]'
            }`}
          >
            <span>Touch Station</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-2.5 py-0.5 rounded text-[11px] font-medium transition-all ${
              activeTab === 'settings'
                ? 'bg-[#27272A] text-white shadow-xs'
                : 'text-[#71717A] hover:text-[#E4E4E7]'
            }`}
          >
            Printer
          </button>
          <button
            onClick={() => setIsTemplateHubOpen(true)}
            className="flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-medium text-[#D4D4D8] hover:text-white hover:bg-[#27272A] transition-colors"
          >
            <FolderOpen className="w-3 h-3 text-emerald-400" />
            <span>Templates</span>
          </button>

          <button
            onClick={() => setIsPricingOpen(true)}
            className="flex items-center space-x-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-gradient-to-r from-emerald-600 to-purple-600 hover:from-emerald-500 hover:to-purple-500 text-white shadow-xs transition-all"
          >
            <Sparkles className="w-3 h-3" />
            <span>Upgrade Plan</span>
          </button>
        </div>
      </div>

      <ZplPreviewModal isOpen={isZplModalOpen} onClose={() => setIsZplModalOpen(false)} />
      <TemplateHubModal isOpen={isTemplateHubOpen} onClose={() => setIsTemplateHubOpen(false)} />
      <PricingModal isOpen={isPricingOpen} onClose={() => setIsPricingOpen(false)} />
    </>
  );
};
