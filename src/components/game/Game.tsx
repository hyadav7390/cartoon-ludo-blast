
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameLogic, type LobbySummary } from '@/hooks/useGameLogic';
import { GameBoard } from './GameBoard';
import { Dice } from './Dice';
import { PlayerIndicator } from './PlayerIndicator';
import { GameMessage } from './GameMessage';
import { WinScreen } from './WinScreen';
import WalletConnectButton from '@/components/wallet/WalletConnectButton';
import SiteHeader from '@/components/layout/SiteHeader';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/components/theme/ThemeProvider';
import { cn } from '@/lib/utils';
import { playSound } from '@/utils/gameUtils';
import type { ActivityEntryView } from '@/types/game';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { formatEther } from 'viem';
import { MoreVertical, Volume2, VolumeX } from 'lucide-react';
import ThemeToggleIconButton from '@/components/theme/ThemeToggleIconButton';

const shorten = (value: string) => `${value.slice(0, 6)}...${value.slice(-4)}`;

const LobbyCard: React.FC<{
  title: string;
  description: string;
  children: React.ReactNode;
  showBrand?: boolean;
}> = ({ title, description, children, showBrand = true }) => (
  <div className="game-card w-full max-w-3xl mx-auto space-y-6 text-center">
    {showBrand ? (
      <>
        <div className="flex items-center justify-center">
          <img src="/logo.svg" alt="LudoBlast" className="h-16 w-16" />
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-shadow">LudoBlast</h1>
          <p className="text-muted-foreground font-medium mt-2">{description}</p>
        </div>
      </>
    ) : (
      <p className="text-muted-foreground font-medium">{description}</p>
    )}

    <div className="space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold">{title}</h2>
      {children}
    </div>
  </div>
);

const GameLobby: React.FC<{
  onMatch: (seats: number, turnDuration: number, betAmountEth: string) => void;
  onJoin: (gameId: bigint, stake?: bigint) => void;
  onEnterGame?: (gameId: bigint) => void;
  availableGames: LobbySummary[];
  isLoading: boolean;
  pendingAction: string | null;
  selectedTurnDuration: number;
  onTurnDurationChange: (duration: number) => void;
  currentAccount?: string | null;
  canResume: boolean;
  resumeGameId?: bigint | null;
  onResume?: () => void;
  betAmount: string;
  onBetAmountChange: (value: string) => void;
}> = ({
  onMatch,
  onJoin,
  onEnterGame,
  availableGames,
  isLoading,
  pendingAction,
  selectedTurnDuration,
  onTurnDurationChange,
  currentAccount,
  canResume,
  resumeGameId,
  onResume,
  betAmount,
  onBetAmountChange,
}) => {
  const createOptions = [2, 4];
  // IMPORTANT: On Sepolia, tx confirmations can easily exceed 30–60s.
  // Short turn timers lead to accidental deadline misses and players getting dropped.
  const durationOptions = [60, 120, 180];
  const quickBetPresets = ['0.001', '0.005', '0.01'];

  return (
    <LobbyCard
      title="Pick a match"
      description="Create a new lobby or join an existing one."
      showBrand={false}
    >
      <p className="text-sm text-muted-foreground -mt-2">
        MVP runs on Sepolia. Pick a small stake (testnet ETH) and play.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="game-card rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">Bet amount (ETH)</p>
          <div className="flex items-center gap-3 mt-3">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">Ξ</span>
              <input
                type="number"
                min="0.0001"
                step="0.0001"
                value={betAmount}
                onChange={(event) => onBetAmountChange(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 py-2 pl-7 pr-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950/30 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/30"
                placeholder="0.01"
              />
            </div>
            <div className="flex gap-1">
              {quickBetPresets.map((preset) => (
                <button
                  key={preset}
                  className={cn(
                    'px-2 py-1 rounded-lg text-xs font-semibold border border-border text-foreground/80 hover:bg-accent',
                    betAmount === preset && 'bg-indigo-600 text-white border-indigo-600',
                  )}
                  onClick={() => onBetAmountChange(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            This is testnet ETH for now (no real money). Winner takes the prize pool.
          </p>
        </div>

        <div className="game-card rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">Turn duration</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {durationOptions.map((duration) => (
              <button
                key={duration}
                onClick={() => onTurnDurationChange(duration)}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 bg-card/80 shadow-sm text-foreground',
                  selectedTurnDuration === duration
                    ? 'border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-indigo-100/60 dark:shadow-indigo-500/10'
                    : 'border-border text-muted-foreground hover:border-indigo-200 hover:text-indigo-600 dark:hover:border-indigo-500/40 dark:hover:text-indigo-300',
                )}
              >
                ⏱️ {duration}s
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Shorter clocks keep gameplay snappy.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {createOptions.map((count) => (
          <button
            key={count}
            onClick={() => onMatch(count, selectedTurnDuration, betAmount)}
            className={cn(
              'game-card flex flex-col items-center justify-center py-6 hover:border-indigo-300 hover:shadow-lg transition text-foreground',
              pendingAction === 'match' && 'opacity-60 cursor-wait',
            )}
            disabled={pendingAction === 'match'}
          >
            <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{count}-player</span>
            <span className="text-xl font-black mt-1">Find match</span>
            <span className="text-xs text-muted-foreground mt-2">
              Stake {betAmount || '0'} ETH · ⏱️ {selectedTurnDuration}s turns
            </span>
          </button>
        ))}
      </div>

      <div className="border-t border-border/40 pt-6 space-y-4">
        <h3 className="text-lg font-semibold">Open Lobbies</h3>

        {isLoading ? (
          <div className="text-muted-foreground text-sm">Fetching available games…</div>
        ) : (
          <>
            {canResume && resumeGameId && onResume && (
              <button
                className={cn(
                  'game-card border-2 border-indigo-500/30 bg-gradient-to-r from-indigo-600 to-violet-600 text-white',
                  'flex flex-col items-center justify-center py-5 sm:py-4 space-y-1 hover:opacity-95 transition',
                )}
                onClick={onResume}
              >
                <span className="text-2xl">🔁</span>
                <span className="text-base sm:text-lg font-black">Resume Game #{resumeGameId.toString()}</span>
                <span className="text-xs text-white/80 font-semibold">Jump back into your last table</span>
              </button>
            )}

            {availableGames.length === 0 ? (
              <div className="text-muted-foreground text-sm">
                No public lobbies right now. Create one to get started!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableGames.map((lobby) => {
              const alreadyJoined = lobby.players.some(
                (player) => currentAccount && player.address.toLowerCase() === currentAccount.toLowerCase(),
              );
              const isFull = lobby.players.length >= lobby.maxPlayers;
              const canEnter = alreadyJoined && Boolean(onEnterGame);
              const wager = Number(lobby.betAmount ?? 0n) > 0 ? `${formatEther(lobby.betAmount)} ETH` : '—';
              const pot = Number(lobby.prizePool ?? 0n) > 0 ? `${formatEther(lobby.prizePool)} ETH` : '—';
              return (
                <button
                  key={lobby.gameId.toString()}
                  className={cn(
                    'game-card border-dashed border-2 flex flex-col items-center justify-center py-4 space-y-2 w-full text-foreground hover:border-indigo-300 hover:shadow-md transition',
                    (pendingAction === 'join' && !canEnter) && 'opacity-60 cursor-wait',
                    !canEnter && alreadyJoined && 'opacity-60 cursor-not-allowed',
                    !alreadyJoined && isFull && 'opacity-60 cursor-not-allowed',
                  )}
                  onClick={() => {
                    if (alreadyJoined && canEnter) {
                      onEnterGame?.(lobby.gameId);
                    } else {
                      onJoin(lobby.gameId, lobby.betAmount);
                    }
                  }}
                  disabled={(!alreadyJoined && (pendingAction === 'join' || isFull)) || (alreadyJoined && !canEnter)}
                >
                  <span className="text-2xl">🪑</span>
                  <span className="text-sm text-muted-foreground">Lobby #{lobby.gameId.toString()}</span>
                  <span className="text-xs uppercase tracking-wide text-muted-foreground">
                    {lobby.status === 'ready' ? 'Almost ready' : 'Open table'}
                  </span>
                <div className="flex items-center justify-center gap-1">
                  {Array.from({ length: lobby.maxPlayers }, (_, seat) => {
                    const player = lobby.players.find((summary) => summary.playerIndex === seat);
                    return (
                      <span
                        key={`${lobby.gameId}-${seat}`}
                        className={cn(
                          'w-2.5 h-2.5 rounded-full border border-border shadow-sm',
                          player && player.color === 'red' && 'bg-red-500 border-red-500',
                          player && player.color === 'blue' && 'bg-blue-500 border-blue-500',
                          player && player.color === 'green' && 'bg-green-500 border-green-500',
                          player && player.color === 'yellow' && 'bg-yellow-400 border-yellow-400',
                          !player && 'bg-muted'
                        )}
                      />
                    );
                  })}
                </div>
                <span className="text-xs text-muted-foreground">
                  {lobby.players.length}/{lobby.maxPlayers} players · ⏱️ {lobby.turnDuration}s · Wager {wager}
                </span>
                <span className="text-xs text-indigo-600 dark:text-indigo-300 font-semibold">Prize Pool: {pot}</span>
                  <span className="text-base font-semibold">
                    {alreadyJoined
                      ? canEnter
                        ? 'Enter Game'
                        : 'Already joined'
                      : isFull
                        ? 'Lobby full'
                        : 'Join Game'}
                  </span>
                </button>
              );
            })}
              </div>
            )}
          </>
        )}
      </div>
    </LobbyCard>
  );
};

export const Game: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [betAmount, setBetAmount] = useState('0.01');
  const [turnDurationSelection, setTurnDurationSelection] = useState(120);
  const [recentMovedPieceId, setRecentMovedPieceId] = useState<string | null>(null);
  const recentMoveKeyRef = useRef<string | null>(null);
  const autoMoveKeyRef = useRef<string | null>(null);
  const { toast } = useToast();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { gameId: routeGameIdParam } = useParams<{ gameId?: string }>();

  // Guard: when leaving a game (especially after finishing), prevent the route-param effect
  // from immediately re-selecting the same game before navigation completes.
  const leavingGameRef = useRef(false);

  const {
    account,
    availableGames,
    isLoadingAvailableGames,
    selectedGameId,
    selectGame,
    lastKnownGameId,
    resumeLastGame,
    clearResumableGame,
    gameState,
    isGameLoading,
    turnTimer,
    validMoves,
    pendingAction,
    isPlayerSeated,
    isPlayerTurn,
    isWrongNetwork,
    joinGame,
    matchGame,
    rollDice,
    movePiece,
    resign,
    cancelGame,
    withdraw,
    withdrawableBalance,
  } = useGameLogic();

  const pendingLabel = pendingAction ?? null;
  const betDisplay = gameState ? formatEther(gameState.betAmount ?? 0n) : null;
  const prizeDisplay = gameState ? formatEther(gameState.prizePool ?? 0n) : null;

  const activePlayers = useMemo(() => gameState?.players ?? [], [gameState]);

  const playersForDisplay = useMemo(() => {
    const me = account?.toLowerCase() ?? null;
    return [...activePlayers].sort((a, b) => {
      const aMe = me && a.address.toLowerCase() === me ? 0 : 1;
      const bMe = me && b.address.toLowerCase() === me ? 0 : 1;
      if (aMe !== bMe) return aMe - bMe;
      return a.playerIndex - b.playerIndex;
    });
  }, [account, activePlayers]);

  const routeGameId = routeGameIdParam ?? null;

  const lobbyCreator = useMemo(() => {
    if (!selectedGameId) return null;
    const lobby = availableGames.find((game) => game.gameId === selectedGameId);
    return lobby?.creator ?? null;
  }, [availableGames, selectedGameId]);

  const isLobbyCreator = Boolean(
    account && lobbyCreator && lobbyCreator.toLowerCase() === account.toLowerCase(),
  );

  useEffect(() => {
    if (leavingGameRef.current) return;
    if (!routeGameId) return;

    // Only select from the URL when we are actually on a game route.
    if (!location.pathname.startsWith('/game/')) return;

    try {
      const parsed = BigInt(routeGameId);
      if (selectedGameId === null || selectedGameId !== parsed) {
        selectGame(parsed);
      }
    } catch {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate, routeGameId, selectGame, selectedGameId]);

  useEffect(() => {
    const onGameRoute = location.pathname.startsWith('/game');

    // If someone hits /game with no id, send them to the lobby.
    if (selectedGameId === null && onGameRoute && !routeGameId) {
      navigate('/lobby', { replace: true });
      return;
    }

    // Keep the URL in sync once we have an active selection + a connected wallet.
    if (selectedGameId !== null && account) {
      const expected = selectedGameId.toString();
      if (routeGameId !== expected) {
        navigate(`/game/${expected}`, { replace: true });
      }
    }
  }, [account, location.pathname, navigate, routeGameId, selectedGameId]);

  const showSingleGameError = () => {
    if (!lastKnownGameId) return false;
    toast({
      title: 'Already in a game',
      description: `You can only be in one game at a time. Resume Game #${lastKnownGameId.toString()} (or finish it) before creating/joining another.`,
      variant: 'destructive',
    });
    return true;
  };

  const handleMatchRequest = async (count: number, duration: number, bet: string) => {
    if (showSingleGameError()) return;
    try {
      await matchGame(count, duration, bet);
      if (soundEnabled) playSound('enter');
    } catch (err) {
      console.error('matchGame failed', err);
    }
  };

  const handleJoin = async (gameId: bigint, stake?: bigint) => {
    if (showSingleGameError()) return;
    try {
      await joinGame(gameId, stake);
      if (soundEnabled) playSound('enter');
    } catch (err) {
      console.error('joinGame failed', err);
    }
  };

  const handleRollDice = async () => {
    try {
      await rollDice();
      if (soundEnabled) playSound('dice');
    } catch (err) {
      console.error('rollDice failed', err);
    }
  };

  const handlePieceMove = useCallback(async (pieceId: string) => {
    if (!validMoves.includes(pieceId)) return;
    try {
      await movePiece(pieceId);
      if (soundEnabled) playSound('move');
    } catch (err) {
      console.error('movePiece failed', err);
    }
  }, [movePiece, soundEnabled, validMoves]);

  const handleReturnToLobby = () => {
    // Ensure we don't immediately re-select the game from the URL before navigation finishes.
    leavingGameRef.current = true;

    // Ensure we don't immediately "resume" a finished game and re-show the win modal.
    clearResumableGame();

    // Navigate first, then clear selection.
    // (If we clear selection while still on /game/:id, the route-param effect can reselect it.)
    navigate('/lobby', { replace: true });
    selectGame(null);

    window.setTimeout(() => {
      leavingGameRef.current = false;
    }, 800);
  };

  const handleEnterExistingGame = (gameId: bigint) => {
    selectGame(gameId);
  };

  // Force-pass UI removed; expired turns are handled via rollDice() once the deadline is reached.

  const handleResign = async () => {
    try {
      await resign();
    } catch (err) {
      console.error('resign failed', err);
    }
  };

  const handleCancelGame = async () => {
    try {
      await cancelGame();
    } catch (err) {
      console.error('cancelGame failed', err);
    }
  };

  const handleWithdraw = async () => {
    try {
      await withdraw();
    } catch (err) {
      console.error('withdraw failed', err);
    }
  };

  const activityItems = useMemo(() => {
    if (!gameState) return [];

    const nameLookup = new Map<string, string>();
    gameState.players.forEach((player) => {
      nameLookup.set(player.address.toLowerCase(), player.name);
    });

    const actorName = (addr: string) => nameLookup.get(addr.toLowerCase()) ?? shorten(addr);

    // The contract can emit multiple activity rows for a single user action.
    // For UX we merge common pairs so users don't miss the dice value.
    const src = gameState.activity.filter((entry) => entry.timestamp > 0);
    const merged: Array<{ id: string; message: string; time: string }> = [];

    for (let i = 0; i < src.length && merged.length < 12; i += 1) {
      const entry = src[i];
      const next = src[i + 1];
      const actor = actorName(entry.player);
      const sameActorSameTick =
        Boolean(next) &&
        next.player.toLowerCase() === entry.player.toLowerCase() &&
        next.timestamp === entry.timestamp;

      if (entry.kind === 'turnPassed') {
        // Pattern A: rollDice + no legal moves => TurnPassed(dice=X) then DiceRoll(dice=X)
        if (entry.dice !== undefined && next?.kind === 'dice' && sameActorSameTick) {
          merged.push({
            id: entry.id,
            message: `${actor} rolled a ${entry.dice} — no legal moves, turn auto-passed.`,
            time: new Date(entry.timestamp).toLocaleTimeString(),
          });
          i += 1; // skip the dice row
          continue;
        }

        // Pattern B: movePiece ends the turn => TurnPassed(dice=0) then Move(...)
        if (entry.dice === undefined && next?.kind === 'move' && sameActorSameTick) {
          // Skip the redundant TurnPassed; the Move row already explains the action.
          continue;
        }

        // Otherwise it's most likely a deadline miss / forced pass.
        merged.push({
          id: entry.id,
          message: `${actor}'s turn timed out — auto-passed.`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'dice') {
        merged.push({
          id: entry.id,
          message: `${actor} rolled a ${entry.dice ?? '-'}.`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'move') {
        const steps = entry.dice;
        merged.push({
          id: entry.id,
          message: `${actor} moved ${steps ?? '?'} step${steps === 1 ? '' : 's'} with piece #${(entry.pieceIndex ?? 0) + 1}${
            entry.captured ? ' and captured!' : ''
          }`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'turnForfeited') {
        merged.push({
          id: entry.id,
          message: `${actor} forfeited the turn (triple six).`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'playerDropped') {
        merged.push({
          id: entry.id,
          message: `${actor} auto-lost after missing 3 turns.`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'playerResigned') {
        merged.push({
          id: entry.id,
          message: `${actor} resigned.`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      if (entry.kind === 'playerWon') {
        merged.push({
          id: entry.id,
          message: `${actor} won the game!`,
          time: new Date(entry.timestamp).toLocaleTimeString(),
        });
        continue;
      }

      merged.push({
        id: entry.id,
        message: `${actor} acted.`,
        time: new Date(entry.timestamp).toLocaleTimeString(),
      });
    }

    return merged;
  }, [gameState]);

  useEffect(() => {
    if (!gameState || !gameState.gameId) return;

    const move = gameState.activity.find((entry) => entry.kind === 'move');
    if (!move || move.timestamp === 0 || move.pieceIndex === undefined) return;

    const key = `${gameState.gameId.toString()}:${move.timestamp}:${move.player.toLowerCase()}:${move.pieceIndex}`;
    if (recentMoveKeyRef.current === key) return;
    recentMoveKeyRef.current = key;

    const player = gameState.players.find(
      (p) => p.address.toLowerCase() === move.player.toLowerCase(),
    );
    if (!player) return;

    const pieceId = `${player.color}-${move.pieceIndex}`;
    setRecentMovedPieceId(pieceId);

    const t = window.setTimeout(() => {
      setRecentMovedPieceId((current) => (current === pieceId ? null : current));
    }, 900);

    return () => window.clearTimeout(t);
  }, [gameState]);

  // Normal: only the active player can roll.
  // If the turn timer expires, anyone can call rollDice() to advance the game (auto-pass).
  const isTurnExpired = Boolean(gameState?.turnDeadline !== null && turnTimer === 0);

  // Normal: only the active player can roll.
  // If the turn timer expires, anyone can call rollDice() to advance the game.
  // IMPORTANT: this must work even if the player already rolled but didn't move.
  const canRoll =
    gameState?.gameStatus === 'playing' &&
    pendingAction !== 'roll' &&
    ((isPlayerTurn && gameState.diceValue === null) || isTurnExpired);

  const showNoMovesBanner = Boolean(
    isPlayerTurn && !isTurnExpired && gameState?.diceValue !== null && validMoves.length === 0,
  );

  useEffect(() => {
    if (!gameState || !gameState.gameId) return;
    if (!isPlayerTurn) return;
    if (isTurnExpired) return;
    if (pendingAction !== null) return;
    if (gameState.diceValue === null) return;
    if (validMoves.length !== 1) return;

    const onlyMove = validMoves[0];
    const key = `${gameState.gameId.toString()}:${gameState.currentPlayerIndex}:${gameState.diceValue}:${gameState.turnDeadline ?? 0}:${onlyMove}`;
    if (autoMoveKeyRef.current === key) return;
    autoMoveKeyRef.current = key;

    const t = window.setTimeout(() => {
      void handlePieceMove(onlyMove);
    }, 450);

    return () => window.clearTimeout(t);
  }, [gameState, handlePieceMove, isPlayerTurn, isTurnExpired, pendingAction, validMoves]);

  const myPlayer = useMemo(() => {
    if (!gameState || !account) return null;
    return (
      gameState.players.find((player) => player.address.toLowerCase() === account.toLowerCase()) ?? null
    );
  }, [account, gameState]);

  const isMeInactive = Boolean(gameState?.gameStatus === 'playing' && myPlayer && !myPlayer.isActive);

  let body: React.ReactNode;

  if (isWrongNetwork) {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <LobbyCard
          title="Wrong Network"
          description="Switch your wallet to the Sepolia network to continue playing."
          showBrand={false}
        >
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Use your wallet to change the active network, then reconnect.
            </div>
          </div>
        </LobbyCard>
      </div>
    );
  } else if (!account) {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <LobbyCard
          title="Welcome"
          description="Connect your wallet to enter the arena."
          showBrand={false}
        >
          <div className="flex justify-center">
            <WalletConnectButton />
          </div>
        </LobbyCard>
      </div>
    );
  } else if (selectedGameId === null) {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <GameLobby
          onMatch={handleMatchRequest}
          onJoin={handleJoin}
          onEnterGame={handleEnterExistingGame}
          availableGames={availableGames}
          isLoading={isLoadingAvailableGames}
          pendingAction={pendingLabel}
          selectedTurnDuration={turnDurationSelection}
          onTurnDurationChange={setTurnDurationSelection}
          currentAccount={account ?? null}
          canResume={Boolean(lastKnownGameId)}
          resumeGameId={lastKnownGameId}
          onResume={resumeLastGame}
          betAmount={betAmount}
          onBetAmountChange={setBetAmount}
        />
      </div>
    );
  } else if (isGameLoading || !gameState) {
    body = (
      <div className="flex flex-1 flex-col items-center justify-center space-y-4">
        <div className="text-4xl animate-bounce">🌀</div>
        <p className="text-muted-foreground">Loading game #{selectedGameId.toString()}…</p>
        <button className="game-button" onClick={handleReturnToLobby}>
          ⬅️ Back to lobby
        </button>
      </div>
    );
  } else if (gameState.gameStatus === 'waiting' || gameState.gameStatus === 'ready') {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <LobbyCard
          title={`Lobby #${selectedGameId.toString()}`}
          description={
            gameState.gameStatus === 'ready'
              ? 'Almost ready! The game will start as soon as all seats are filled.'
              : 'Waiting for all players to join before the contract auto-starts the match.'
          }
          showBrand={false}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {playersForDisplay.map((player) => (
              <div
                key={player.id}
                className={cn(
                  'game-card p-4 text-center border-2',
                  `border-[hsl(var(--${player.color}-600))]`,
                )}
              >
                <div className="text-2xl mb-2">
                  {player.color === 'red'
                    ? '🔴'
                    : player.color === 'blue'
                      ? '🔵'
                      : player.color === 'green'
                        ? '🟢'
                        : '🟡'}
                </div>
                <div className="font-bold text-lg">{player.name}</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">Seat {player.playerIndex + 1}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button className="game-button" onClick={handleReturnToLobby}>
              ⬅️ Back to lobby
            </button>
            {isLobbyCreator && (
              <Button
                variant="destructive"
                disabled={pendingAction === 'cancel'}
                onClick={() => void handleCancelGame()}
                className="rounded-lg"
              >
                ✋ Cancel Lobby
              </Button>
            )}
          </div>
        </LobbyCard>
      </div>
    );
  } else if (gameState.gameStatus === 'finished' && gameState.winner) {
    body = (
      <div className="flex-1 flex items-center justify-center">
        <WinScreen
          winner={gameState.winner}
          onPlayAgain={handleReturnToLobby}
          soundEnabled={soundEnabled}
        />
      </div>
    );
  } else if (isMeInactive) {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <LobbyCard
          title={`You’re out of this game`}
          description="The contract marked your seat inactive after missed turn deadlines."
          showBrand={false}
        >
          <div className="space-y-4">
            <div className="game-card text-left">
              <p className="text-sm font-semibold">What happened</p>
              <p className="text-sm text-muted-foreground mt-2">
                You missed too many turn timers (on Sepolia, transactions can confirm slowly). Your seat was dropped,
                so you can’t roll/move anymore in this lobby.
              </p>
              {myPlayer && (
                <p className="text-sm text-amber-700 font-semibold mt-3">
                  Missed turns: {myPlayer.missedDeadlines}/3
                </p>
              )}
            </div>
            <button className="game-button" onClick={handleReturnToLobby}>
              ⬅️ Back to lobby
            </button>
          </div>
        </LobbyCard>
      </div>
    );
  } else {
    body = (
      <div className="flex-1">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-7xl mx-auto">
          <div className="xl:col-span-3 space-y-4">
            <h2 className="text-lg font-bold text-center text-shadow">Players</h2>
            {playersForDisplay.map((player) => {
              const isCurrentTurn =
                gameState.gameStatus === 'playing' && player.playerIndex === gameState.currentPlayerIndex;
              return (
                <PlayerIndicator
                  key={player.id}
                  player={player}
                  isCurrentTurn={isCurrentTurn}
                  timer={isCurrentTurn ? turnTimer : undefined}
                  turnDuration={gameState.turnDuration}
                  isMe={Boolean(account && player.address.toLowerCase() === account.toLowerCase())}
                />
              );
            })}
          </div>

          <div className="xl:col-span-7 flex flex-col items-center space-y-6">
            <GameMessage
              message={gameState.gameMessage}
              type={isTurnExpired ? 'warning' : isPlayerTurn && canRoll ? 'success' : 'info'}
            />
            <GameBoard
              gameState={gameState}
              onPieceClick={handlePieceMove}
              validMoves={validMoves}
              animatedPieceId={recentMovedPieceId}
            />
          </div>

          <div className="xl:col-span-2 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-center text-shadow mb-4">Dice</h3>
              <Dice
                value={gameState.diceValue}
                isRolling={pendingAction === 'roll'}
                onRoll={handleRollDice}
                disabled={!canRoll}
                label={isTurnExpired ? 'Advance turn' : 'Roll'}
              />
              {!isPlayerTurn && (
                <p className="text-xs text-center text-muted-foreground mt-2">Waiting for active player…</p>
              )}
              {isTurnExpired && (
                <p className="text-xs text-center text-muted-foreground mt-2">
                  Turn expired — click “Advance turn” to keep the game moving.
                </p>
              )}
            </div>

            {gameState && (
              <div className="game-card text-center">
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Prize Pool</p>
                <p className="text-2xl font-black text-indigo-600 mt-1">{prizeDisplay ?? '0'} ETH</p>
                <p className="text-xs text-muted-foreground">Stake per player: {betDisplay ?? '0'} ETH</p>
              </div>
            )}

            <div className="space-y-3">
              {showNoMovesBanner && (
                <div className="game-card text-center">
                  <p className="text-sm font-bold text-warning">⚠️ No legal moves available</p>
                  <p className="text-xs text-muted-foreground mt-1">No legal moves — the contract auto-passes your turn.</p>
                </div>
              )}
              {isTurnExpired && (
                <div className="game-card text-center">
                  <p className="text-sm font-bold text-warning">⏳ Turn expired</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Anyone can click “Advance turn” to continue.
                  </p>
                </div>
              )}
              {validMoves.length > 0 && (
                <div className="game-card text-center">
                  <p className="text-sm font-bold text-success">✨ Select a glowing piece to move</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {validMoves.length} piece{validMoves.length === 1 ? '' : 's'} ready to advance
                  </p>
                </div>
              )}
              {gameState.sixStreak > 0 && (
                <div className="game-card text-center">
                  <p className="text-sm font-bold text-warning">
                    🎲 {gameState.sixStreak} consecutive 6{gameState.sixStreak > 1 ? 's' : ''}!
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {gameState.sixStreak >= 2
                      ? 'Next six will forfeit your turn.'
                      : 'Roll again to keep the streak!'}
                  </p>
                </div>
              )}
              {activityItems.length > 0 && (
                <div className="game-card">
                  <h4 className="text-sm font-semibold mb-2 text-center">Recent Activity</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs text-muted-foreground">
                    {activityItems.map((item) => (
                      <div key={item.id} className="flex flex-col border-b border-border/40 pb-1 last:border-none last:pb-0">
                        <span className="text-foreground font-medium">{item.message}</span>
                        <span className="text-[10px] uppercase tracking-wide">{item.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Header copy was removed; guidance now lives in the lobby/game body.

  const showLobbyButton = selectedGameId !== null;
  const showResignButton = Boolean(isPlayerSeated && gameState?.gameStatus === 'playing');
  const showCancelButton = Boolean(
    isLobbyCreator && (gameState?.gameStatus === 'waiting' || gameState?.gameStatus === 'ready'),
  );
  const showWithdrawPanel = Boolean(account);

  const headerRight = (
    <>
      <WalletConnectButton />
      <ThemeToggleIconButton className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-background/80" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-background/80">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>Menu</DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={(event) => {
              event.preventDefault();
              setSoundEnabled((prev) => !prev);
            }}
            className="gap-2"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            {soundEnabled ? 'Sound: On' : 'Sound: Off'}
          </DropdownMenuItem>

          {showWithdrawPanel && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs">Pending withdrawals</DropdownMenuLabel>
              <DropdownMenuItem disabled className="justify-between">
                <span className="text-sm">Balance</span>
                <span className="text-sm font-semibold">{formatEther(withdrawableBalance)} ETH</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={pendingAction === 'withdraw' || withdrawableBalance === 0n}
                onSelect={(event) => {
                  event.preventDefault();
                  void handleWithdraw();
                }}
                className="gap-2"
              >
                Withdraw now
                <span className="ml-auto text-xs text-muted-foreground">to your wallet</span>
              </DropdownMenuItem>
            </>
          )}

          {(showCancelButton || showResignButton || showLobbyButton) && <DropdownMenuSeparator />}

          {showLobbyButton && (
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                handleReturnToLobby();
              }}
              className="gap-2"
            >
              ⬅️ Back to Lobby
            </DropdownMenuItem>
          )}

          {showCancelButton && (
            <DropdownMenuItem
              disabled={pendingAction === 'cancel'}
              onSelect={(event) => {
                event.preventDefault();
                void handleCancelGame();
              }}
              className="gap-2"
            >
              ✋ Cancel Lobby
            </DropdownMenuItem>
          )}

          {showResignButton && (
            <DropdownMenuItem
              disabled={pendingAction === 'resign'}
              onSelect={(event) => {
                event.preventDefault();
                void handleResign();
              }}
              className="gap-2"
            >
              🏳️ Resign
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  return (
    <div className="min-h-screen cartoon-stage flex flex-col">
      <SiteHeader right={headerRight} />

      <div className="flex-1 flex flex-col px-4 sm:px-6 py-6">
        {selectedGameId !== null && gameState && gameState.betAmount > 0n ? (
          <div className="max-w-7xl mx-auto w-full mb-5 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-card/80 text-foreground text-xs font-semibold border border-border shadow-sm">
              Game #{selectedGameId.toString()}
            </span>
            <span className="px-3 py-1 rounded-full bg-card/80 text-foreground text-xs font-semibold border border-border shadow-sm">
              Stake: {betDisplay ?? '0'} ETH / player
            </span>
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200 text-xs font-semibold border border-indigo-200 dark:border-indigo-500/30 shadow-sm">
              Prize Pool: {prizeDisplay ?? '0'} ETH
            </span>
          </div>
        ) : selectedGameId !== null ? (
          <div className="max-w-7xl mx-auto w-full mb-5">
            <span className="px-3 py-1 rounded-full bg-card/80 text-foreground text-xs font-semibold border border-border shadow-sm">
              Game #{selectedGameId.toString()}
            </span>
          </div>
        ) : null}

        <div className="flex-1 flex flex-col">{body}</div>
      </div>
    </div>
  );
};
