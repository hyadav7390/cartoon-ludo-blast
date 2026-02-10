import React from 'react';
import { GameState, BOARD_SIZE, PlayerColor, GamePiece as GamePieceType, PLAYER_COLORS } from '@/types/game';
import { GamePiece } from './GamePiece';
import PieceIcon from './PieceIcon';
import { cn } from '@/lib/utils';
import { MAIN_PATH_POSITIONS, HOME_COLUMN_POSITIONS, START_POSITIONS, SAFE_SQUARES } from '@/utils/boardPositions';

interface GameBoardProps {
  gameState: GameState;
  onPieceClick: (pieceId: string) => void;
  validMoves: string[];
  animatedPieceId?: string | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  onPieceClick,
  validMoves,
  animatedPieceId,
}) => {
  // Precompute visible path and home column squares from board mapping
  const pathKeySet = React.useMemo(() => new Set(MAIN_PATH_POSITIONS.map(p => `${p.x},${p.y}`)), []);
  const posKeyToIndex = React.useMemo(() => {
    const map = new Map<string, number>();
    MAIN_PATH_POSITIONS.forEach((p, i) => map.set(`${p.x},${p.y}`, i));
    return map;
  }, []);
  const homeColumnKeyToColor = React.useMemo(() => {
    const map = new Map<string, PlayerColor>();
    PLAYER_COLORS.forEach((color) => {
      HOME_COLUMN_POSITIONS[color].forEach(pos => {
        map.set(`${pos.x},${pos.y}`, color);
      });
    });
    return map;
  }, []);
  const startIndexToColor = React.useMemo(() => {
    const map = new Map<number, PlayerColor>();
    (Object.keys(START_POSITIONS) as PlayerColor[]).forEach((color) => {
      map.set(START_POSITIONS[color], color);
    });
    return map;
  }, []);
  const safeIndexSet = React.useMemo(() => new Set<number>(SAFE_SQUARES), []);
  const boardPieceStacks = React.useMemo(() => {
    const map = new Map<string, GamePieceType[]>();
    gameState.players.forEach((player) => {
      player.pieces.forEach((piece) => {
        if (piece.isInHome) return;
        const key = `${Math.round(piece.position.x)},${Math.round(piece.position.y)}`;
        const bucket = map.get(key);
        if (bucket) {
          bucket.push(piece);
        } else {
          map.set(key, [piece]);
        }
      });
    });
    return map;
  }, [gameState.players]);

  const isCenterArea = (x: number, y: number): boolean => x >= 6 && x <= 8 && y >= 6 && y <= 8;

  const getHomeBgClasses = (color: PlayerColor) => {
    // Home blocks should stay readable in light theme and become darker + richer in dark theme.
    switch (color) {
      case 'blue':
        return 'bg-blue-100 border-blue-200 dark:bg-blue-500/15 dark:border-blue-500/30';
      case 'green':
        return 'bg-green-100 border-green-200 dark:bg-green-500/15 dark:border-green-500/30';
      case 'yellow':
        return 'bg-yellow-100 border-yellow-200 dark:bg-yellow-500/15 dark:border-yellow-500/30';
      case 'red':
        return 'bg-red-100 border-red-200 dark:bg-red-500/15 dark:border-red-500/30';
    }
  };

  const getPieceClasses = (color: PlayerColor) => {
    switch (color) {
      case 'red':
        return 'bg-gradient-to-b from-red-500 to-red-600 border-red-600';
      case 'blue':
        return 'bg-gradient-to-b from-blue-500 to-blue-600 border-blue-600';
      case 'green':
        return 'bg-gradient-to-b from-green-500 to-green-600 border-green-600';
      case 'yellow':
        return 'bg-gradient-to-b from-yellow-400 to-yellow-500 border-yellow-500';
    }
  };

  // Render only squares that are in the main path mapping or home column mapping; hide inner 3x3 center entirely
  const renderBoardSquare = (x: number, y: number) => {
    if (isCenterArea(x, y)) return null;

    const key = `${x},${y}`;
    const inPath = pathKeySet.has(key);
    const homeColumnColor = homeColumnKeyToColor.get(key) || null;

    if (!inPath && !homeColumnColor) {
      return null;
    }

    const idx = posKeyToIndex.get(key);
    const isSafe = typeof idx === 'number' && safeIndexSet.has(idx);
    const startColor = typeof idx === 'number' ? startIndexToColor.get(idx) || null : null;

    let squareClasses = 'board-square relative z-10 border transition-all duration-200 flex items-center justify-center rounded-md';

    if (homeColumnColor) {
      // Home columns are colored tracks. Keep them vivid in light theme,
      // and use translucent tints in dark theme.
      switch (homeColumnColor) {
        case 'red':
          squareClasses +=
            ' bg-red-200/80 border-red-300 shadow-sm dark:bg-red-500/20 dark:border-red-500/30';
          break;
        case 'blue':
          squareClasses +=
            ' bg-blue-200/80 border-blue-300 shadow-sm dark:bg-blue-500/20 dark:border-blue-500/30';
          break;
        case 'green':
          squareClasses +=
            ' bg-green-200/80 border-green-300 shadow-sm dark:bg-green-500/20 dark:border-green-500/30';
          break;
        case 'yellow':
          squareClasses +=
            ' bg-yellow-200/85 border-yellow-300 shadow-sm dark:bg-yellow-500/20 dark:border-yellow-500/30';
          break;
      }
    } else {
      // Main path base (use board-square theme background; avoid hard-coded white)
      squareClasses += ' shadow-sm hover:brightness-[1.04] dark:hover:brightness-[1.08]';

      if (startColor) {
        // Strong border for start squares
        if (startColor === 'blue') squareClasses += ' border-4 border-blue-300 dark:border-blue-400/50';
        if (startColor === 'green') squareClasses += ' border-4 border-green-300 dark:border-green-400/50';
        if (startColor === 'yellow') squareClasses += ' border-4 border-yellow-300 dark:border-yellow-400/50';
        if (startColor === 'red') squareClasses += ' border-4 border-red-300 dark:border-red-400/50';
      } else if (isSafe) {
        // Distinct tint for safe squares
        squareClasses += ' bg-indigo-200/80 border-indigo-300 dark:bg-indigo-500/20 dark:border-indigo-500/30';
      }
    }

    const piecesAtPosition = boardPieceStacks.get(key) ?? [];

    return (
      <div
        key={`${x}-${y}`}
        className={cn(squareClasses)}
        style={{
          gridColumn: x + 1,
          gridRow: y + 1,
          width: 'var(--cellSize)',
          height: 'var(--cellSize)',
        }}
      >
        {piecesAtPosition.map((piece, index) => (
          <GamePiece
            key={piece.id}
            piece={piece}
            onClick={() => onPieceClick(piece.id)}
            isValid={validMoves.includes(piece.id)}
            isRecentlyMoved={Boolean(animatedPieceId && animatedPieceId === piece.id)}
            stackIndex={index}
            totalStack={piecesAtPosition.length}
          />
        ))}

        {/* Overlays */}
        {isSafe && !startColor && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-base sm:text-lg text-indigo-700 dark:text-indigo-200 drop-shadow-sm font-bold">★</div>
          </div>
        )}
        {startColor && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className={cn(
                'w-2 h-2 rounded-full shadow-sm',
                startColor === 'red' && 'bg-red-500',
                startColor === 'blue' && 'bg-blue-500',
                startColor === 'green' && 'bg-green-500',
                startColor === 'yellow' && 'bg-yellow-500',
              )}
            />
          </div>
        )}
      </div>
    );
  };

  // Arrange four home pieces in a fixed 2x2 grid per color (square formation)
  const getHomeGridPositions = () => [
    { left: 30, top: 30 },
    { left: 70, top: 30 },
    { left: 30, top: 70 },
    { left: 70, top: 70 }
  ];

  const getHomeEmoji = (color: PlayerColor) => {
    switch (color) {
      case 'red': return '🔴';
      case 'blue': return '🔵';
      case 'green': return '🟢';
      case 'yellow': return '🟡';
    }
  };

  // Dice badge helpers (current or last dice value per player)
  const getPlayerDiceValue = (playerId: string): number | null => {
    const current = gameState.players[gameState.currentPlayerIndex];
    if (current.id === playerId && gameState.diceValue !== null) return gameState.diceValue;
    for (let i = gameState.moveHistory.length - 1; i >= 0; i--) {
      const mv = gameState.moveHistory[i];
      if (mv.playerId === playerId) return mv.diceValue;
    }
    return null;
  };

  const renderDiceBadge = (value: number | null) => (
    <div className={cn(
      'absolute bottom-2 right-2 w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-md border-2 flex items-center justify-center text-xs font-bold',
      value === null ? 'bg-gray-100 text-gray-400 border-gray-200' : 'bg-white text-slate-700 border-slate-300'
    )}>
      {value ?? '-'}
    </div>
  );

  const renderHomeBlock = (color: PlayerColor, gridColStart: number, gridRowStart: number) => {
    const player = gameState.players.find(p => p.color === color);
    const piecesInHome = player ? player.pieces.filter(p => p.isInHome) : [];

    return (
      <div 
        key={`${color}-home`}
        className="relative rounded-lg"
        style={{ gridColumn: `${gridColStart} / span 6`, gridRow: `${gridRowStart} / span 6` }}
      >
        <div className={cn('absolute inset-0 rounded-lg border-2', getHomeBgClasses(color))} />
        {/* Pieces layer in fixed 2x2 grid */}
        <div className="absolute inset-0 rounded-lg">
          {piecesInHome.map((piece, idx) => {
            const pieceSlotIndex = (piece.pieceIndex ?? Number(piece.id.split('-')[1] ?? idx)) % 4;
            const slot = getHomeGridPositions()[pieceSlotIndex];
            const isValid = validMoves.includes(piece.id);
            return (
              <div
                key={piece.id}
                className={cn(
                  'absolute transition-transform duration-200',
                  isValid ? 'cursor-pointer hover:scale-105' : 'opacity-95 cursor-not-allowed',
                )}
                style={{
                  width: 'var(--homePieceSize)',
                  height: 'var(--homePieceSize)',
                  left: `${slot.left}%`,
                  top: `${slot.top}%`,
                  transform: 'translate(-50%, -55%)',
                  zIndex: 20,
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.18))',
                }}
                role="button"
                aria-label={`Home piece ${piece.pieceIndex + 1}`}
                onClick={isValid ? () => onPieceClick(piece.id) : undefined}
              >
                <div
                  className={cn(
                    'relative w-full h-full',
                    isValid && 'ring-2 ring-white/75 dark:ring-white/30 rounded-full',
                  )}
                >
                  {isValid && (
                    <>
                      <div className="absolute -inset-2 rounded-full bg-white/20 dark:bg-white/5 blur-md animate-piece-glow pointer-events-none" />
                      <div className="absolute -inset-0.5 rounded-full ring-2 ring-indigo-300/70 dark:ring-indigo-400/50 animate-piece-ring pointer-events-none" />
                    </>
                  )}
                  <PieceIcon color={color} className="w-full h-full" />
                </div>
              </div>
            );
          })}
        </div>
        {/* Dice badge */}
        {player && renderDiceBadge(getPlayerDiceValue(player.id))}
      </div>
    );
  };

  // Single merged center with finished pieces around trophy
  const renderCenter = () => {
    const finishedPieces = gameState.players.flatMap(p => p.pieces.filter(pc => pc.isFinished));

    return (
      <div
        className="relative rounded-xl border-2 bg-amber-100/90 border-amber-200 flex items-center justify-center dark:bg-amber-500/10 dark:border-amber-500/25"
        style={{ gridColumn: '7 / 10', gridRow: '7 / 10' }}
      >
        <div className="text-2xl md:text-3xl">🏆</div>
        {finishedPieces.map((pc, idx) => {
          const angle = (idx / Math.max(1, finishedPieces.length)) * Math.PI * 2;
          const r = 35; // percent radius of the 3x3 block
          const left = 50 + r * Math.cos(angle);
          const top = 50 + r * Math.sin(angle);
          return (
            <div
              key={pc.id}
              className="absolute"
              style={{
                width: 'var(--pieceSize)',
                height: 'var(--pieceSize)',
                left: `${left}%`,
                top: `${top}%`,
                transform: 'translate(-50%, -55%)',
                filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.16))',
              }}
            >
              <PieceIcon color={pc.color} className="w-full h-full" />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="game-board relative mx-auto p-2 sm:p-3"
      style={
        {
          // Responsive board sizing.
          // 15x15 cells + padding should stay usable on mobile.
          '--cellSize': 'clamp(18px, 5.2vw, 44px)',
          '--pieceSize': 'clamp(14px, 4.2vw, 34px)',
          '--homePieceSize': 'clamp(16px, 4.6vw, 36px)',
        } as React.CSSProperties
      }
    >
      <div
        className="grid gap-[2px] p-2 sm:p-3 rounded-lg shadow-md border-2"
        style={{
          gridTemplateColumns: `repeat(${BOARD_SIZE}, var(--cellSize))`,
          gridTemplateRows: `repeat(${BOARD_SIZE}, var(--cellSize))`,
          background: 'hsl(var(--board-bg))',
          borderColor: 'hsl(var(--board-border))',
        }}
      >
        {/* Merged Home Areas */}
        {renderHomeBlock('red', 1, 1)}
        {renderHomeBlock('blue', 10, 1)}
        {renderHomeBlock('yellow', 10, 10)}
        {renderHomeBlock('green', 1, 10)}

        {/* Center area merged (3x3) */}
        {renderCenter()}

        {/* Visible path and home columns only */}
        {Array.from({ length: BOARD_SIZE }, (_, y) =>
          Array.from({ length: BOARD_SIZE }, (_, x) => renderBoardSquare(x, y))
        )}
      </div>
      
      {/* Home area labels */}
      <div className="absolute top-6 left-6 bg-red-100 text-red-700 font-bold text-xs px-2 py-1 rounded-md shadow-sm border border-red-200 dark:bg-red-500/15 dark:text-red-200 dark:border-red-500/30">
        RED HOME
      </div>
      <div className="absolute top-6 right-6 bg-blue-100 text-blue-700 font-bold text-xs px-2 py-1 rounded-md shadow-sm border border-blue-200 dark:bg-blue-500/15 dark:text-blue-200 dark:border-blue-500/30">
        BLUE HOME
      </div>
      <div className="absolute bottom-6 right-6 bg-yellow-100 text-yellow-700 font-bold text-xs px-2 py-1 rounded-md shadow-sm border border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-200 dark:border-yellow-500/30">
        YELLOW HOME
      </div>
      <div className="absolute bottom-6 left-6 bg-green-100 text-green-700 font-bold text-xs px-2 py-1 rounded-md shadow-sm border border-green-200 dark:bg-green-500/15 dark:text-green-200 dark:border-green-500/30">
        GREEN HOME
      </div>
    </div>
  );
};
