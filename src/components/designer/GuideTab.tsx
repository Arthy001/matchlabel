'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Layers,
  Barcode,
  Radio,
  FileSpreadsheet,
  Network,
  ShieldCheck,
  Code2,
  Check,
  Copy,
  ExternalLink,
  ChevronRight,
  Lightbulb,
  AlertTriangle,
  Info,
} from 'lucide-react';

interface GuideSection {
  id: string;
  title: string;
  category: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export const GuideTab: React.FC = () => {
  const [activeSectionId, setActiveSectionId] = useState('getting-started');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sections: GuideSection[] = [
    {
      id: 'getting-started',
      title: '1. เริ่มต้นใช้งาน & ตั้งค่าฉลาก (Getting Started)',
      category: 'พื้นฐาน',
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">1. เริ่มต้นใช้งาน MatchLabel</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong>MatchLabel</strong> คือซอฟต์แวร์ออกแบบและสั่งพิมพ์ฉลากบาร์โค้ด / ฉลาก RFID ผ่านระบบ Cloud SaaS ที่รองรับเครื่องพิมพ์ระดับอุตสาหกรรม เช่น <strong>Chainway CP30</strong>, <strong>Zebra ZT/ZD Series</strong>, และ <strong>TSC</strong> โดยสามารถแปลงการออกแบบบนหน้าจอเป็นรหัสคำสั่ง ZPL-II ดิบส่งตรงเข้าหัวพิมพ์ได้ทันที
            </p>
          </div>

          {/* Quick Setup Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>ขั้นตอนการสร้างฉลากดวงใหม่</span>
            </h3>
            <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300">
              <li>คลิกที่พื้นที่ว่างบนผืนผ้าใบ เพื่อเปิดแผงตั้งค่าฉลากทางด้านขวา (Right Panel)</li>
              <li>กำหนด <strong>ความกว้าง (Width)</strong> และ <strong>ความสูง (Height)</strong> เป็นหน่วยมิลลิเมตร (mm) เช่น 100 × 75 mm</li>
              <li>เลือกความละเอียดหัวพิมพ์ <strong>DPI</strong> ให้ตรงกับเครื่องพิมพ์จริง:
                <ul className="list-disc list-inside ml-6 mt-1 text-slate-400">
                  <li><strong>203 DPI:</strong> 8 dots/mm (ความละเอียดมาตรฐานสำหรับฉลากขนส่ง)</li>
                  <li><strong>300 DPI:</strong> 12 dots/mm (สำหรับบาร์โค้ดขนาดเล็ก หรือตัวอักษรคมชัดสูง เช่น CP30)</li>
                  <li><strong>600 DPI:</strong> 24 dots/mm (สำหรับฉลากชิ้นส่วนอิเล็กทรอนิกส์ขนาดจิ๋ว)</li>
                </ul>
              </li>
              <li>กำหนดระยะห่างระหว่างดวงฉลาก <strong>Label Gap</strong> (ปกติ 2–3 mm)</li>
            </ol>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-start space-x-3 text-xs text-emerald-300">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>คำแนะนำ:</strong> ผืนผ้าใบใน MatchLabel เป็นระบบ WYSIWYG อิงตามสเกลมิลลิเมตรจริง การลากวางวัตถุจะถูกคำนวณพิกัดเป็นจุด (Dots) ตาม DPI ที่เลือกโดยอัตโนมัติ
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'barcodes',
      title: '2. การสร้างบาร์โค้ด 1D และ 2D (Barcodes & QR)',
      category: 'การออกแบบ',
      icon: <Barcode className="w-4 h-4 text-amber-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">2. การเลือกและสร้างบาร์โค้ด (Barcode Formats)</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              MatchLabel รองรับมาตรฐานบาร์โค้ดสากลทั้ง 1 มิติ (1D) และ 2 มิติ (2D) ครบถ้วน โดยแต่ละประเภทเหมาะกับการใช้งานที่แตกต่างกัน:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-emerald-400 text-sm">Code 128 (แนะนำสำหรับงานทั่วไป)</h3>
              <p className="text-xs text-slate-300">
                รองรับทั้งตัวเลข ตัวอักษรภาษาอังกฤษ และสัญลักษณ์ เหมาะกับรหัสพัสดุ (Tracking No.), เลข Serial Number, และรหัสสินค้าในคลังสินค้า
              </p>
              <div className="text-[11px] font-mono bg-slate-950 p-2 rounded text-slate-400">
                ZPL: ^BCN,100,Y,N,N^FDML-9948201488^FS
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-emerald-400 text-sm">QR Code (2D Barcode)</h3>
              <p className="text-xs text-slate-300">
                เก็บข้อมูลได้หนาแน่นมาก เหมาะสำหรับเก็บ URL เว็บไซต์, ข้อมูล Serial ยาวๆ, หรือข้อความหลายบรรทัด
              </p>
              <div className="text-[11px] font-mono bg-slate-950 p-2 rounded text-slate-400">
                ZPL: ^BQN,2,4,M,7^FDQA,https://matchlabel.io^FS
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-emerald-400 text-sm">Data Matrix (GS1 2D)</h3>
              <p className="text-xs text-slate-300">
                บาร์โค้ด 2 มิติขนาดกะทัดรัด นิยมใช้ในอุตสาหกรรมยา ชิ้นส่วนยานยนต์ และอุปกรณ์อิเล็กทรอนิกส์
              </p>
              <div className="text-[11px] font-mono bg-slate-950 p-2 rounded text-slate-400">
                ZPL: ^BXN,50,200,,,,^FD0108851234567890^FS
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-emerald-400 text-sm">EAN-13 (สินค้าปลีก / Retail)</h3>
              <p className="text-xs text-slate-300">
                บาร์โค้ดตัวเลข 13 หลักมาตรฐานสำหรับสินค้าหน้าร้าน ซูเปอร์มาร์เก็ต และ POS
              </p>
              <div className="text-[11px] font-mono bg-slate-950 p-2 rounded text-slate-400">
                ZPL: ^BEN,100,Y,N^FD8851234567890^FS
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'rfid-cp30',
      title: '3. การเขียนและตั้งค่า RFID (Chainway CP30 UHF RFID)',
      category: 'RFID & Hardware',
      icon: <Radio className="w-4 h-4 text-purple-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">3. คู่มือการตั้งค่า RFID สำหรับ Chainway CP30</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              เครื่องพิมพ์ <strong>Chainway CP30</strong> มาพร้อมกับหัวอ่านและเขียนสัญญาณ UHF RFID (มาตรฐาน EPC Class 1 Gen 2 / ISO 18000-6C) ที่สามารถพิมพ์ฉลากพร้อมฝังข้อมูลลงในชิป RFID ได้ในรอบการพิมพ์เดียวกัน
            </p>
          </div>

          {/* Memory Banks Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-white text-sm">โครงสร้าง Memory Banks ของชิป RFID</h3>
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-800 text-slate-300 uppercase font-mono text-[11px]">
                  <tr>
                    <th className="p-2.5">Memory Bank</th>
                    <th className="p-2.5">ขนาดทั่วไป</th>
                    <th className="p-2.5">หน้าที่และการใช้งาน</th>
                    <th className="p-2.5">คำสั่ง ZPL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr>
                    <td className="p-2.5 font-bold text-emerald-400">EPC (Bank 1)</td>
                    <td className="p-2.5 font-mono">96 - 128 bits (24-32 Hex)</td>
                    <td className="p-2.5">เก็บรหัสประจำตัวสินค้า (ใช้มากที่สุด) สำหรับเครื่องอ่านยิงสแกน</td>
                    <td className="p-2.5 font-mono text-slate-400">^RFW,H,1,2,0^FD...^FS</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-blue-400">TID (Bank 2)</td>
                    <td className="p-2.5 font-mono">64 - 96 bits</td>
                    <td className="p-2.5">Serial Number เฉพาะตัวที่โรงงานผู้ผลิตชิปฝังไว้ (อ่านได้อย่างเดียว Read-only)</td>
                    <td className="p-2.5 font-mono text-slate-400">^FN...^HV...</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-purple-400">User (Bank 3)</td>
                    <td className="p-2.5 font-mono">0 - 512 bits</td>
                    <td className="p-2.5">เก็บข้อมูลเฉพาะของผู้ใช้งาน เช่น วันหมดอายุ, ล็อตการผลิต</td>
                    <td className="p-2.5 font-mono text-slate-400">^RFW,H,3,0,0^FD...^FS</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-amber-400">Reserved (Bank 0)</td>
                    <td className="p-2.5 font-mono">64 bits (32 Access + 32 Kill)</td>
                    <td className="p-2.5">เก็บรหัสผ่านสำหรับล็อก Tag ไม่ให้ถูกเขียนทับ หรือสั่งปิดการทำงานชิป</td>
                    <td className="p-2.5 font-mono text-slate-400">^RFL,password,block,lock</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommended Parameters */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>ค่าพารามิเตอร์ที่แนะนำสำหรับ Chainway CP30</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="font-semibold text-white block mb-1">1. กำลังส่งเสาอากาศ (Write Power):</span>
                แนะนำตั้งไว้ที่ <strong>18 – 24 dBm</strong> (ไม่ควรตั้ง 30 dBm เต็มกำลังหากฉลากอยู่ชิดกัน เพราะคลื่นอาจล้นไปเขียนทับ Tag ดวงถัดไปในม้วน)
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="font-semibold text-white block mb-1">2. การ Calibrate ตำแหน่ง (Position Offset):</span>
                ตั้งค่า <strong>F0</strong> (ตำแหน่งมาตรฐาน) หรือชดเชยไปข้างหน้า <strong>F5</strong> ถึง <strong>F15</strong> หากเสาอากาศของ Tag อยู่ลึกกว่าหัวพิมพ์
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'batch-data',
      title: '4. การนำเข้า Excel & รัน Running Number (Batch Printing)',
      category: 'ข้อมูล & ตัวแปร',
      icon: <FileSpreadsheet className="w-4 h-4 text-blue-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">4. การพิมพ์แบบกลุ่มและการเชื่อมต่อข้อมูล (Batch Data)</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              MatchLabel มีระบบจัดการข้อมูลแบบ Dynamic ทำให้สามารถพิมพ์ฉลากหลายพันแผ่นได้ในคลิกเดียว:
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="font-semibold text-emerald-400 text-sm">การนำเข้าไฟล์ Excel (.xlsx / .csv)</h3>
              <p className="text-slate-300">
                ไปที่แท็บ <strong>"Data / Excel"</strong> ด้านบน แล้วกดปุ่ม <strong>"Import Excel / CSV"</strong> ระบบจะโหลดคอลัมน์ทั้งหมดเข้ามาในตาราง จากนั้นท่านสามารถเลือกผูกคอลัมน์ เช่น <code>Tracking_No</code> เข้ากับบาร์โค้ด หรือ <code>EPC_Hex</code> เข้ากับชิป RFID ได้ทันที
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="font-semibold text-amber-400 text-sm">ตัวนับ Running Number อัตโนมัติ (Auto Serializer)</h3>
              <p className="text-slate-300">
                สามารถกำหนด Prefix (เช่น <code>SN-2026-</code>) กำหนดเลขเริ่มต้น (Start Value) และจำนวนหลัก Padding (เช่น 5 หลัก จะได้ <code>00001</code>, <code>00002</code>, ...) ระบบจะรันหมายเลขใหม่อัตโนมัติตามจำนวนแผ่นที่สั่งพิมพ์
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'printer-zpl',
      title: '5. การต่อเครื่องพิมพ์ & คำสั่ง ZPL-II (Printer Setup & ZPL)',
      category: 'เครื่องพิมพ์ & เทคนิค',
      icon: <Network className="w-4 h-4 text-cyan-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">5. การเชื่อมต่อเครื่องพิมพ์และโค้ดคำสั่ง ZPL-II</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              การสั่งพิมพ์สามารถทำได้ 2 ช่องทางหลัก:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-emerald-400 text-sm">ช่องทางที่ 1: Network LAN (TCP Port 9100)</h3>
              <p className="text-slate-300">
                ต่อสาย LAN เข้ากับเครื่องพิมพ์ Chainway CP30 / Zebra จากนั้นระบุ IP Address ในแท็บ <strong>Printer Settings</strong> (เช่น <code>192.168.1.150:9100</code>) ระบบจะยิง Raw Stream เข้าเครื่องพิมพ์โดยตรงด้วยความเร็วสูง
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-semibold text-blue-400 text-sm">ช่องทางที่ 2: USB ผ่าน Local Print Agent</h3>
              <p className="text-slate-300">
                สำหรับเครื่องพิมพ์ที่ต่อสาย USB ตรงเข้าคอมพิวเตอร์ โปรแกรม <strong>Local Print Agent</strong> ที่รันอยู่ที่ System Tray จะเปิด WebSocket <code>ws://127.0.0.1:9191</code> เพื่อรับคำสั่งพิมพ์จากหน้าเว็บโดยไม่ต้องแสดงหน้าต่าง Print ของบราวเซอร์
              </p>
            </div>
          </div>

          {/* Sample ZPL Code Block */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <span>ตัวอย่างโค้ด ZPL-II ฉบับเต็ม (พร้อมคำสั่ง RFID)</span>
              </h3>
              <button
                onClick={() =>
                  handleCopy(
                    `^XA\n^CI28\n^PW800\n^LL600\n^LH0,0\n^RS1,,,24,20,N\n^RFW,H,1,2,0^FDE280116060000215985C1234^FS\n^FO80,80^A0N,40,34^FDMATCHLABEL LOGISTICS^FS\n^FO80,160^BY2,3,100^BCN,100,Y,N,N^FDML-9948201488^FS\n^FO80,320^BQN,2,4,M,7^FDQA,https://matchlabel.io^FS\n^PQ1,0,1,Y\n^XZ`,
                    'zpl_sample'
                  )
                }
                className="flex items-center space-x-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition-colors"
              >
                {copiedCode === 'zpl_sample' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === 'zpl_sample' ? 'Copied' : 'Copy ZPL'}</span>
              </button>
            </div>

            <pre className="bg-slate-950 p-4 rounded-lg font-mono text-xs text-emerald-400 overflow-x-auto leading-relaxed border border-slate-800">
{`^XA
^CI28
^PW800
^LL600
^LH0,0
^RS1,,,24,20,N
^RFW,H,1,2,0^FDE280116060000215985C1234^FS
^FO80,80^A0N,40,34^FDMATCHLABEL LOGISTICS^FS
^FO80,160^BY2,3,100^BCN,100,Y,N,N^FDML-9948201488^FS
^FO80,320^BQN,2,4,M,7^FDQA,https://matchlabel.io^FS
^PQ1,0,1,Y
^XZ`}
            </pre>
          </div>
        </div>
      ),
    },
    {
      id: 'subscription-license',
      title: '6. ระบบสมาชิก SaaS & การจัดการ License (Subscriptions)',
      category: 'บัญชี & ธุรกิจ',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">6. แพ็กเกจสมาชิกและการจัดการสิทธิ์ (SaaS Licensing)</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              MatchLabel มีโมเดลการสมัครสมาชิกรายเดือน/รายปี (Subscriptions) ให้เลือกตามขนาดของธุรกิจ:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="font-bold text-white text-sm">Starter / Free</h3>
              <div className="text-lg font-bold text-emerald-400">ฟรีตลอดการใช้งาน</div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li>1 ผู้ใช้งาน / 1 เครื่องพิมพ์</li>
                <li>บาร์โค้ด 1D/2D พื้นฐาน</li>
                <li>กรอกข้อมูลสั่งพิมพ์ด้วยตนเอง</li>
                <li>มีลายน้ำเล็กน้อยเมื่อพิมพ์ปริมาณมาก</li>
              </ul>
            </div>

            <div className="bg-slate-900 border border-emerald-500/50 rounded-xl p-5 space-y-3 relative shadow-lg shadow-emerald-950/40">
              <span className="absolute top-3 right-3 text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-semibold border border-emerald-500/30">
                ยอดนิยม
              </span>
              <h3 className="font-bold text-white text-sm">Professional</h3>
              <div className="text-lg font-bold text-emerald-400">$29 / เดือน</div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li>3 ผู้ใช้งาน / 2 เครื่องพิมพ์</li>
                <li>นำเข้าไฟล์ Excel / CSV ไม่จำกัด</li>
                <li>ระบบรัน Serial Number อัตโนมัติ</li>
                <li>บันทึก Template บนระบบ Cloud</li>
              </ul>
            </div>

            <div className="bg-slate-900 border border-purple-500/50 rounded-xl p-5 space-y-3 shadow-lg shadow-purple-950/40">
              <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-semibold border border-purple-500/30">
                สำหรับโรงงาน
              </span>
              <h3 className="font-bold text-white text-sm">Industrial RFID</h3>
              <div className="text-lg font-bold text-purple-400">$79 / เดือน</div>
              <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                <li>5 ผู้ใช้งาน / 5 เครื่องพิมพ์</li>
                <li><strong>ระบบเขียนและตั้งค่า RFID เต็มรูปแบบ</strong></li>
                <li>เชื่อมต่อ Chainway CP30 SDK โดยตรง</li>
                <li>เชื่อมต่อฐานข้อมูล SQL (MySQL / MSSQL)</li>
                <li>โหมด Offline License 30 วัน</li>
              </ul>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const filteredSections = sections.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeSection = sections.find((s) => s.id === activeSectionId) || sections[0];

  return (
    <div className="flex-1 bg-slate-950 text-slate-200 flex overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        {/* Search */}
        <div className="p-4 border-b border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาหัวข้อคู่มือ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Section List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredSections.map((section) => {
            const isActive = section.id === activeSectionId;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSectionId(section.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-all ${
                  isActive
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="shrink-0">{section.icon}</div>
                <span className="truncate flex-1">{section.title}</span>
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-600'}`} />
              </button>
            );
          })}
        </div>

        {/* Download PDF Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400 text-center">
          MatchLabel Knowledge Base v1.0
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto">
        {activeSection.content}
      </main>
    </div>
  );
};
