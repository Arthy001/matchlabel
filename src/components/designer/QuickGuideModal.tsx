'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  X,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Layers,
  Barcode,
  Printer,
  Database,
  CheckCircle,
} from 'lucide-react';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'ยินดีต้อนรับสู่ MatchLabel',
      subtitle: 'ระบบออกแบบและสั่งพิมพ์ฉลากบาร์โค้ด Zebra ZPL อัจฉริยะ',
      icon: Layers,
      content:
        'MatchLabel ช่วยให้คุณออกแบบป้ายฉลากอุตสาหกรรมได้ง่าย รองรับหน่วยเป็นมิลลิเมตร (mm) พร้อมระบบแปลงพิกเซลตามความละเอียดหัวพิมพ์ 203, 300, 600 DPI ให้ตรงกับเครื่องพิมพ์ Zebra 100%',
    },
    {
      title: 'สร้างบาร์โค้ด & มาตรฐาน GS1',
      subtitle: 'รองรับบาร์โค้ด 1D, 2D และ GS1 Wizard',
      icon: Barcode,
      content:
        'คุณสามารถเพิ่ม Code 128, QR Code, DataMatrix ได้ทันที หรือกดปุ่ม "GS1 Wizard" เพื่อสร้างบาร์โค้ดมาตรฐานสากลพร้อมคำนวณ Check Digit และรหัสตัวระบุ AI เช่น (01) GTIN, (10) Lot, (17) Exp Date อัตโนมัติ',
    },
    {
      title: 'คลังเทมเพลตบนคลาวด์ (Cloud Hub)',
      subtitle: 'ซิงก์และแชร์เทมเพลตข้ามสาขาผ่าน Neon PostgreSQL',
      icon: Database,
      content:
        'กดปุ่ม "Cloud Templates" เพื่อบันทึกเทมเพลตขึ้นคลาวด์ หรือเปิดโหลดเทมเพลตที่มีอยู่เดิม ข้อมูลจะถูกจัดเก็บอย่างปลอดภัยบนระบบฐานข้อมูล Neon Serverless พร้อมระบบแยก Version อัตโนมัติ',
    },
    {
      title: 'จุดพิมพ์คลังสินค้า (Print Station)',
      subtitle: 'เชื่อมต่อเครื่องสแกนบาร์โค้ด และสั่งพิมพ์อัตโนมัติ',
      icon: Printer,
      content:
        'สลับไปที่แท็บ "Print Station" เพื่อนำเข้าไฟล์ Excel/CSV จากนั้นใช้เครื่องยิงบาร์โค้ดสแกนค้นหารายการ ระบบรองรับ Auto-Advance Mode ยิงแล้วพิมพ์พร้อมเลื่อนรายการถัดไปทันที',
    },
  ];

  const CurrentIcon = steps[currentStep].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">คู่มือการใช้งานเริ่มต้น (Quick Guide)</h3>
              <p className="text-xs text-slate-500">ขั้นตอนที่ {currentStep + 1} จาก {steps.length}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-lg p-1.5 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
            <CurrentIcon className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-slate-900 tracking-tight">
            {steps[currentStep].title}
          </h4>
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
            {steps[currentStep].subtitle}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            {steps[currentStep].content}
          </p>

          {/* Stepper Dots */}
          <div className="flex items-center gap-1.5 pt-3">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  currentStep === idx ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <Link
            href="/help"
            target="_blank"
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            เปิดคู่มือฉบับเต็ม / PDF
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                ก่อนหน้า
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button
                onClick={() => setCurrentStep((prev) => prev + 1)}
                className="flex items-center gap-1 px-4 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                ถัดไป
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex items-center gap-1 px-4 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                เริ่มต้นใช้งาน
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
