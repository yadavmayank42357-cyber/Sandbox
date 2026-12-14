import React from 'react';
import { Maximize, Play, Settings } from 'lucide-react';

interface TitleOverlayProps {
  onStart: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  onStart,
  onOpenSettings,
  onToggleFullscreen,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10">
      <div className="flex items-center justify-between">
        <div className="rounded-lg border border-white/15 bg-slate-950/90 px-3.5 py-1.5 text-xs font-bold tracking-widest text-amber-300 uppercase">
          Open World · 3D City Sandbox
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-emerald-300 shadow-lg hover:bg-slate-800"
          >
            <Maximize className="h-4 w-4" />
            Fullscreen
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2 text-xs font-bold text-slate-200 shadow-lg hover:border-amber-400/60 hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-amber-300" />
            Settings
          </button>
        </div>
      </div>

      <div className="pointer-events-auto max-w-xl rounded-2xl border border-white/15 bg-slate-950/90 p-6 shadow-2xl sm:p-8">
        <svg
          viewBox="0 0 460 76"
          className="mb-2 w-full max-w-[390px]"
          aria-label="City Sandbox"
        >
          <defs>
            <linearGradient id="csTitleGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect x="0" y="10" width="8" height="54" rx="2" fill="url(#csTitleGrad)" />
          <text
            x="22"
            y="48"
            fill="#f8fafc"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="40"
            letterSpacing="3"
          >
            CITY SANDBOX
          </text>
          <text
            x="24"
            y="69"
            fill="#94a3b8"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="700"
            fontSize="12"
            letterSpacing="3.2"
          >
            LANDMARKS · CHEAT PHONE · METRO · PENTHOUSE
          </text>
        </svg>

        <p className="mb-5 text-sm leading-relaxed text-slate-300">
          Spawn at your Grand 36m Penthouse, ride the express lift, unlock your Auto-Shutter Garage with PIN{' '}
          <span className="font-mono font-bold text-amber-300">4270</span>, open your Smartphone (<span className="font-mono font-bold text-sky-300">P</span>) to dial Supercar Cheat Codes, and explore enterable{' '}
          <span className="font-semibold text-white">Burj Khalifa, Empire State, India Gate, Eiffel Tower &amp; Great Pyramid</span>!
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold tracking-wide text-slate-950 transition-transform hover:scale-[1.02] hover:bg-amber-300 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            PLAY NOW
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-sky-300" />
            Settings
          </button>
          <span className="text-xs font-medium text-slate-400">
            Press <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-200">Enter</kbd>
          </span>
        </div>

        <div className="mt-5 border-t border-slate-800 pt-3.5 text-xs tracking-wide text-slate-400">
          WASD / Joystick Walk &amp; Drive · E Enter/Exit/Lift · P Cheat Phone · F RPG · T Train · Y Metro · M Map
        </div>
      </div>
    </div>
  );
};
