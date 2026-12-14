import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Play, Settings } from 'lucide-react';

interface LoadingOverlayProps {
  onComplete: () => void;
  onOpenSettings: () => void;
  onToggleFullscreen: () => void;
}

interface LoadingScene {
  id: string;
  title: string;
  subtitle: string;
  bgGradient: string;
  accent: string;
  tip: string;
}

const LOADING_SCENES: LoadingScene[] = [
  {
    id: 'skyline',
    title: 'BURJ KHALIFA & MONUMENT BOULEVARD',
    subtitle: 'Enterable 185m Atrium · Empire State · Eiffel Tower · India Gate',
    bgGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 42%, #7c2d12 85%, #f59e0b 100%)',
    accent: '#fde047',
    tip: 'Press P anytime to open your Smartphone and dial 1111, 2222, or 3333 to spawn Supercars!',
  },
  {
    id: 'penthouse',
    title: 'GRAND PENTHOUSE & AUTO GARAGE',
    subtitle: '36m Express Lift · Rooftop Helipad & Pool · PIN 4270 Auto-Shutter',
    bgGradient: 'linear-gradient(135deg, #090d16 0%, #172554 55%, #0284c7 100%)',
    accent: '#38bdf8',
    tip: 'Unlock your Garage once with PIN 4270 — the shutter opens and closes automatically as you drive!',
  },
  {
    id: 'airport',
    title: 'CITY SANDBOX INTL AIRPORT',
    subtitle: 'Live Boarding Passengers · Jetliner Takeoff · 4-Lane Superhighways',
    bgGradient: 'linear-gradient(135deg, #18181b 0%, #3f1d2e 50%, #ea580c 100%)',
    accent: '#fb923c',
    tip: 'Walk or drive straight inside India Gate, Eiffel Tower, and the Great Pyramid Pharaoh Chamber!',
  },
  {
    id: 'rail',
    title: 'MOUNTAIN TUNNEL & STEEL TRAIN BRIDGES',
    subtitle: 'Drive Container Train (T) · Elevated City Metro (Y) · Supercar Bridges',
    bgGradient: 'linear-gradient(135deg, #022c22 0%, #0f172a 55%, #334155 100%)',
    accent: '#34d399',
    tip: 'Use the Morning lighting toggle in HUD or Settings for golden sunrise drives!',
  },
];

const LOADING_STAGES = [
  'Loading World Monuments & Enterable Interiors...',
  'Paving 4-Lane Highways & Mountain Tunnel...',
  'Preparing Airport Jetliner & Elevated City Metro...',
  'Calibrating Grand Penthouse Lift & Auto Garage...',
  'City Sandbox Loaded — Ready to Enter!',
];

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  onComplete,
  onOpenSettings,
  onToggleFullscreen,
}) => {
  const [progress, setProgress] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 2200;
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % LOADING_SCENES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const stageIdx = Math.min(
    LOADING_STAGES.length - 1,
    Math.floor((progress / 100) * (LOADING_STAGES.length - 1)),
  );
  const ready = progress >= 100;
  const scene = LOADING_SCENES[sceneIdx];

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between overflow-hidden p-5 text-slate-100 sm:p-8"
      style={{ background: scene.bgGradient }}
    >
      {/* Animated GTA V-Style Backdrop Vector Art */}
      <svg
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 transition-transform duration-[3800ms] ease-out"
        style={{ transform: `scale(${1.02 + (sceneIdx % 2) * 0.04})` }}
      >
        <defs>
          <linearGradient id="gtaSun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={scene.accent} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="880" cy="230" r="145" fill="url(#gtaSun)" />
        {/* Skyline silhouettes: Burj Khalifa, Empire State, Eiffel Tower, Pyramid */}
        <polygon points="180,620 205,210 218,80 231,210 256,620" fill="#020617" />
        <polygon points="310,620 310,270 335,270 335,210 352,210 352,150 362,150 362,210 379,210 379,270 404,270 404,620" fill="#090d16" />
        <polygon points="480,620 535,340 555,210 568,210 588,340 643,620 605,620 562,455 518,620" fill="#020617" />
        <polygon points="730,620 885,360 1040,620" fill="#090d16" />
        <rect x="0" y="610" width="1200" height="90" fill="#020617" />
        {/* Supercar headlight beam streaks */}
        <polygon points="80,645 520,620 520,665" fill={scene.accent} opacity="0.25" />
      </svg>

      {/* Top Bar: GTA V Style Game Emblem + Camera Image Switcher + Fullscreen + Settings */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="border-l-4 border-amber-400 bg-slate-950/90 px-4 py-2 shadow-xl">
            <div className="text-xl font-black tracking-widest text-white sm:text-2xl">
              CITY SANDBOX
            </div>
            <div className="text-[10px] font-bold tracking-[0.25em] text-amber-300 uppercase">
              OPEN WORLD EDITION
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Manual Camera Artwork Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() =>
                setSceneIdx((prev) => (prev - 1 + LOADING_SCENES.length) % LOADING_SCENES.length)
              }
              className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              title="Previous Scene"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-[11px] font-bold tracking-wide text-slate-200">
              SCENE {sceneIdx + 1}/{LOADING_SCENES.length}
            </span>
            <button
              type="button"
              onClick={() => setSceneIdx((prev) => (prev + 1) % LOADING_SCENES.length)}
              className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              title="Next Scene"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-slate-800"
          >
            <Maximize className="h-4 w-4" />
            Fullscreen
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <Settings className="h-4 w-4 text-amber-300" />
            Settings
          </button>
        </div>
      </div>

      {/* Center Scene Highlight Card */}
      <div className="relative z-10 my-auto flex flex-col items-start justify-center">
        <div className="max-w-xl border-l-4 border-amber-400 bg-slate-950/88 p-5 shadow-2xl sm:p-6">
          <div className="text-xs font-black tracking-widest text-amber-300 uppercase">
            FEATURED DISTRICT
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {scene.title}
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-slate-300 sm:text-sm">
            {scene.subtitle}
          </p>
          <p className="mt-4 border-t border-slate-800 pt-3 text-xs text-sky-300">
            TIP: {scene.tip}
          </p>
        </div>
      </div>

      {/* Bottom GTA V Style Loading Wheel & Enter Button */}
      <div className="relative z-10 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/92 p-4 shadow-2xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-4">
          {/* GTA V Spinning Gold Circle Loader */}
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
            <svg viewBox="0 0 40 40" className="h-11 w-11 animate-spin">
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="#1e293b"
                strokeWidth="4"
              />
              <circle
                cx="20"
                cy="20"
                r="16"
                fill="none"
                stroke="#facc15"
                strokeWidth="4"
                strokeDasharray="68 35"
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute font-mono text-[10px] font-black text-amber-300 tabular-nums">
              {progress}%
            </span>
          </div>

          <div className="flex-1">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-100">{LOADING_STAGES[stageIdx]}</span>
              <span className="hidden font-mono text-amber-300 sm:inline">CITY SANDBOX v2</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-sky-400 transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-black tracking-wider transition-transform hover:scale-[1.02] active:scale-[0.98] ${
            ready
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              : 'border border-amber-400/50 bg-slate-800 text-amber-300 hover:bg-slate-700'
          }`}
        >
          <Play className="h-4 w-4 fill-current" />
          {ready ? 'ENTER CITY SANDBOX' : 'SKIP LOADING'}
        </button>
      </div>
    </div>
  );
};
