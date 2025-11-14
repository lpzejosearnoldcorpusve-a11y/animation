'use client';

import { SceneProvider } from '@/context/scene-context';
import AFrameScene from '@/components/aframe-scene';
import ControlPanel from '@/components/control-panel';
import ObjectsPanel from '@/components/objects-panel';

export default function Home() {
  return (
    <SceneProvider>
      <div className="w-full h-screen flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        {/* Main 3D Scene */}
        <div className="flex-1 relative">
          <AFrameScene />
        </div>

        {/* UI Panels */}
        <div className="flex gap-4 p-4 bg-slate-900/80 backdrop-blur border-t border-slate-700">
          <ControlPanel />
          <ObjectsPanel />
        </div>
      </div>
    </SceneProvider>
  );
}
