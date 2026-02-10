import React from 'react';
import { GamePiece as GamePieceType } from '@/types/game';
import { cn } from '@/lib/utils';
import PieceIcon from './PieceIcon';
import { motion } from 'framer-motion';

interface GamePieceProps {
  piece: GamePieceType;
  onClick: () => void;
  isValid: boolean;
  isRecentlyMoved?: boolean;
  stackIndex: number;
  totalStack: number;
}

export const GamePiece: React.FC<GamePieceProps> = ({
  piece,
  onClick,
  isValid,
  isRecentlyMoved = false,
  stackIndex,
  totalStack,
}) => {
  const getStackOffset = () => {
    if (totalStack === 1) return { x: 0, y: 0 };

    // Offset for proper stacking
    const radius = 6;
    const angle = (stackIndex * 2 * Math.PI) / totalStack;
    return {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
    };
  };

  const stackOffset = getStackOffset();

  const canClick = isValid;

  return (
    <motion.div
      layout
      layoutId={piece.id}
      className={cn(
        'absolute select-none flex items-center justify-center',
        canClick ? 'cursor-pointer z-20' : 'cursor-not-allowed opacity-90',
      )}
      style={{
        width: 'var(--pieceSize)',
        height: 'var(--pieceSize)',
        left: `calc(50% + ${stackOffset.x}px - (var(--pieceSize) / 2))`,
        top: `calc(50% + ${stackOffset.y}px - (var(--pieceSize) / 2))`,
        zIndex: 10 + stackIndex,
        filter: canClick
          ? 'drop-shadow(0 8px 12px rgba(0,0,0,0.20))'
          : 'drop-shadow(0 4px 8px rgba(0,0,0,0.16))',
      }}
      onClick={canClick ? onClick : undefined}
      role="button"
      aria-label={`Piece ${piece.pieceIndex + 1}`}
      whileHover={canClick ? { scale: 1.05 } : undefined}
      whileTap={canClick ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 650, damping: 40, mass: 0.55 }}
    >
      <motion.div
        className={cn(
          'relative w-full h-full',
          piece.isFinished && 'ring-2 ring-amber-400 rounded-full',
        )}
        animate={
          isRecentlyMoved
            ? { y: [0, -10, 0], scale: [1, 1.06, 1] }
            : isValid
              ? { y: [0, -5, 0] }
              : { y: 0 }
        }
        transition={
          isRecentlyMoved
            ? { duration: 0.35, ease: 'easeOut' }
            : isValid
              ? { duration: 0.9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
              : { duration: 0.2 }
        }
      >
        {/* Valid-move glow */}
        {isValid && (
          <>
            <div className="absolute -inset-2 rounded-full bg-white/15 dark:bg-white/5 blur-md animate-piece-glow pointer-events-none" />
            <div className="absolute -inset-0.5 rounded-full ring-2 ring-indigo-300/80 dark:ring-indigo-400/60 animate-piece-ring pointer-events-none" />
          </>
        )}

        <PieceIcon color={piece.color} className="w-full h-full" />

        {/* Small index badge (helps distinguish stacks) */}
        <div className="absolute -bottom-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-white/90 border border-slate-200 text-[10px] font-black text-slate-700 flex items-center justify-center shadow dark:bg-slate-950/70 dark:border-slate-700 dark:text-slate-200">
          {parseInt(piece.id.split('-')[1]) + 1}
        </div>
      </motion.div>
    </motion.div>
  );
};
