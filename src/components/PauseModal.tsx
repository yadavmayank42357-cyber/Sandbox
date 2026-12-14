import React from 'react';
import { Home, Play, Settings } from 'lucide-react';

interface PauseModalProps {
  score: number;
  beacons: number;
  onResume: () => void;
  onResetHome: () => void;
  onOpenSettings: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  score,
  beacons,
  onResume,
  onResetHome,
  onOpenSettings,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-wide text-amber-300">CITY SANDBOX · PAUSED</h2>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            <Settings className="h-3.5 w-3.5 text-amber-300" />
            Settings
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Score: <span className="font-mono font-bold text-emerald-300 tabular-nums">{score}</span> · Checkpoints:{' '}
          <span className="font-mono font-bold text-sky-300 tabular-nums">{beacons}</span>
        </p>

        <div className="mt-5 space-y-2 rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-xs text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-400">Walk / Drive / Steer</span>
            <span className="font-semibold text-white">W A S D / Analog Wheel</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Enter / Exit Vehicle / Lift / Keypad</span>
            <span className="font-semibold text-amber-300">E</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Smartphone &amp; Cheat Codes</span>
            <span className="font-semibold text-sky-300">P</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Fire RPG / Drag Camera Orbit</span>
            <span className="font-semibold text-white">F or Click / Mouse Drag</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Drive Freight Train / City Metro</span>
            <span className="font-semibold text-white">T / Y</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">World Map / Fullscreen</span>
            <span className="font-semibold text-white">M / F11</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Lights / Camera / Horn / Home</span>
            <span className="font-semibold text-white">L / C / H / R</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume
          </button>
          <button
            type="button"
            onClick={() => {
              onResetHome();
              onResume();
            }}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700"
          >
            <Home className="h-4 w-4" />
            Return Home
          </button>
        </div>
      </div>
    </div>
  );
};
