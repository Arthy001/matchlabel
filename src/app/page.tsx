'use client';

import React, { useState } from 'react';
import { useDesignerStore } from '@/store/designer-store';
import { DesktopMenuBar } from '@/components/designer/DesktopMenuBar';
import { RibbonToolbar } from '@/components/designer/RibbonToolbar';
import { CanvasStage } from '@/components/designer/CanvasStage';
import { RightPropertyPanel } from '@/components/designer/RightPropertyPanel';
import { StatusBar } from '@/components/designer/StatusBar';
import { RfidTab } from '@/components/designer/RfidTab';
import { DataTab } from '@/components/designer/DataTab';
import { SettingsTab } from '@/components/designer/SettingsTab';
import { GuideTab } from '@/components/designer/GuideTab';
import { PrintStationTab } from '@/components/designer/PrintStationTab';

export default function MatchLabelApp() {
  const { activeTab } = useDesignerStore();
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#121214] text-[#E4E4E7] overflow-hidden font-sans select-none">
      {/* 1. Classic Desktop Menu Bar */}
      <DesktopMenuBar />

      {/* 2. Formatting Ribbon Toolbar */}
      {activeTab === 'designer' && <RibbonToolbar />}

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {activeTab === 'designer' && (
          <>
            {/* Precision Canvas with Metric Rulers & RFID Inlay */}
            <CanvasStage onCursorMove={setCursorPos} />

            {/* Right Property Inspector Panel */}
            <RightPropertyPanel />
          </>
        )}

        {activeTab === 'station' && <PrintStationTab />}

        {activeTab === 'rfid' && <RfidTab />}

        {activeTab === 'data' && <DataTab />}

        {activeTab === 'settings' && <SettingsTab />}

        {activeTab === 'guide' && <GuideTab />}
      </div>

      {/* 4. High-Density CAD Status Bar */}
      <StatusBar cursorPos={cursorPos} />
    </div>
  );
}
