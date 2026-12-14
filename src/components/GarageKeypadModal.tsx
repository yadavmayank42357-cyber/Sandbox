import React, { useState } from 'react';
import { KeyRound, Lock, Unlock, X } from 'lucide-react';
import { GARAGE_PIN_CODE } from '../game/worldConfig';

interface GarageKeypadModalProps {
  onUnlockAttempt: (pin: string) => boolean;
  onClose: () => void;
}

export const GarageKeypadModal: React.FC<GarageKeypadModalProps> = ({
  onUnlockAttempt,
  onClose,
}) => {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  const pressDigit = (d: string) => {
    if (status === 'success') return;
    setStatus('idle');
    if (digits.length < 4) {
      setDigits((prev) => prev + d);
    }
  };

  const handleSubmit = () => {
    const ok = onUnlockAttempt(digits);
    if (ok) {
      setStatus('success');
      window.setTimeout(() => {
        onClose();
      }, 650);
    } else {
      setStatus('error');
      setDigits('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
      <div className="w-full max-w-xs rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-amber-300" />
            <h3 className="text-sm font-black tracking-wide text-white">SUPERCAR GARAGE PIN</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">
          Enter your personal garage access PIN to open the shutter door and drive your Lamborghini, Ferrari &amp; Hypercar.
        </p>

        <div className="mt-2 rounded-lg border border-sky-500/30 bg-sky-950/50 px-3 py-1.5 text-center text-xs font-bold text-sky-300">
          Your Home Garage Code: <span className="font-mono text-amber-300">{GARAGE_PIN_CODE}</span>
        </div>

        {/* LED PIN Display */}
        <div
          className={`mt-3 flex h-12 items-center justify-center gap-3 rounded-xl border font-mono text-2xl font-black tracking-widest ${
            status === 'success'
              ? 'border-emerald-400 bg-emerald-950/60 text-emerald-300'
              : status === 'error'
                ? 'border-rose-500 bg-rose-950/60 text-rose-300'
                : 'border-slate-700 bg-slate-950 text-amber-300'
          }`}
        >
          {status === 'success' ? (
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <Unlock className="h-4 w-4" /> DOOR OPENING
            </span>
          ) : status === 'error' ? (
            <span className="flex items-center gap-2 text-xs font-extrabold">
              <Lock className="h-4 w-4" /> WRONG PIN — TRY {GARAGE_PIN_CODE}
            </span>
          ) : (
            [0, 1, 2, 3].map((i) => (
              <span key={i} className="w-5 text-center">
                {digits[i] ?? '•'}
              </span>
            ))
          )}
        </div>

        {/* Numeric Keypad Grid */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => pressDigit(n)}
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 py-3 font-mono text-base font-extrabold text-white hover:border-amber-400/50 hover:bg-slate-700 active:scale-95"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setDigits('');
              setStatus('idle');
            }}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 py-3 text-xs font-extrabold text-rose-300 hover:bg-slate-700"
          >
            CLR
          </button>
          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 py-3 font-mono text-base font-extrabold text-white hover:border-amber-400/50 hover:bg-slate-700 active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="cursor-pointer rounded-xl bg-amber-400 py-3 text-xs font-black text-slate-950 hover:bg-amber-300 active:scale-95"
          >
            OPEN
          </button>
        </div>
      </div>
    </div>
  );
};
