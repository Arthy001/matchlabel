# BarTender-like Label Design, RFID Printing & SaaS Platform (MatchLabel)
## Implementation Plan & Product Roadmap

---

## 1. Executive Summary & Product Vision

**MatchLabel** is a modern, cloud-connected visual label design and industrial printing software platform designed as an alternative to **BarTender / Seagull Scientific** and **ZebraDesigner**. It enables businesses to design, manage, dynamic-bind, and print barcode & UHF RFID labels effortlessly via a **SaaS Subscription model** (Tiered pricing by Users, Printers, and Automation volume).

### Key Value Propositions
* **Modern WYSIWYG Web & Desktop Designer**: Intuitive canvas (Konva.js / HTML5 Canvas / Vector engine) with millimeter/inch/dot grid snapping.
* **Native ZPL & Chainway RFID Engine**: Direct native ZPL generation and tight integration with the **Chainway CP30 / ZPL Windows SDK** for direct USB, Network, Serial, and Bluetooth printing with RFID tag encoding (EPC, TID, User Memory, Lock, Power control).
* **Cloud Template Hub & Team Collaboration**: Save, version, and share label templates across teams and branches.
* **Data Sources & Batch Automation**: Connect to Excel, CSV, Google Sheets, ERP REST APIs, SQL databases, and automated serialization counters.
* **SaaS Subscription & License Management**: Tiered recurring subscriptions (Monthly/Annual), offline license lease validation, seat & printer license tracking.

---

## 2. System Architecture & Tech Stack

```mermaid
graph TD
    subgraph "Cloud SaaS Platform"
        WebClient["Web Designer & Dashboard (Next.js / React)"]
        CloudAPI["Cloud Backend API (NestJS / Go / Fastify)"]
        DB[(PostgreSQL + Supabase / Redis)]
        Billing["Billing Engine (Stripe / Omise / LemonSqueezy)"]
        TemplateStore["Cloud Template Storage (S3 / R2)"]
    end

    subgraph "Local Desktop & Client Layer"
        DesktopApp["Desktop Designer (Electron / Tauri)"]
        LocalPrintService["Local Print Tray Agent (WebSocket/HTTP Bridge)"]
    end

    subgraph "Hardware & Print Output"
        SDK["Chainway / ZPL Windows SDK (DLL)"]
        ZPLGen["Native ZPL / TSPL Stream Generator"]
        Printer["Industrial / Desktop Label Printers (CP30, Zebra, TSC)"]
        RFID["UHF RFID Tag / Transponder"]
    end

    WebClient -->|HTTPS / WSS| CloudAPI
    DesktopApp -->|License & Cloud Sync| CloudAPI
    CloudAPI --> DB
    CloudAPI --> Billing
    CloudAPI --> TemplateStore

    WebClient -->|WSS / Localhost HTTP| LocalPrintService
    DesktopApp -->|Direct FFI / Native Bridge| SDK
    LocalPrintService -->|C / C++ Wrapper| SDK
    LocalPrintService --> ZPLGen
    SDK --> Printer
    ZPLGen --> Printer
    Printer --> RFID
```

### Recommended Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend / Designer Canvas** | **React / Next.js + Konva.js (or Fabric.js)** + Tailwind CSS + shadcn/ui | High performance 2D vector rendering, multi-layer canvas, snap-to-grid, zoom/pan, export to SVG/JSON/PNG. |
| **Desktop Wrapper** | **Tauri (Rust) or Electron** | Cross-platform, lightweight binary, secure local hardware access, ability to call C DLLs natively. |
| **Print Agent / Local Driver Bridge** | **Go / Rust / C# (.NET Core)** or Tauri Native FFI | Runs silently in Windows System Tray, listens on `127.0.0.1:9191` (WebSocket/REST), communicates with `ZPL Windows SDK DLL` and Raw Win32 Spooler. |
| **Backend SaaS & Auth** | **Node.js (NestJS) / Go + PostgreSQL + Prisma/Drizzle** | Multi-tenant architecture, RBAC, OAuth2/JWT auth, template versioning, print job queue. |
| **Subscription & Licensing** | **Stripe / LemonSqueezy / Omise / Paddle** | Automated recurring payments, customer portal, license key generation with cryptographic offline lease tokens (Ed25519). |
| **ZPL/RFID Engine** | **TypeScript + C/C++ Binding** | Bidirectional parser/generator between Canvas JSON Schema $\leftrightarrow$ Native ZPL commands (`^XA...^XZ`, `^RB`, `^RF`, `^WT`, `^RS`, etc.). |

---

## 3. Core Modules & Features Breakdown

### Module 1: WYSIWYG Visual Label Designer
1. **Canvas & Ruler System**:
   * Customizable label size (Width $\times$ Height in mm, inches, or printer dots: 203 DPI, 300 DPI, 600 DPI).
   * Multi-column labels (Labels per row, gap/pitch, margins).
   * Rotation ($0^\circ, 90^\circ, 180^\circ, 270^\circ$).
2. **Design Objects**:
   * **Text**: Scalable vector fonts, built-in printer fonts (Font A–Z, 0–9), multi-line text boxes, word wrapping, alignment.
   * **1D Barcodes**: Code 128 (Auto/A/B/C), Code 39, EAN-13, EAN-8, UPC-A, UPC-E, Interleaved 2 of 5, Codabar, Code 93.
   * **2D Barcodes**: QR Code (Model 2, Micro QR), Data Matrix (ECC 200, GS1 format), PDF417, MicroPDF417.
   * **Vector Shapes**: Rectangle, Rounded Rectangle, Circle, Ellipse, Line, Diagonal Line, Fill / Invert colors.
   * **Images / Logos**: Monochrome dithering (Floyd-Steinberg), 1-bit bitmap converter optimized for thermal printheads (`^GFA` / `~DG`).
3. **Data Binding & Variables**:
   * Fixed static text.
   * Auto-increment / Decrement serialization counters (Numeric, Alphanumeric, Hex, Custom steps, Prefix/Suffix).
   * System Date / Time stamps with custom format strings (`YYYY-MM-DD`, `HH:mm:ss`, Expiry date offsets).
   * Variable prompts (User input at print-time).
   * Database field binding (Column mappings).

---

### Module 2: RFID Encoding & Calibration Engine (Chainway CP30 Focus)
Full integration with the **ZPL Windows SDK** and native ZPL RFID command set:

1. **RFID Transponder Mapping**:
   * **EPC Memory Bank**: Hex / ASCII encoding, custom bit lengths (96-bit, 128-bit, 496-bit).
   * **TID Reading**: Read factory unique chip serialization (`ZPL_RfidReadChipSerialization` / `^FN^FS^HV`).
   * **User Memory Bank**: Custom structured data blocks (`ZPL_RfidDefineDataStruct` / `^RB`).
   * **Reserved Bank (Access & Kill Passwords)**: Set and protect passwords (`ZPL_RfidSetLockTagAndPassword`).
2. **Printer RFID Hardware Control**:
   * Transponder Position Calibration (`ZPL_RfidCorrectXpdnrPosition` / `^RR`, forward/backward offsets `F0–Fxxx`, `B0–B30`).
   * Read & Write Power Attenuation (`ZPL_RfidSetPowerLevel` / `^RS`, 0–30 dBm, Antenna Port 1/2 selection).
   * Retry Count & Error Handling Policies (`ZPL_RfidRetryCount`, `ZPL_RfidSetParameters`, Pause on error, Void label marking).
   * RFID Return Host Datalog (`ZPL_RfidReturnHostDatalog`).

---

### Module 3: Native ZPL Generator & Print Engine
1. **High-Efficiency ZPL Compiler**:
   * Translates visual designer JSON directly to optimized, pure ZPL-II stream (`^XA...^XZ`).
   * Eliminates bloated graphic rasterization by using native printer primitives (`^FO`, `^FD`, `^BC`, `^BQ`, `^BX`, `^GB`, `^RF`, `^WT`).
2. **Dual-Mode Printing Architecture**:
   * **Cloud / Web-to-Print via Local Agent**: Web browser connects to local lightweight service via WebSocket (`ws://localhost:9191`) to send raw bytes directly to USB/Network printer.
   * **Direct Desktop App Driver**: Desktop app calls `ZPL Windows SDK` (`PrinterCreator`, `PortOpen`, `WriteData`, `DirectIO`, `PortClose`) or sends directly via TCP Socket (Port 9100) / Windows Winspool Raw Print.
   * **Batch Print Processor**: Stream hundreds/thousands of labels with high-speed variable data injection.

---

### Module 4: Data Integration & Batch Printing
1. **File Imports**: Excel (`.xlsx`, `.xls`), CSV, TSV, JSON.
2. **Database Connectors (Pro/Enterprise Tier)**: MySQL, PostgreSQL, Microsoft SQL Server, Oracle, ODBC.
3. **REST API / Webhooks**: Trigger print jobs externally from ERP/WMS systems (SAP, Oracle NetSuite, Odoo, custom logistics software).
4. **Print Station / Operator Mode**: Simplified full-screen UI for shop-floor operators to search records, input quantities, preview, and print with one click.

---

### Module 5: SaaS Subscription & Licensing Engine

#### 1. Tiered Pricing Model (SaaS)
| Plan | Target Audience | Key Features & Limits | Price Model (Suggested) |
| :--- | :--- | :--- | :--- |
| **Free / Starter** | Small shops, testing | 1 User, 1 Printer, Standard 1D/2D Barcodes, Manual input only, Watermarked or limited print volume. | **$0** / Free |
| **Standard / Pro** | Small & Medium Businesses | 3 Users, 2 Printers, Full Barcode suite, Excel/CSV batch printing, Serialization, Cloud template storage. | **$19 - $29** / month |
| **Industrial / RFID** | Manufacturing, Warehouses, Logistics | 5 Users, 5 Printers, Full **RFID Encoding** (EPC/TID/User/Lock), Chainway CP30 direct SDK, Database connectors. | **$49 - $79** / month |
| **Enterprise** | Large Scale / Automation | Unlimited Users, Unlimited Printers (Add-on based), Automated Print Service, REST API integration, ERP Webhooks, Dedicated support, On-premise option. | **$149+** / month or Custom |

#### 2. License Enforcement & Offline Lease
* **Cryptographic Activation Tokens**: Signed with asymmetric keys (Ed25519/RSA).
* **Offline Grace Period**: Desktop app can work offline up to 14–30 days before requiring a periodic license check-in.
* **Printer Fingerprinting / Counting**: Track active printer serial numbers/MAC addresses connected to each organization.

---

## 4. Phased Implementation Roadmap

```
[Month 1] ─── Phase 1: Core Designer Canvas & ZPL Generator Engine
[Month 2] ─── Phase 2: Local Print Agent & Chainway ZPL SDK Integration
[Month 3] ─── Phase 3: RFID Encoding Suite & Batch Data Connectors
[Month 4] ─── Phase 4: SaaS Cloud Backend, User Auth & Stripe Subscription
[Month 5] ─── Phase 5: Desktop App Packaging (Tauri/Electron), QA & Beta Launch
[Month 6] ─── Phase 6: Enterprise Automation, API & Commercial Go-To-Market
```

### Phase 1: Core Designer Canvas & ZPL Generator Engine (Weeks 1 – 4)
- [ ] Build React + Konva.js responsive design canvas with grid snapping, millimeter rulers, and zoom controls.
- [ ] Implement design elements: Text (TrueType + Bitmap fonts), 1D Barcodes (Code 128, EAN13, Code 39), 2D Barcodes (QR, DataMatrix, PDF417), Rectangles, Circles, Lines, and Image upload with dithering.
- [ ] Implement Property Inspector panel (X, Y, Width, Height, Rotation, Font size, Barcode ratios).
- [ ] Build JSON Template schema serializer/deserializer.
- [ ] Build pure TypeScript ZPL-II code generator (`^XA...^XZ`) matching the canvas objects pixel-perfect at 203 & 300 DPI.

### Phase 2: Local Print Agent & Chainway SDK Bridge (Weeks 5 – 8)
- [ ] Develop lightweight background Print Service (Go/Rust/C#) with Tray icon.
- [ ] Implement C DLL wrapper for `ZPL Windows SDK` (`PrinterCreator`, `PortOpen`, `WriteData`, `DirectIO`, `PortClose`).
- [ ] Support connection types: USB, Network (Raw TCP 9100), COM Serial port, and Windows Printer Spooler.
- [ ] Implement WebSocket server (`ws://127.0.0.1:9191`) for secure Web-to-Print communication.
- [ ] Implement bidirectional printer status query (`ZPL_GetPrinterStatus`, paper out, ribbon out, head open).

### Phase 3: RFID Encoding Suite & Data Integration (Weeks 9 – 12)
- [ ] Create visual RFID Tag Configuration Panel in the Designer:
  - EPC Data setup (Hex/ASCII/Dynamic string).
  - TID serialization reader (`ZPL_RfidReadChipSerialization`).
  - User Memory block partitions (`ZPL_RfidDefineDataStruct`).
  - Access/Kill Password & Lock configurations (`ZPL_RfidSetLockTagAndPassword`).
  - Antenna Power levels & retry logic (`ZPL_RfidSetPowerLevel`, `ZPL_RfidRetryCount`).
- [ ] Build Batch Printing & Data Source engine:
  - CSV / Excel file upload & column picker.
  - Serialization auto-increment engine (`<#0001>`, `<#0002>`).
  - System Date/Time variables and dynamic prompt inputs.
- [ ] Test RFID encoding and calibration on physical Chainway CP30 printer.

### Phase 4: Cloud SaaS Platform & Subscription Billing (Weeks 13 – 16)
- [ ] Multi-tenant backend database (PostgreSQL) with Organization & User management.
- [ ] Authentication system (Email/Password, Google OAuth, Magic Link).
- [ ] Cloud Template Storage: Save, organize in folders, share templates, version history.
- [ ] Payment gateway integration (Stripe / LemonSqueezy / Omise):
  - Checkout session, Webhook listener for subscription creation, renewals, cancellations, and upgrades.
  - Customer billing portal for invoice downloading and payment method updates.
- [ ] License key validation API and cryptographic offline lease generator.

### Phase 5: Desktop Packaging, Polish & Beta Launch (Weeks 17 – 20)
- [ ] Package Desktop application using Tauri / Electron (Windows installer `.msi`/`.exe`, macOS, Linux).
- [ ] Implement Print Station / Kiosk Operator Mode for fast shop-floor operation.
- [ ] End-to-end integration testing across thermal printers (CP30, Zebra ZT/ZD series, TSC).
- [ ] Public Landing page, Documentation, Video tutorials, and User Onboarding flow.
- [ ] Closed Beta release with selected pilot customers (warehouses, logistics, retail).

### Phase 6: Enterprise Features & Scaling (Weeks 21 – 24)
- [ ] Automated Print Watchdog (Folder monitoring for automatic CSV/XML/JSON auto-print).
- [ ] Cloud REST API & Webhooks for external ERP/WMS integrations.
- [ ] Audit logs and Print history analytics (Print volume per printer/user).
- [ ] Formal Commercial Launch & Marketing campaign.

---

## 5. Risk Assessment & Mitigation

| Potential Risk | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Browser Print Limitations (Web-to-Print)** | High | Standard web browsers cannot send raw ZPL bytes to USB/Network printers without print dialogs. **Solution**: Use the local lightweight Background Print Agent (WebSocket bridge). |
| **RFID Transponder Alignment / Misreads** | Medium | Provide built-in Calibration wizard UI that calls `ZPL_RfidCorrectXpdnrPosition` and `ZPL_RfidSetPowerLevel` with visual feedback. |
| **Offline Desktop License Piracy** | Medium | Implement asymmetric Ed25519 cryptographic lease tokens with maximum 14–30 day offline expiry requiring periodic online refresh. |
| **Cross-Printer Compatibility (Zebra vs. TSC vs. Chainway)** | Medium | Output standardized ZPL-II baseline commands supported natively by almost all industrial thermal printers (or provide TSPL/CPCL translation layer). |

---

## 6. Verification & Acceptance Criteria

1. **Design Precision**: Visual canvas accurately represents millimetre dimensions and renders barcode/text matching physical printed labels within $\pm 0.2\text{ mm}$ accuracy.
2. **RFID Functionality**: Successfully write EPC, read TID, configure User memory, and set Tag passwords on Chainway CP30 with verification report.
3. **Print Performance**: Batch printing 1,000 serialized labels from an Excel file completes without memory leak or buffer overflow.
4. **Subscription Automation**: Users subscribing on the website immediately have their account upgraded, licenses issued, and payment renewals processed automatically.
