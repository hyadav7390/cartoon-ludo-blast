import React, { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Dices, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface DiceProps {
  value: number | null;
  isRolling: boolean;
  onRoll: () => void;
  disabled: boolean;
  label?: string;
}

const dotPatterns: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const DicePips: React.FC<{ value: number }> = ({ value }) => {
  const dots = dotPatterns[value] ?? [];
  return (
    <div className="grid grid-cols-3 gap-1 p-2 h-full w-full">
      {Array.from({ length: 9 }, (_, i) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          className={cn(
            'rounded-full transition-all duration-150',
            dots.includes(i)
              ? 'bg-slate-900/85 w-2 h-2 shadow-inner'
              : 'bg-transparent w-1 h-1',
          )}
          style={{
            boxShadow: dots.includes(i) ? 'inset 0 1px 1px rgba(0,0,0,0.25)' : undefined,
          }}
        />
      ))}
    </div>
  );
};

const faceRotation: Record<number, { rotateX: number; rotateY: number }> = {
  1: { rotateX: 0, rotateY: 0 },
  2: { rotateX: 90, rotateY: 0 },
  3: { rotateX: 0, rotateY: 90 },
  4: { rotateX: 0, rotateY: -90 },
  5: { rotateX: -90, rotateY: 0 },
  6: { rotateX: 0, rotateY: 180 },
};

export const Dice: React.FC<DiceProps> = ({ value, isRolling, onRoll, disabled, label }) => {
  const [animationValue, setAnimationValue] = useState<number>(value ?? 1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // IMPORTANT:
  // We may still be “rolling” from the UI’s POV (tx pending), while the contract value
  // is already visible due to polling. In that case we should STOP the dice animation
  // and snap to the received face.
  const shouldSpin = Boolean(isRolling && value === null);

  const displayedValue = useMemo(() => value ?? animationValue, [animationValue, value]);

  // Randomize face while spinning.
  useEffect(() => {
    if (!shouldSpin) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (intervalRef.current) return;

    intervalRef.current = setInterval(() => {
      setAnimationValue((prev) => {
        const next = Math.floor(Math.random() * 6) + 1;
        return next !== prev ? next : ((next % 6) + 1);
      });
    }, 90);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [shouldSpin]);

  // Ensure we show the latest value once available.
  useEffect(() => {
    if (value) setAnimationValue(value);
  }, [value]);

  const canInteract = !disabled && !isRolling;
  const dist = 40; // half of dice size (w-20/h-20 => 80px)

  return (
    <div className="dice-container flex flex-col items-center gap-3">
      <div className="relative">
        <motion.div
          className={cn(
            'relative w-20 h-20 select-none',
            canInteract ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
          )}
          style={{ perspective: 850 }}
          onClick={canInteract ? onRoll : undefined}
          role="button"
          aria-label={label ?? 'Roll dice'}
          whileHover={canInteract ? { scale: 1.03 } : undefined}
          whileTap={canInteract ? { scale: 0.98 } : undefined}
        >
          <motion.div
            className="absolute inset-0 transform-gpu"
            style={{ transformStyle: 'preserve-3d' }}
            animate={
              shouldSpin
                ? {
                    rotateX: [0, 720],
                    rotateY: [0, 720],
                    rotateZ: [0, 360],
                  }
                : faceRotation[displayedValue] ?? faceRotation[1]
            }
            transition={
              shouldSpin
                ? { duration: 1.1, repeat: Infinity, ease: 'linear' }
                : { duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }
            }
          >
            {([1, 2, 3, 4, 5, 6] as const).map((num) => (
              <div
                key={num}
                className={cn(
                  'absolute inset-0 rounded-2xl border border-border shadow-lg overflow-hidden',
                  'bg-white dark:bg-slate-100',
                )}
                style={{
                  transform: (() => {
                    switch (num) {
                      case 1:
                        return `rotateY(0deg) translateZ(${dist}px)`;
                      case 2:
                        return `rotateX(-90deg) translateZ(${dist}px)`;
                      case 3:
                        return `rotateY(-90deg) translateZ(${dist}px)`;
                      case 4:
                        return `rotateY(90deg) translateZ(${dist}px)`;
                      case 5:
                        return `rotateX(90deg) translateZ(${dist}px)`;
                      case 6:
                        return `rotateY(180deg) translateZ(${dist}px)`;
                      default:
                        return `rotateY(0deg) translateZ(${dist}px)`;
                    }
                  })(),
                }}
              >
                <DicePips value={num} />
                {/* highlight/shade */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(120px 120px at 25% 20%, rgba(255,255,255,0.75), transparent 55%),\n                       linear-gradient(145deg, rgba(0,0,0,0.05), transparent 40%)',
                  }}
                />
              </div>
            ))}
          </motion.div>

          {/* front-face sheen */}
          <div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              boxShadow:
                'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -10px 18px rgba(0,0,0,0.08)',
            }}
          />

          {shouldSpin && (
            <div className="absolute -inset-2 rounded-3xl bg-indigo-500/10 blur-md animate-piece-glow pointer-events-none" />
          )}
        </motion.div>
      </div>

      <button
        className={cn(
          'px-4 py-2 rounded-xl font-bold text-sm transition-all duration-200 shadow-sm border',
          disabled || isRolling
            ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-700'
            : 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700',
        )}
        onClick={onRoll}
        disabled={disabled || isRolling}
      >
        <span className="inline-flex items-center gap-2">
          {shouldSpin ? <Loader2 className="h-4 w-4 animate-spin" /> : <Dices className="h-4 w-4" />}
          {shouldSpin ? 'Rolling…' : label ?? 'Roll'}
        </span>
      </button>

      {value && !shouldSpin && (
        <div className="text-center bg-white/80 border border-slate-200 rounded-lg px-3 py-2 shadow-sm dark:bg-slate-950/25 dark:border-slate-700">
          <div className="text-lg font-black text-slate-900 dark:text-slate-100">{value}</div>
          <div className="text-xs text-slate-600 font-semibold dark:text-slate-300">
            {value === 6 ? 'Extra turn if you can move.' : 'Make your move.'}
          </div>
        </div>
      )}
    </div>
  );
};
