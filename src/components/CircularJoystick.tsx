import React, { useRef, useState } from 'react';
import { DriveMode } from '../game/types';

interface CircularJoystickProps {
  driveMode: DriveMode;
  onJoystickInput: (steer: number, throttle: number) => void;
}

export const CircularJoystick: React.FC<CircularJoystickProps> = ({
  driveMode,
  onJoystickInput,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxRadius = 36;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });

    const normX = dx / maxRadius;
    const normY = dy / maxRadius;
    // Right drag (+normX) turns right (-steer); Up drag (-normY) moves forward (+throttle)
    onJoystickInput(-normX, -normY);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onJoystickInput(0, 0);
  };

  const isVehicle = driveMode !== 'foot';
  const steerDeg = (knob.x / maxRadius) * 48;

  return (
    <div className="pointer-events-auto flex flex-col items-center gap-1 select-none">
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          activePointerId.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          e.stopPropagation();
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          resetStick();
        }}
        title={isVehicle ? 'Analog Steering & Drive Wheel' : 'Analog Walk & Turn Wheel'}
        className={`relative flex h-24 w-24 touch-none items-center justify-center rounded-full border-2 shadow-2xl transition-colors sm:h-28 sm:w-28 ${
          isVehicle
            ? 'border-amber-400/80 bg-slate-950/92'
            : 'border-emerald-400/75 bg-slate-950/92'
        }`}
      >
        {isVehicle ? (
          /* Morphs into rotating 3-spoke circular Steering Wheel inside cars/trains/metro */
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none h-20 w-20 sm:h-24 sm:w-24"
            style={{ transform: `rotate(${steerDeg}deg)` }}
          >
            <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="6" opacity="0.85" />
            <circle cx="50" cy="50" r="35" fill="none" stroke="#1e293b" strokeWidth="2" />
            <rect x="46" y="10" width="8" height="10" rx="2" fill="#fde047" />
            <line x1="50" y1="50" x2="14" y2="62" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
            <line x1="50" y1="50" x2="86" y2="62" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
            <line x1="50" y1="50" x2="50" y2="88" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
            <circle cx="50" cy="50" r="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.5" />
          </svg>
        ) : (
          /* Walking analog directional ring on foot */
          <svg viewBox="0 0 100 100" className="pointer-events-none h-20 w-20 sm:h-24 sm:w-24">
            <circle cx="50" cy="50" r="41" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="6 6" opacity="0.5" />
            <polygon points="50,12 45,20 55,20" fill="#34d399" opacity="0.75" />
            <polygon points="50,88 45,80 55,80" fill="#64748b" opacity="0.7" />
            <polygon points="12,50 20,45 20,55" fill="#64748b" opacity="0.7" />
            <polygon points="88,50 80,45 80,55" fill="#64748b" opacity="0.7" />
          </svg>
        )}

        {/* Analog draggable center thumb */}
        <div
          className={`pointer-events-none absolute h-8 w-8 rounded-full border-2 shadow-md ${
            isVehicle
              ? 'border-amber-200 bg-amber-400/90'
              : 'border-emerald-200 bg-emerald-400/90'
          }`}
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
        />
      </div>

      <span className="rounded bg-slate-950/90 px-2 py-0.5 text-[9px] font-extrabold tracking-widest text-slate-300 uppercase">
        {isVehicle ? 'Steer Wheel' : 'Walk Stick'}
      </span>
    </div>
  );
};
