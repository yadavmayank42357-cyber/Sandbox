import React from 'react';
import { Clock, Monitor, Sliders, Volume2, X } from 'lucide-react';
import { GameSettings, TimeOfDay } from '../game/types';

interface SettingsModalProps {
  settings: GameSettings;
  timeOfDay: TimeOfDay;
  onChangeSettings: (next: GameSettings) => void;
  onChangeTimeOfDay: (tod: TimeOfDay) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  timeOfDay,
  onChangeSettings,
  onChangeTimeOfDay,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-amber-300" />
            <h2 className="text-xl font-black tracking-wide text-white">GAME SETTINGS</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          {/* Graphics Quality */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-200">
              <Monitor className="h-4 w-4 text-sky-400" />
              <div>
                <div className="font-bold">Graphics Quality</div>
                <div className="text-xs text-slate-400">Dynamic shadows &amp; render scale</div>
              </div>
            </div>
            <div className="flex rounded-lg bg-slate-950 p-1">
              {(['high', 'medium'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onChangeSettings({ ...settings, graphicsQuality: q })}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-bold capitalize ${
                    settings.graphicsQuality === q
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Day / Night Cycle Mode */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-200">
              <Clock className="h-4 w-4 text-amber-400" />
              <div>
                <div className="font-bold">Day &amp; Night Cycle</div>
                <div className="text-xs text-slate-400">Auto cycles every {settings.autoNightMinutes} minutes</div>
              </div>
            </div>
            <div className="flex flex-wrap rounded-lg bg-slate-950 p-1">
              {(['auto', 'morning', 'day', 'dusk', 'night'] as TimeOfDay[]).map((tod) => (
                <button
                  key={tod}
                  type="button"
                  onClick={() => onChangeTimeOfDay(tod)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-bold capitalize ${
                    timeOfDay === tod
                      ? 'bg-sky-400 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {tod === 'auto' ? '10m Auto' : tod}
                </button>
              ))}
            </div>
          </div>

          {/* Master Volume */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-slate-200">
                <Volume2 className="h-4 w-4 text-emerald-400" />
                Master Sound Volume
              </span>
              <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) =>
                onChangeSettings({ ...settings, masterVolume: parseFloat(e.target.value) })
              }
              className="w-full cursor-pointer accent-amber-400"
            />
          </div>

          {/* Steering / Camera Sensitivity */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-bold text-slate-200">Turn &amp; Look Sensitivity</span>
              <span className="font-mono text-xs font-bold text-sky-300 tabular-nums">
                {settings.cameraSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.5}
              step={0.1}
              value={settings.cameraSensitivity}
              onChange={(e) =>
                onChangeSettings({ ...settings, cameraSensitivity: parseFloat(e.target.value) })
              }
              className="w-full cursor-pointer accent-sky-400"
            />
          </div>

          {/* HUD Controls Visibility */}
          <div className="flex items-center justify-between border-t border-slate-800 pt-4">
            <div>
              <div className="font-bold text-slate-200">Show Bottom Control Bar</div>
              <div className="text-xs text-slate-400">Quick toggles for vehicles, weapons &amp; time</div>
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeSettings({ ...settings, showControlsHint: !settings.showControlsHint })
              }
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-extrabold ${
                settings.showControlsHint
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              {settings.showControlsHint ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full cursor-pointer rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold tracking-wide text-slate-950 hover:bg-amber-300"
        >
          SAVE &amp; CLOSE
        </button>
      </div>
    </div>
  );
};
