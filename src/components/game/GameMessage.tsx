import React from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

interface GameMessageProps {
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
}

export const GameMessage: React.FC<GameMessageProps> = ({ message, type = 'info' }) => {
  const getMessageStyle = () => {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-br from-[hsl(var(--success))]/15 to-[hsl(var(--success))]/5 text-[hsl(var(--success))] border-[hsl(var(--success))]/25';
      case 'warning':
        return 'bg-gradient-to-br from-[hsl(var(--warning))]/15 to-[hsl(var(--warning))]/5 text-[hsl(var(--warning))] border-[hsl(var(--warning))]/25';
      case 'error':
        return 'bg-gradient-to-br from-[hsl(var(--destructive))]/15 to-[hsl(var(--destructive))]/5 text-[hsl(var(--destructive))] border-[hsl(var(--destructive))]/25';
      default:
        return 'bg-gradient-to-br from-[hsl(var(--accent))]/12 to-[hsl(var(--accent))]/5 text-[hsl(var(--foreground))] border-[hsl(var(--border))]';
    }
  };

  const Icon =
    type === 'success'
      ? CheckCircle2
      : type === 'warning'
        ? AlertTriangle
        : type === 'error'
          ? XCircle
          : Info;

  return (
    <div className={cn('game-card border text-center rounded-lg px-4 py-3 shadow-sm', getMessageStyle())}>
      <div className="flex items-center justify-center gap-2">
        <Icon className="h-4 w-4 opacity-90" />
        <p className="font-semibold text-sm leading-snug">{message}</p>
      </div>
    </div>
  );
};
