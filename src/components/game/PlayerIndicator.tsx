import React from 'react';
import { Player } from '@/types/game';
import { cn } from '@/lib/utils';
import { Timer } from 'lucide-react';

interface PlayerIndicatorProps {
  player: Player;
  isCurrentTurn: boolean;
  timer?: number;
  turnDuration?: number;
  isMe?: boolean;
}

export const PlayerIndicator: React.FC<PlayerIndicatorProps> = ({
  player,
  isCurrentTurn,
  timer,
  turnDuration = 30,
  isMe = false,
}) => {
  const color = player.color;

  const colorRing =
    color === 'red'
      ? 'ring-red-400/60'
      : color === 'blue'
        ? 'ring-blue-400/60'
        : color === 'green'
          ? 'ring-green-400/60'
          : 'ring-yellow-400/60';

  const dotBg =
    color === 'red'
      ? 'bg-red-500'
      : color === 'blue'
        ? 'bg-blue-500'
        : color === 'green'
          ? 'bg-green-500'
          : 'bg-yellow-400';

  const finishedPieces = player.pieces.filter((p) => p.isFinished).length;
  const activePieces = player.pieces.filter((p) => !p.isInHome && !p.isFinished).length;

  return (
    <div
      className={cn(
        'player-indicator border rounded-xl p-3 shadow-sm bg-white/80',
        isCurrentTurn && `ring-2 ${colorRing}`,
        !player.isActive && 'opacity-60',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('h-2.5 w-2.5 rounded-full', dotBg)} />
            <h3 className="truncate text-sm font-semibold text-slate-900">{player.name}</h3>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {player.isActive ? 'Active' : 'Inactive'} · Home {finishedPieces}/4 · On board {activePieces}
          </p>
          {player.missedDeadlines > 0 && player.isActive && (
            <p className="mt-1 text-[11px] text-amber-700 font-semibold">
              Missed turns: {player.missedDeadlines}/3
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-1">
          {isMe && (
            <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-700">
              You
            </span>
          )}
          {isCurrentTurn && timer !== undefined && player.isActive && (
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
              <Timer className="h-3.5 w-3.5" />
              <span className={cn(timer <= 10 && 'text-red-600')}>{timer}s</span>
            </div>
          )}
        </div>
      </div>

      {isCurrentTurn && (
        <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-indigo-800 bg-indigo-50 border border-indigo-100 rounded-lg py-1 text-center">
          Turn
        </div>
      )}

      {isCurrentTurn && timer !== undefined && (
        <div className="mt-2 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-1000 ease-linear',
              timer <= 10
                ? 'bg-gradient-to-r from-red-500 to-red-600'
                : 'bg-gradient-to-r from-indigo-500 to-purple-600',
            )}
            style={{ width: `${Math.max(0, Math.min(100, (timer / turnDuration) * 100))}%` }}
          />
        </div>
      )}
    </div>
  );
};
