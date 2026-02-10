import React from 'react';
import { cn } from '@/lib/utils';
import type { PlayerColor } from '@/types/game';

const colorClass = (color: PlayerColor) => {
  switch (color) {
    case 'red':
      return 'text-red-600';
    case 'blue':
      return 'text-blue-600';
    case 'green':
      return 'text-green-600';
    case 'yellow':
      return 'text-yellow-500';
    default:
      return 'text-slate-500';
  }
};

const strokeClass = (color: PlayerColor) => {
  switch (color) {
    case 'red':
      return 'text-red-800';
    case 'blue':
      return 'text-blue-800';
    case 'green':
      return 'text-green-800';
    case 'yellow':
      return 'text-yellow-700';
    default:
      return 'text-slate-700';
  }
};

type PieceIconProps = {
  color: PlayerColor;
  className?: string;
};

// A simple Ludo-style pawn (SVG). Uses currentColor for fills.
const PieceIcon: React.FC<PieceIconProps> = ({ color, className }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('w-full h-full drop-shadow-sm', className)}
      aria-hidden="true"
    >
      {/* Base */}
      <g className={colorClass(color)}>
        <path
          fill="currentColor"
          d="M32 5c7.2 0 13 5.8 13 13 0 4.6-2.4 8.6-6 10.9 6.8 2.4 11.7 8.9 11.7 16.6 0 9.9-8.4 14.5-18.7 14.5S13.3 56 13.3 46.5c0-7.7 4.9-14.2 11.7-16.6-3.6-2.3-6-6.3-6-10.9 0-7.2 5.8-13 13-13Z"
        />
        <path
          fill="currentColor"
          d="M14.5 59.5c0-7.6 7.8-11 17.5-11s17.5 3.4 17.5 11v2H14.5v-2Z"
        />
      </g>

      {/* Outline */}
      <g className={strokeClass(color)} opacity={0.55}>
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          d="M32 5c7.2 0 13 5.8 13 13 0 4.6-2.4 8.6-6 10.9 6.8 2.4 11.7 8.9 11.7 16.6 0 9.9-8.4 14.5-18.7 14.5S13.3 56 13.3 46.5c0-7.7 4.9-14.2 11.7-16.6-3.6-2.3-6-6.3-6-10.9 0-7.2 5.8-13 13-13Z"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          d="M14.5 59.5c0-7.6 7.8-11 17.5-11s17.5 3.4 17.5 11v2H14.5v-2Z"
        />
      </g>

      {/* Highlight */}
      <path
        fill="rgba(255,255,255,0.35)"
        d="M24 16c1.4-4.4 5.1-7.4 9.2-7.4 2.8 0 5.2 1 6.9 2.7 1.1 1.1.7 2.9-.7 3.4-1.6.6-3.4 1.3-5.8 1.3-3.1 0-6-.7-8.2-1.7-1.1-.5-1.8-1.7-1.4-2.9Z"
      />
    </svg>
  );
};

export default PieceIcon;
