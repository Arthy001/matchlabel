'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Printer,
  Barcode,
  Layers,
  Database,
  Cpu,
  Wifi,
  FileDown,
  ArrowLeft,
  Search,
  CheckCircle2,
  Terminal,
  ShieldCheck,
  AlertTriangle,
  Zap,
} from 'lucide-react';

export default function HelpPage() {
  const [activeSection, setActiveSection] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const handlePrintPdf = () => {
    window.print();
  };

  const sections = [
    { id: 'overview', title: 'ภาพรวมระบบ (Overview)', icon: Zap },
    { id: 'designer', title: 'เครื่องมือออกแบบ (Designer Guide)', icon: Layers },
    { id: 'barcode', title: 'บาร์โค้ด & GS1 Wizard', icon: Barcode },
    { id: 'print-station', title: 'จุดพิมพ์คลังสินค้า (Print Station)', icon: Printer },
    { id: 'cloud-hub', title: 'คลาวด์เทมเพลต (Cloud Hub)', icon: Database },
    { id: 'hardware-agent', title: 'เครื่องพิมพ์ & Print Agent', icon: Wifi },
    { id: 'developer-api', title: 'คู่มือ Admin & API Reference', icon: Terminal },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between shadow-xs print:hidden">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            กลับหน้าหลัก Designer
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 tracking-tight text-lg">MatchLabel</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              User Manual & Docs
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64 hidden sm:block">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาคู่มือ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-slate-50"
            />
          </div>
          <button
            onClick={handlePrintPdf}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download / Print PDF
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto p-6 gap-8">
        {/* Sidebar Navigation */}
        <aside className="w-64 shrink-0 hidden md:block print:hidden">
          <div className="sticky top-20 bg-white border border-slate-200 rounded-xl p-3 shadow-xs">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">
              สารบัญเนื้อหา
            </div>
            <nav className="space-y-1">
              {sections.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      setActiveSection(sec.id);
                      const el = document.getElementById(sec.id);
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                    {sec.title}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 pt-4 border-t border-slate-100 px-3 text-xs text-slate-500">
              <div>เวอร์ชันระบบ: MatchLabel 1.0</div>
              <div>Runtime: Cloudflare Workers</div>
              <div>Database: Neon PostgreSQL</div>
            </div>
          </div>
        </aside>

        {/* Content Body */}
        <main className="flex-1 bg-white border border-slate-200 rounded-xl p-8 sm:p-10 shadow-xs space-y-12 print:border-none print:shadow-none print:p-0">
          
          {/* Document Header for Print */}
          <div className="border-b border-slate-200 pb-6">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              MatchLabel™ User Manual & Technical Guide
            </h1>
            <p className="mt-2 text-slate-600 text-base leading-relaxed">
              คู่มือการใช้งานระบบออกแบบและพิมพ์ป้ายฉลากอุตสาหกรรม Zebra ZPL ฉบับสมบูรณ์ 
              ครอบคลุมการออกแบบฉลาก, บาร์โค้ด GS1, การยิงพิมพ์ในคลังสินค้า, และการดูแลรักษาระบบ
            </p>
          </div>

          {/* Section: Overview */}
          <section id="overview" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Zap className="w-5 h-5 text-blue-600" />
              <h2>1. ภาพรวมระบบ (System Overview)</h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              <strong>MatchLabel</strong> คือแพลตฟอร์ม Cloud Label Management ระดับอุตสาหกรรมที่ถูกออกแบบมาเพื่อทดแทนซอฟต์แวร์แบบดั้งเดิม 
              ทำงานบน Next.js สถาปัตยกรรม Edge Serverless (Cloudflare Workers) ร่วมกับ Neon Cloud PostgreSQL และมี Local Print Agent 
              ทำหน้าที่บริดจ์คำสั่ง ZPL ตรงเข้าสู่เครื่องพิมพ์ Zebra ในเครือข่ายความเร็วสูง
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900 flex items-center gap-2 mb-1">
                  <Layers className="w-4 h-4 text-blue-600" /> Web Designer
                </div>
                <div className="text-xs text-slate-600">
                  ออกแบบป้ายฉลากแบบ WYSIWYG คำนวณพิกเซล/มิลลิเมตรตามความละเอียดหัวพิมพ์ 203, 300, 600 DPI แบบ 1:1
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900 flex items-center gap-2 mb-1">
                  <Database className="w-4 h-4 text-emerald-600" /> Cloud Database
                </div>
                <div className="text-xs text-slate-600">
                  จัดเก็บเทมเพลตและประวัติการพิมพ์แบบเรียลไทม์บน Neon Serverless PostgreSQL ปลอดภัยและเข้าถึงได้จากทุกที่
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900 flex items-center gap-2 mb-1">
                  <Printer className="w-4 h-4 text-amber-600" /> Local Print Agent
                </div>
                <div className="text-xs text-slate-600">
                  แอปพลิเคชันบริดจ์ในระบบ LAN สั่งพิมพ์ตรงผ่านพอร์ต TCP 9100 เข้า Zebra โดยไม่ต้องผ่านไดรเวอร์ Windows
                </div>
              </div>
            </div>
          </section>

          {/* Section: Designer Guide */}
          <section id="designer" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h2>2. คู่มือเครื่องมือออกแบบ (Designer Guide)</h2>
            </div>
            
            <h3 className="font-bold text-slate-800 text-base">2.1 แถบเครื่องมือ Ribbon และการจัดวาง Element</h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>Text (ข้อความ):</strong> รองรับทั้งข้อความตายตัว และตัวแปรข้อมูลไดนามิก เช่น <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600 font-mono text-xs">{`{{SKU}}`}</code> หรือ <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600 font-mono text-xs">{`{{LOT}}`}</code></li>
              <li><strong>Shapes & Lines:</strong> กล่องสี่เหลี่ยม, เส้นแบ่ง, วงกลม พร้อมปรับความหนาเส้น (Border Thickness)</li>
              <li><strong>Graphics (รูปภาพ & โลโก้):</strong> ระบบประมวลผลแปลงภาพสีเป็นขาวดำ (Monochrome 1-bit) อัตโนมัติด้วย <em>Floyd-Steinberg Dithering</em> และคอมไพล์เป็นคำสั่งกราฟิกความเร็วสูง <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono text-xs">^GFA</code> ของ Zebra</li>
            </ul>

            <h3 className="font-bold text-slate-800 text-base pt-2">2.2 การจัดการเลเยอร์ (Layer Management)</h3>
            <p className="text-slate-600 text-sm">
              คลิกเปิดพาเนล <strong>Layers</strong> ที่มุมขวาเพื่อปรับลำดับ Z-Index (หน้าสุด/หลังสุด), ล็อคตำแหน่ง (Lock) ไม่ให้ขยับโดยไม่ตั้งใจ, และซ่อน/แสดง Element ได้อิสระ
            </p>
          </section>

          {/* Section: Barcode & GS1 */}
          <section id="barcode" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Barcode className="w-5 h-5 text-blue-600" />
              <h2>3. บาร์โค้ด & GS1 Wizard (Standard Compliance)</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              MatchLabel รองรับบาร์โค้ด 1D และ 2D ทุกรูปแบบมาตรฐาน โดยเฉพาะการสร้างบาร์โค้ดตามมาตรฐานสากล GS1:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-slate-200 text-left">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="border border-slate-200 px-4 py-2 font-semibold">ประเภทโค้ด</th>
                    <th className="border border-slate-200 px-4 py-2 font-semibold">มาตรฐานที่รองรับ</th>
                    <th className="border border-slate-200 px-4 py-2 font-semibold">การใช้งานทั่วไป</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  <tr>
                    <td className="border border-slate-200 px-4 py-2 font-medium text-slate-900">1D Barcodes</td>
                    <td className="border border-slate-200 px-4 py-2">Code 128, Code 39, EAN-13, ITF-14</td>
                    <td className="border border-slate-200 px-4 py-2">รหัสสินค้าทั่วไป, Tracking Number</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 px-4 py-2 font-medium text-slate-900">2D Barcodes</td>
                    <td className="border border-slate-200 px-4 py-2">QR Code, DataMatrix</td>
                    <td className="border border-slate-200 px-4 py-2">ฉลากพื้นที่จำกัด, Electronic Components</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-200 px-4 py-2 font-medium text-slate-900">GS1-128 / GS1-DM</td>
                    <td className="border border-slate-200 px-4 py-2">Application Identifiers (AI)</td>
                    <td className="border border-slate-200 px-4 py-2">ฉลากขนส่งกล่อง/พาเลท SSCC, วันหมดอายุ, Lot</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-blue-900">
              <strong>วิธีใช้งาน GS1 Wizard:</strong> กดปุ่ม <em>GS1 Wizard</em> บน Ribbon Toolbar เลือกตัวระบุ เช่น (01) GTIN, (10) Batch/Lot, (17) Exp Date ระบบจะคำนวณ Check Digit และจัดรูปแบบ FNC1 ให้อัตโนมัติ
            </div>
          </section>

          {/* Section: Print Station */}
          <section id="print-station" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Printer className="w-5 h-5 text-blue-600" />
              <h2>4. จุดพิมพ์คลังสินค้า (Print Station & Scanner Wedge)</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              โหมด Print Station ถูกออกแบบมาสำหรับเจ้าหน้าที่หน้างาน (Warehouse Operator) เพื่อให้การพิมพ์ฉลากเป็นไปอย่างรวดเร็วและไม่มีข้อผิดพลาด:
            </p>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Barcode Wedge Scanner Support:</strong> รองรับการยิงสแกนจากเครื่องอ่านบาร์โค้ดมือถือ หรือ Handheld PDA (เช่น Chainway CP30) เมื่อยิงรหัส ระบบจะค้นหาแถวข้อมูลที่ตรงกันใน Data Grid ทันที
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Auto-Advance Mode:</strong> เมื่อกดพิมพ์หรือยิงสแกน ระบบจะสั่งพิมพ์ฉลากพร้อมเลื่อนเคอร์เซอร์ไปยังรายการถัดไปให้อัตโนมัติ ช่วยลดเวลาการทำงานหน้าเครื่องพิมพ์
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Labelary Simulator & Audit Log:</strong> แสดงภาพตัวอย่างผลลัพธ์ฉลากจริงเสมือนพิมพ์ออกจากเครื่อง พร้อมบันทึกประวัติการพิมพ์ทุกรอบ (Print Audit Log) สามารถส่งออกรายงานเป็น CSV ได้
                </div>
              </div>
            </div>
          </section>

          {/* Section: Cloud Hub */}
          <section id="cloud-hub" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Database className="w-5 h-5 text-blue-600" />
              <h2>5. คลังเทมเพลตบนคลาวด์ (Cloud Template Hub)</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              ผู้ใช้สามารถบันทึกเทมเพลตฉลากขึ้นคลาวด์เพื่อให้ทุกแผนกในองค์กรใช้งานร่วมกันได้ทันที โดยเชื่อมโยงกับฐานข้อมูล Neon Serverless PostgreSQL:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-sm">
              <li><strong>บันทึก (Save to Cloud):</strong> กดปุ่ม <em>Cloud Templates &gt; Save to Cloud</em> ตั้งชื่อและหมวดหมู่ เทมเพลตจะถูกซิงก์ขึ้นสู่ Cloud Database ทันที</li>
              <li><strong>เปิดใช้งาน (Load Template):</strong> เลือกเทมเพลตที่ต้องการจากรายการคลาวด์ ระบบจะโหลดขนาด, DPI, และ Element ทั้งหมดลงบน Canvas ทันที</li>
              <li><strong>ระบบ Versioning:</strong> ทุกครั้งที่มีการแก้ไขและบันทึกซ้ำ ระบบจะเพิ่มเลข Version ให้อัตโนมัติ ป้องกันการแก้ไขทับซ้อน</li>
            </ul>
          </section>

          {/* Section: Hardware & Agent */}
          <section id="hardware-agent" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Wifi className="w-5 h-5 text-blue-600" />
              <h2>6. การตั้งค่าเครื่องพิมพ์ & MatchLabel Print Agent</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              เนื่องจากเว็บเบราว์เซอร์ไม่สามารถส่ง Raw Socket TCP 9100 ไปยังเครื่องพิมพ์ Zebra ได้โดยตรง เราจึงมี <strong>Print Agent</strong> คอยทำหน้าที่เป็นตัวกลางรับคำสั่งจากหน้าเว็บแล้วส่งเข้าเครื่องพิมพ์:
            </p>

            <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs space-y-2">
              <div className="text-slate-400"># ขั้นตอนการรัน Print Agent บนเครื่องหน้างาน (Windows / Linux)</div>
              <div>cd matchlabel/print-agent</div>
              <div>npm install</div>
              <div>npm run start</div>
              <div className="text-emerald-400"># Output: MatchLabel Print Agent running on http://127.0.0.1:9123</div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>การแก้ปัญหาข้อผิดพลาด:</strong>
                <ul className="list-disc pl-4 mt-1 space-y-0.5 text-xs">
                  <li><strong>Error 502 / Connection Refused:</strong> แสดงว่ายังไม่ได้เปิดโปรแกรม Print Agent หรือโปรแกรมหยุดทำงาน</li>
                  <li><strong>Error 504 / Printer Timeout:</strong> ตรวจสอบว่า IP Address ของเครื่องพิมพ์ Zebra ถูกต้อง และสาย LAN หรือ Wi-Fi อยู่ในวงเดียวกัน</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Section: Developer & Admin */}
          <section id="developer-api" className="scroll-mt-24 space-y-4">
            <div className="flex items-center gap-2.5 text-xl font-bold text-slate-900 border-b border-slate-100 pb-2">
              <Terminal className="w-5 h-5 text-blue-600" />
              <h2>7. คู่มือสำหรับผู้ดูแลระบบ & API Reference</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              ระบบ Deploy อยู่บน Cloudflare Workers สถาปัตยกรรม Edge Runtime และเชื่อมต่อฐานข้อมูล Neon Serverless PostgreSQL ผ่าน HTTP Stateless Driver:
            </p>

            <div className="space-y-3">
              <div className="border border-slate-200 rounded-lg p-3 text-sm">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 font-bold rounded">GET</span>
                  <span className="text-slate-800 font-semibold">/api/templates</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">ดึงรายการเทมเพลตทั้งหมดขององค์กรจาก Neon Database</div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 text-sm">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold rounded">POST</span>
                  <span className="text-slate-800 font-semibold">/api/templates</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">บันทึกหรืออัปเดตเทมเพลต (JsonB elements, ขนาดกว้าง/ยาว, DPI, Gap)</div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 text-sm">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-bold rounded">DELETE</span>
                  <span className="text-slate-800 font-semibold">/api/templates?id={'{templateId}'}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Soft-delete (Archive) เทมเพลตออกจากระบบ</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-800">คำสั่ง Deploy ระบบขึ้น Cloudflare Workers:</div>
              <div className="font-mono bg-white p-2 rounded border border-slate-200 text-slate-700">
                npx opennextjs-cloudflare build ; npx wrangler deploy
              </div>
            </div>
          </section>

          {/* Footer inside document */}
          <div className="pt-8 border-t border-slate-200 text-xs text-slate-400 flex justify-between items-center print:pt-4">
            <div>© 2026 MatchLabel Platform. All rights reserved.</div>
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Certified Industrial Label Standard</span>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
