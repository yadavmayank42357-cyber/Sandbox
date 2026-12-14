import React, { useState } from 'react';
import {
  ArrowUpDown,
  Car,
  Crosshair,
  DollarSign,
  Flame,
  Heart,
  KeyRound,
  Moon,
  Phone,
  Plane,
  Shield,
  ShieldOff,
  Smartphone,
  Sun,
  Sunrise,
  Sunset,
  User,
  X,
} from 'lucide-react';
import { CHARACTER_STYLES, CharacterStyle, HudSnapshot, TimeOfDay, WeaponType } from '../game/types';

interface MobilePhoneModalProps {
  hud: HudSnapshot;
  timeOfDay: TimeOfDay;
  onApplyCheat: (code: string) => { ok: boolean; msg: string };
  onBuyWeapon: (w: WeaponType) => { ok: boolean; msg: string };
  onBuyMedkit: () => { ok: boolean; msg: string };
  onBribePolice: () => { ok: boolean; msg: string };
  onSelectCharacterStyle: (style: CharacterStyle) => void;
  onSelectElevatorFloor: (floor: number) => void;
  onToggleGarageDoor: () => void;
  onTimeOfDay: (tod: TimeOfDay) => void;
  onClose: () => void;
}

const CHEAT_BUTTONS = [
  { code: '1111', label: 'Lamborghini', color: 'border-amber-400/50 bg-amber-400/15 text-amber-200', kind: 'car' },
  { code: '2222', label: 'Ferrari SF90', color: 'border-rose-400/50 bg-rose-400/15 text-rose-200', kind: 'car' },
  { code: '3333', label: 'Hypercar GT', color: 'border-sky-400/50 bg-sky-400/15 text-sky-200', kind: 'car' },
  { code: '4444', label: 'Mantis Coupe', color: 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200', kind: 'car' },
  { code: '5555', label: 'Army Tank', color: 'border-lime-400/50 bg-lime-400/15 text-lime-200', kind: 'tank' },
  { code: '6666', label: 'Fighter Jet', color: 'border-indigo-400/50 bg-indigo-400/15 text-indigo-200', kind: 'jet' },
  { code: '7777', label: '+$1B Cash', color: 'border-green-400/50 bg-green-400/15 text-green-200', kind: 'cash' },
  { code: '0000', label: 'Clear Stars', color: 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200', kind: 'clear' },
];

function formatMoney(amount: number): string {
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(2)}M`;
  return `$${amount.toLocaleString('en-US')}`;
}

export const MobilePhoneModal: React.FC<MobilePhoneModalProps> = ({
  hud,
  timeOfDay,
  onApplyCheat,
  onBuyWeapon,
  onBuyMedkit,
  onBribePolice,
  onSelectCharacterStyle,
  onSelectElevatorFloor,
  onToggleGarageDoor,
  onTimeOfDay,
  onClose,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const triggerCode = (code: string) => {
    const res = onApplyCheat(code);
    setFeedback(res);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 sm:items-end sm:justify-end sm:p-6">
      <div className="w-full max-w-[328px] overflow-hidden rounded-[2rem] border-4 border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Phone Top Speaker Notch & Status Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-5 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
            <Smartphone className="h-3.5 w-3.5 text-sky-400" />
            <span>{hud.cycleClockText}</span>
            <span className="ml-1 font-mono text-emerald-300 tabular-nums">{formatMoney(hud.money)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 hover:text-white"
            title="Close Phone (P)"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[78vh] space-y-3 overflow-y-auto p-3.5">
          {/* Gun Shop, Medkit & Police Dispatch App */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold tracking-wider text-rose-300 uppercase">
              <span className="flex items-center gap-1.5">
                <Crosshair className="h-3.5 w-3.5" />
                Weapons &amp; Health Store
              </span>
              <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                HP {hud.health}/{hud.maxHealth}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setFeedback(onBuyWeapon('rifle'))}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1.5 text-left hover:bg-emerald-500/20"
              >
                <span className="text-[11px] font-extrabold text-emerald-200">M4 Assault Rifle</span>
                <span className="font-mono text-[10px] text-emerald-300">
                  {hud.ownedWeapons.includes('rifle') ? 'OWNED (EQUIP)' : '$2,500'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFeedback(onBuyWeapon('shotgun'))}
                className="flex cursor-pointer flex-col items-start rounded-xl border border-amber-500/40 bg-amber-500/12 px-2.5 py-1.5 text-left hover:bg-amber-500/20"
              >
                <span className="text-[11px] font-extrabold text-amber-200">Combat Shotgun</span>
                <span className="font-mono text-[10px] text-amber-300">
                  {hud.ownedWeapons.includes('shotgun') ? 'OWNED (EQUIP)' : '$4,000'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setFeedback(onBuyMedkit())}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/12 px-2.5 py-1.5 text-left hover:bg-rose-500/20"
              >
                <span className="flex items-center gap-1 text-[11px] font-extrabold text-rose-200">
                  <Heart className="h-3 w-3 text-rose-400" />
                  Medkit
                </span>
                <span className="font-mono text-[10px] text-rose-300">$500</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedback(onBribePolice())}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-sky-500/40 bg-sky-500/12 px-2.5 py-1.5 text-left hover:bg-sky-500/20"
              >
                <span className="flex items-center gap-1 text-[11px] font-extrabold text-sky-200">
                  <ShieldOff className="h-3 w-3 text-sky-400" />
                  Bribe Cops
                </span>
                <span className="font-mono text-[10px] text-sky-300">$5,000</span>
              </button>
            </div>
          </div>

          {/* Hero Character Wardrobe Switcher */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold tracking-wider text-indigo-300 uppercase">
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                Hero Character Wardrobe
              </span>
              <span className="text-[10px] text-slate-400">Live Swap</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CHARACTER_STYLES.map((st) => {
                const active = hud.characterStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onSelectCharacterStyle(st.id);
                      setFeedback({ ok: true, msg: `Equipped ${st.name}!` });
                    }}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left ${
                      active
                        ? 'border-indigo-400 bg-indigo-500/25 text-white'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="inline-block h-3 w-3 shrink-0 rounded-full border border-white/40"
                      style={{ backgroundColor: st.jacketCss }}
                    />
                    <span className="truncate text-[11px] font-extrabold">{st.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cheat Code Dialer */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-amber-300 uppercase">
              <Phone className="h-3.5 w-3.5" />
              Cheat Code Vehicle &amp; Armory Spawner
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (codeInput.trim()) triggerCode(codeInput);
              }}
              className="flex gap-1.5"
            >
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Dial 5555 Tank, 6666 Jet..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 hover:bg-amber-300"
              >
                CALL
              </button>
            </form>

            {feedback && (
              <div
                className={`mt-2 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  feedback.ok
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {feedback.msg}
              </div>
            )}

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              {CHEAT_BUTTONS.map((btn) => (
                <button
                  key={btn.code}
                  type="button"
                  onClick={() => {
                    setCodeInput(btn.code);
                    triggerCode(btn.code);
                  }}
                  className={`flex cursor-pointer flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-transform hover:scale-[1.02] ${btn.color}`}
                >
                  <span className="flex items-center gap-1 text-[11px] font-extrabold">
                    {btn.kind === 'tank' ? (
                      <Shield className="h-3 w-3" />
                    ) : btn.kind === 'jet' ? (
                      <Plane className="h-3 w-3" />
                    ) : btn.kind === 'cash' ? (
                      <DollarSign className="h-3 w-3" />
                    ) : btn.kind === 'clear' ? (
                      <ShieldOff className="h-3 w-3" />
                    ) : (
                      <Car className="h-3 w-3" />
                    )}
                    {btn.label}
                  </span>
                  <span className="font-mono text-[10px] opacity-80">Code: {btn.code}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => triggerCode('9999')}
              className="mt-1.5 flex w-full cursor-pointer items-center justify-between rounded-xl border border-orange-400/40 bg-orange-400/15 px-3 py-1.5 text-[11px] font-extrabold text-orange-200 hover:bg-orange-400/25"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5" />
                Max RPG, Weapons &amp; Nitro
              </span>
              <span className="font-mono">9999</span>
            </button>
          </div>

          {/* Building Glass Lift & Auto Garage App */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-extrabold tracking-wider text-sky-300 uppercase">
              <span className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5" />
                {hud.activeLiftName || 'Penthouse'} Lift
              </span>
              <span className="text-[10px] text-slate-400">Glass Shaft</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(hud.activeLiftFloorNames?.length ? hud.activeLiftFloorNames : ['Lobby', 'Lounge', 'Roof']).map(
                (lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => onSelectElevatorFloor(idx)}
                    className={`cursor-pointer truncate rounded-lg px-1 py-1.5 text-[11px] font-extrabold ${
                      hud.elevatorFloor === idx
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {lbl}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={onToggleGarageDoor}
              className="mt-2.5 flex w-full cursor-pointer items-center justify-between rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-200 hover:bg-emerald-500/25"
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5" />
                {hud.garageUnlocked
                  ? hud.garageDoorOpen
                    ? 'Garage Shutter Open'
                    : 'Garage Auto-Gate Ready'
                  : 'Unlock Garage (PIN 4270)'}
              </span>
              <span className="font-mono text-[10px] text-emerald-300">REMOTE</span>
            </button>
          </div>

          {/* Quick World Time App */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
              Atmosphere &amp; Morning Mode
            </div>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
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
                  className={`flex cursor-pointer flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-bold ${
                    timeOfDay === id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

