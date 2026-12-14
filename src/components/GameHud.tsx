import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowUpDown,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Crosshair,
  DollarSign,
  Flame,
  Heart,
  Lightbulb,
  Lock,
  LogOut,
  Map as MapIcon,
  Maximize,
  Moon,
  Pause,
  Plane,
  Settings,
  ShieldAlert,
  Smartphone,
  Star,
  Sun,
  Sunrise,
  Sunset,
  TrainFront,
  TramFront,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CameraMode,
  CAR_PAINTS,
  CHARACTER_STYLES,
  HudSnapshot,
  TimeOfDay,
  WeaponType,
} from '../game/types';
import { CircularJoystick } from './CircularJoystick';
import { Minimap } from './Minimap';

interface GameHudProps {
  hud: HudSnapshot;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  selectedPaintHex: number;
  muted: boolean;
  showDockDefault: boolean;
  onTimeOfDay: (tod: TimeOfDay) => void;
  onCameraMode: (mode: CameraMode) => void;
  onSelectPaint: (hex: number) => void;
  onCycleCharacter: () => void;
  onToggleLights: () => void;
  onToggleMute: () => void;
  onInteract: () => void;
  onJump: () => void;
  onJetPitch: (dir: number) => void;
  onSelectElevatorFloor: (floor: number) => void;
  onToggleTrainMode: () => void;
  onToggleMetroMode: () => void;
  onToggleOceanMetroMode: () => void;
  onSelectWeapon: (w: WeaponType) => void;
  onFireWeapon: () => void;
  onHonk: () => void;
  onPause: () => void;
  onOpenSettings: () => void;
  onOpenFullMap: () => void;
  onOpenPhone: () => void;
  onToggleFullscreen: () => void;
  onJoystickInput: (steer: number, throttle: number) => void;
  onTouchInput: (partial: {
    throttle?: number;
    brake?: number;
    steer?: number;
    nitro?: boolean;
    drift?: boolean;
  }) => void;
}

function formatMoney(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `$${amount.toLocaleString('en-US')}`;
}

const WEAPON_BUTTONS: Array<{ id: WeaponType; label: string; activeClass: string }> = [
  { id: 'pistol', label: 'Pistol', activeClass: 'bg-slate-200 text-slate-950' },
  { id: 'rifle', label: 'Rifle', activeClass: 'bg-emerald-400 text-slate-950' },
  { id: 'shotgun', label: 'Shotgun', activeClass: 'bg-amber-400 text-slate-950' },
  { id: 'rpg', label: 'RPG', activeClass: 'bg-orange-400 text-slate-950' },
  { id: 'blaster', label: 'Pulse', activeClass: 'bg-sky-400 text-slate-950' },
];

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  timeOfDay,
  cameraMode,
  selectedPaintHex,
  muted,
  showDockDefault,
  onTimeOfDay,
  onCameraMode,
  onSelectPaint,
  onCycleCharacter,
  onToggleLights,
  onToggleMute,
  onInteract,
  onJump,
  onJetPitch,
  onSelectElevatorFloor,
  onToggleTrainMode,
  onToggleMetroMode,
  onToggleOceanMetroMode,
  onSelectWeapon,
  onFireWeapon,
  onHonk,
  onPause,
  onOpenSettings,
  onOpenFullMap,
  onOpenPhone,
  onToggleFullscreen,
  onJoystickInput,
  onTouchInput,
}) => {
  const [dockOpen, setDockOpen] = useState(showDockDefault);
  useEffect(() => {
    setDockOpen(showDockDefault);
  }, [showDockDefault]);

  const floorLabels =
    hud.activeLiftFloorNames && hud.activeLiftFloorNames.length > 0
      ? hud.activeLiftFloorNames
      : ['Lobby', 'Mid Deck', 'Rooftop'];

  const healthPct = Math.max(0, Math.min(100, (hud.health / Math.max(1, hud.maxHealth)) * 100));
  const healthBarColor =
    healthPct > 60 ? 'bg-emerald-400' : healthPct > 30 ? 'bg-amber-400' : 'bg-rose-500';

  const weaponLabel =
    hud.weaponType === 'rpg'
      ? `RPG:${hud.rpgAmmo}`
      : hud.weaponType === 'rifle'
        ? 'RIFLE'
        : hud.weaponType === 'shotgun'
          ? 'SHOTGUN'
          : hud.weaponType === 'pistol'
            ? 'PISTOL'
            : 'PULSE';

  const heroMeta = CHARACTER_STYLES.find((c) => c.id === hud.characterStyle) || CHARACTER_STYLES[0];
  const overSpeedLimit = hud.driveMode === 'car' && hud.speedKmh > hud.speedLimitKmh + 10;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      {/* Top Row: Compact Telemetry, Health, Cash & Wanted Stars (Left) + Minimap & Actions (Right) */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          {/* Speedometer, Health, Cash & Wanted Telemetry */}
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-700/85 bg-slate-950/90 px-2.5 py-1 text-slate-100 shadow">
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-lg font-black tracking-tight text-amber-300 tabular-nums sm:text-xl">
                {hud.speedKmh}
              </span>
              <span className="text-[9px] font-bold text-slate-400">KM/H</span>
              <span
                className={`ml-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  hud.driveMode === 'train' || hud.driveMode === 'oceanTrain'
                    ? 'bg-rose-500/20 text-rose-300'
                    : hud.driveMode === 'metro' || hud.driveMode === 'oceanMetro'
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : hud.driveMode === 'tank'
                        ? 'bg-lime-500/20 text-lime-300'
                        : hud.driveMode === 'jet'
                          ? 'bg-sky-500/20 text-sky-200'
                          : hud.driveMode === 'foot'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-sky-300'
                }`}
              >
                {hud.driveMode === 'foot' ? hud.gear : `${hud.activeVehicleName.split(' ')[0]} ${hud.gear}`}
              </span>
              {hud.driveMode === 'jet' && (
                <span className="ml-0.5 rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300 tabular-nums">
                  ALT {hud.altitudeM}m
                </span>
              )}
            </div>

            <div className="h-4 w-px bg-slate-800" />

            {/* Health Bar */}
            <div className="flex items-center gap-1.5" title={`Health ${hud.health}/${hud.maxHealth}`}>
              <Heart className="h-3 w-3 text-rose-400" />
              <div className="h-2 w-14 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-[width] duration-100 ${healthBarColor}`}
                  style={{ width: `${healthPct}%` }}
                />
              </div>
              <span className="font-mono text-[10px] font-bold text-slate-200 tabular-nums">
                {hud.health}
              </span>
            </div>

            <div className="h-4 w-px bg-slate-800" />

            {/* Cash */}
            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-extrabold text-emerald-300 tabular-nums">
              <DollarSign className="h-3 w-3 text-emerald-400" />
              {formatMoney(hud.money).replace('$', '')}
            </span>

            <div className="h-4 w-px bg-slate-800" />

            <span className="font-mono text-[10px] font-bold text-orange-300 tabular-nums">
              {weaponLabel}
            </span>

            <div className="h-1.5 w-9 overflow-hidden rounded-full bg-slate-800" title={`Nitro ${hud.nitro}%`}>
              <div
                className="h-full bg-sky-400 transition-[width] duration-75"
                style={{ width: `${hud.nitro}%` }}
              />
            </div>

            <span className="font-mono text-[10px] font-semibold text-slate-300 tabular-nums">
              {hud.effectivePhaseLabel} {hud.cycleClockText}
            </span>
          </div>

          {/* Checkpoint, Police Wanted Stars, Military Base Warning & Bank Loot */}
          <div className="flex flex-wrap items-center gap-1.5">
            {hud.wantedStars > 0 && (
              <div className="flex items-center gap-0.5 rounded-md border border-rose-500/70 bg-rose-950/90 px-2 py-0.5 shadow">
                <span className="mr-1 text-[10px] font-black tracking-wide text-rose-200">WANTED</span>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3 w-3 ${
                      s <= hud.wantedStars
                        ? 'fill-amber-300 text-amber-300'
                        : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
            )}

            {hud.inMilitaryBase && (
              <div className="flex items-center gap-1 rounded-md border border-red-500/80 bg-red-950/95 px-2 py-0.5 text-[10px] font-black text-red-200">
                <ShieldAlert className="h-3 w-3 text-red-400" />
                <span>MILITARY RESTRICTED ZONE</span>
              </div>
            )}

            {hud.bankVaultOpen && hud.bankLootRemaining > 0 && (
              <div className="flex items-center gap-1 rounded-md border border-emerald-400/70 bg-emerald-950/90 px-2 py-0.5 text-[10px] font-bold text-emerald-200 tabular-nums">
                <span>VAULT OPEN: {formatMoney(hud.bankLootRemaining)} LEFT</span>
              </div>
            )}

            {hud.driveMode === 'car' && (
              <div
                className={`flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                  overSpeedLimit
                    ? 'border-rose-500/80 bg-rose-950/90 text-rose-200'
                    : 'border-slate-700/80 bg-slate-950/90 text-slate-200'
                }`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-red-500 bg-white font-mono text-[9px] font-black text-slate-950 tabular-nums">
                  {hud.speedLimitKmh}
                </span>
                <span className="tracking-wide text-slate-200">{hud.roadZoneLabel}</span>
                {hud.trafficSignalAhead && (
                  <span
                    className={`ml-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-black ${
                      hud.trafficSignalAhead === 'red'
                        ? 'bg-rose-500/25 text-rose-300'
                        : hud.trafficSignalAhead === 'yellow'
                          ? 'bg-amber-500/25 text-amber-300'
                          : 'bg-emerald-500/25 text-emerald-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-1.5 w-1.5 rounded-full ${
                        hud.trafficSignalAhead === 'red'
                          ? 'bg-rose-400'
                          : hud.trafficSignalAhead === 'yellow'
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                      }`}
                    />
                    {hud.trafficSignalAhead === 'red'
                      ? 'RED STOP'
                      : hud.trafficSignalAhead === 'yellow'
                        ? 'CAUTION'
                        : 'GREEN'}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 rounded-md border border-slate-700/75 bg-slate-950/88 px-2 py-0.5 text-[10px] text-slate-200">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-400" />
              <span className="font-semibold text-sky-300">{hud.activeBeaconName}</span>
              <span className="font-mono text-slate-400 tabular-nums">{hud.activeBeaconDist}m</span>
            </div>

            <div className="hidden items-center gap-1 rounded-md border border-slate-700/75 bg-slate-950/88 px-2 py-0.5 text-[10px] text-slate-300 sm:flex">
              <Plane className="h-3 w-3 text-amber-300" />
              <span>{hud.flightStatus}</span>
            </div>
          </div>
        </div>

        {/* Top-Right: Phone, Map, Fullscreen, Settings, Pause + Compact Minimap */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex flex-wrap items-center justify-end gap-1">
            <button
              type="button"
              onClick={onOpenPhone}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-500/50 bg-slate-950/92 px-2 py-1 text-[11px] font-bold text-sky-300 shadow hover:bg-slate-800"
              title="Open Smartphone, Gun Shop & Cheats (P)"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Phone</span>
            </button>
            <button
              type="button"
              onClick={onOpenFullMap}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/92 px-2 py-1 text-[11px] font-bold text-amber-300 shadow hover:bg-slate-800"
              title="Open World Map (M)"
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Map</span>
            </button>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/92 p-1.5 text-slate-200 shadow hover:bg-slate-800"
              title="Toggle Fullscreen (F11)"
            >
              <Maximize className="h-3.5 w-3.5 text-emerald-300" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/92 p-1.5 text-slate-200 shadow hover:bg-slate-800"
              title="Settings"
            >
              <Settings className="h-3.5 w-3.5 text-sky-300" />
            </button>
            <button
              type="button"
              onClick={onPause}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/92 px-2 py-1 text-[11px] font-bold text-slate-200 shadow hover:bg-slate-800"
              title="Pause (Esc)"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>
          <Minimap hud={hud} onOpenFullMap={onOpenFullMap} />
        </div>
      </div>

      {/* Center Aim Reticle, Context Action Prompt & Elevator Floor Selector */}
      <div className="pointer-events-none flex flex-col items-center gap-2">
        <div className="h-2.5 w-2.5 rounded-full border border-amber-300/60" />

        {hud.toastMessage && (
          <div className="rounded-xl border border-amber-400/50 bg-slate-950/95 px-3.5 py-1.5 text-xs font-bold tracking-wide text-amber-300 shadow-xl">
            {hud.toastMessage}
          </div>
        )}

        {(hud.nearbyInteraction || hud.elevatorFloor > 0) && (
          <div className="pointer-events-auto flex flex-col items-center gap-1.5">
            {hud.nearbyInteraction && (
              <button
                type="button"
                onClick={onInteract}
                className="cursor-pointer rounded-xl border border-amber-400 bg-slate-950/95 px-4 py-1.5 text-xs font-black tracking-wide text-amber-300 shadow-2xl transition-transform hover:scale-[1.03] hover:bg-slate-900"
              >
                {hud.nearbyInteraction.label}
              </button>
            )}

            {(hud.nearbyInteraction?.kind === 'elevator' || hud.elevatorFloor > 0) && (
              <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950/95 p-1 shadow-xl">
                <ArrowUpDown className="mx-1 h-3.5 w-3.5 text-sky-300" />
                <span className="px-1 text-[10px] font-bold text-slate-400">{hud.activeLiftName}</span>
                {floorLabels.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => onSelectElevatorFloor(idx)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold ${
                      hud.elevatorFloor === idx
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Area: Circular Analog Wheel (Left) + Collapsible Dock (Center) + Quick Action (Right) */}
      <div className="flex items-end justify-between gap-2">
        {/* Bottom-Left Circular Analog Walk / Steering Wheel */}
        <CircularJoystick driveMode={hud.driveMode} onJoystickInput={onJoystickInput} />

        {/* Bottom-Center Collapsible Control Dock */}
        <div className="pointer-events-auto flex flex-col items-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="mb-1 inline-flex cursor-pointer items-center gap-1 rounded-t-lg border border-b-0 border-slate-700 bg-slate-950/92 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300 hover:text-white"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3 w-3" /> Hide Bar
              </>
            ) : (
              <>
                <ChevronUp className="h-3 w-3" /> Controls
              </>
            )}
          </button>

          {dockOpen && (
            <div className="flex max-w-[68vw] flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-slate-700/90 bg-slate-950/94 px-2.5 py-2 shadow-2xl">
              {hud.driveMode !== 'foot' && (
                <button
                  type="button"
                  onClick={onInteract}
                  title="Exit Vehicle onto Foot (E)"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-amber-400/70 bg-amber-400/15 px-2.5 py-1 text-[11px] font-extrabold text-amber-300 hover:bg-amber-400/25"
                >
                  <LogOut className="h-3 w-3" />
                  Exit (E)
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTrainMode}
                title="Drive Container Train (T)"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                  hud.driveMode === 'train'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-rose-400/50'
                }`}
              >
                <TrainFront className="h-3 w-3 text-rose-400" />
                Train
              </button>

              <button
                type="button"
                onClick={onToggleMetroMode}
                title="Drive City Metro (Y)"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                  hud.driveMode === 'metro'
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                <TramFront className="h-3 w-3 text-cyan-400" />
                Metro
              </button>

              <button
                type="button"
                onClick={onToggleOceanMetroMode}
                title="Ride Japan Hanging Ocean Metro (City ↔ NYC) [U]"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                  hud.driveMode === 'oceanMetro'
                    ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400/50'
                }`}
              >
                <TramFront className="h-3 w-3 text-sky-300" />
                Ocean Metro
              </button>

              <button
                type="button"
                onClick={onCycleCharacter}
                title="Switch Hero Character Outfit"
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-400/50 bg-indigo-500/15 px-2 py-1 text-[11px] font-extrabold text-indigo-200 hover:bg-indigo-500/25"
              >
                <User className="h-3 w-3 text-indigo-300" />
                {heroMeta.name.split(' ')[0]}
              </button>

              {/* 5-Weapon Selector & Fire */}
              <div className="flex items-center gap-0.5 rounded-lg bg-slate-900 p-0.5">
                {WEAPON_BUTTONS.map((wb) => {
                  const owned = hud.ownedWeapons.includes(wb.id);
                  const active = hud.weaponType === wb.id;
                  return (
                    <button
                      key={wb.id}
                      type="button"
                      onClick={() => onSelectWeapon(wb.id)}
                      title={owned ? wb.label : `${wb.label} (Buy in Phone Gun Shop)`}
                      className={`inline-flex cursor-pointer items-center gap-0.5 rounded-md px-1.5 py-1 text-[10px] font-semibold ${
                        active
                          ? wb.activeClass
                          : owned
                            ? 'text-slate-300 hover:bg-slate-800'
                            : 'text-slate-500 hover:bg-slate-800/60'
                      }`}
                    >
                      {wb.id === 'rpg' ? (
                        <Flame className="h-2.5 w-2.5" />
                      ) : wb.id === 'blaster' ? (
                        <Crosshair className="h-2.5 w-2.5" />
                      ) : null}
                      {!owned && <Lock className="h-2.5 w-2.5" />}
                      {wb.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onFireWeapon}
                  className="ml-0.5 cursor-pointer rounded-md bg-red-600 px-2 py-1 text-[10px] font-extrabold text-white hover:bg-red-500"
                >
                  FIRE
                </button>
              </div>

              {/* 10m Auto / Morning / Day / Dusk / Night */}
              <div className="flex items-center gap-0.5 rounded-lg bg-slate-900 p-0.5">
                {(
                  [
                    { id: 'auto', label: '10m', Icon: Clock },
                    { id: 'morning', label: 'Morn', Icon: Sunrise },
                    { id: 'day', label: 'Day', Icon: Sun },
                    { id: 'dusk', label: 'Dusk', Icon: Sunset },
                    { id: 'night', label: 'Night', Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onTimeOfDay(id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold ${
                      timeOfDay === id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>

              {/* 5 Camera Modes */}
              <div className="flex items-center gap-0.5 rounded-lg bg-slate-900 p-0.5">
                <Camera className="mx-1 h-3 w-3 text-slate-400" />
                {(['chase', 'close', 'hood', 'cinematic', 'aerial'] as CameraMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onCameraMode(mode)}
                    className={`cursor-pointer rounded-md px-1.5 py-1 text-[10px] font-semibold capitalize ${
                      cameraMode === mode
                        ? 'bg-sky-400 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {hud.driveMode === 'car' && (
                <div className="flex items-center gap-1">
                  {CAR_PAINTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      title={p.name}
                      onClick={() => onSelectPaint(p.hex)}
                      className={`h-4 w-4 cursor-pointer rounded-full border-2 ${
                        selectedPaintHex === p.hex ? 'border-white' : 'border-slate-700'
                      }`}
                      style={{ backgroundColor: p.css }}
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleLights}
                  title="Headlights (L)"
                  className={`cursor-pointer rounded-lg px-1.5 py-1 text-[11px] font-bold ${
                    hud.headlightsOn
                      ? 'border border-amber-400/50 bg-amber-400/20 text-amber-300'
                      : 'border border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onHonk}
                  title="Horn (H)"
                  className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-200 hover:bg-slate-800"
                >
                  Horn
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  title={muted ? 'Unmute' : 'Mute'}
                  className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 p-1 text-slate-200 hover:bg-slate-800"
                >
                  {muted ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom-Right Quick Touch Action Buttons */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          {hud.driveMode === 'jet' && (
            <div className="flex gap-1.5">
              <button
                type="button"
                onPointerDown={() => onJetPitch(1)}
                onPointerUp={() => onJetPitch(0)}
                onPointerLeave={() => onJetPitch(0)}
                className="h-10 cursor-pointer rounded-xl border border-sky-400/80 bg-slate-950/92 px-3 text-[10px] font-black text-sky-300 shadow-lg active:scale-95"
                title="Climb / Pitch Up (Q)"
              >
                CLIMB (Q)
              </button>
              <button
                type="button"
                onPointerDown={() => onJetPitch(-1)}
                onPointerUp={() => onJetPitch(0)}
                onPointerLeave={() => onJetPitch(0)}
                className="h-10 cursor-pointer rounded-xl border border-indigo-400/80 bg-slate-950/92 px-3 text-[10px] font-black text-indigo-300 shadow-lg active:scale-95"
                title="Dive / Pitch Down (Z)"
              >
                DIVE (Z)
              </button>
            </div>
          )}

          <div className="flex gap-1.5">
            {hud.driveMode === 'foot' && (
              <button
                type="button"
                onClick={onJump}
                title="Jump (Space)"
                className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl border border-emerald-400/80 bg-slate-950/92 px-3 text-[11px] font-black text-emerald-300 shadow-lg active:scale-95"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                JUMP
              </button>
            )}
            <button
              type="button"
              onClick={onInteract}
              className="h-11 cursor-pointer rounded-xl border border-amber-400/80 bg-slate-950/92 px-3 text-[11px] font-black text-amber-300 shadow-lg active:scale-95"
            >
              ACT (E)
            </button>
            <button
              type="button"
              onClick={onFireWeapon}
              className="h-11 cursor-pointer rounded-xl border border-orange-500/80 bg-slate-950/92 px-3 text-[11px] font-black text-orange-300 shadow-lg active:scale-95"
            >
              FIRE
            </button>
          </div>
          <div className="flex gap-1.5 sm:hidden">
            <button
              type="button"
              onPointerDown={() => onTouchInput({ nitro: true })}
              onPointerUp={() => onTouchInput({ nitro: false })}
              onPointerLeave={() => onTouchInput({ nitro: false })}
              className="h-10 rounded-xl border border-sky-500/80 bg-slate-950/92 px-3 text-[10px] font-black text-sky-300"
            >
              BOOST
            </button>
            <button
              type="button"
              onPointerDown={() => onTouchInput({ brake: 1 })}
              onPointerUp={() => onTouchInput({ brake: 0 })}
              onPointerLeave={() => onTouchInput({ brake: 0 })}
              className="h-10 rounded-xl border border-rose-500/80 bg-slate-950/92 px-3 text-[10px] font-black text-rose-300"
            >
              BRAKE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

