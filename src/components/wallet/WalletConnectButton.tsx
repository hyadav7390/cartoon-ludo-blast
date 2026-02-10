import { useMemo } from 'react';
import { usePrivy, useWallets } from '@privy-io/react-auth';
import { useAccount, useBalance, useSwitchChain } from 'wagmi';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronDown, Copy, Loader2, LogOut, Plug, Wallet } from 'lucide-react';
import WalletSendDialog from '@/components/wallet/WalletSendDialog';
import { TARGET_CHAIN, TARGET_CHAIN_ID } from '@/configs';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const WalletConnectButton = () => {
  const { login, logout, ready, authenticated } = usePrivy();
  const { wallets } = useWallets();
  const { toast } = useToast();
  const { address, chainId } = useAccount();
  const { switchChain, isPending: isSwitching, chains } = useSwitchChain();

  const { data: balanceData } = useBalance({
    address,
    chainId: TARGET_CHAIN_ID,
    enabled: Boolean(address),
    watch: true,
  });

  const isWrongNetwork = Boolean(address && chainId && chainId !== TARGET_CHAIN_ID);

  const targetChainName = useMemo(() => {
    const chain = chains.find((c) => c.id === TARGET_CHAIN_ID);
    return chain?.name ?? TARGET_CHAIN.name ?? 'Sepolia';
  }, [chains]);

  if (!ready) {
    return (
      <Button disabled className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading…
      </Button>
    );
  }

  if (!authenticated || !address) {
    return (
      <Button onClick={() => login()} className="flex items-center gap-2">
        <Plug className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;
  const balanceFormatted = balanceData ? `${Number(balanceData.formatted).toFixed(4)} ${balanceData.symbol}` : '–';

  type WalletLike = { connectorType?: string; address?: string };

  const embeddedWalletAddress = (wallets as unknown as WalletLike[])
    ?.find((w) => w?.connectorType === 'embedded')
    ?.address;

  const isEmbeddedActive = Boolean(
    embeddedWalletAddress && embeddedWalletAddress.toLowerCase() === address.toLowerCase(),
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      toast({
        title: 'Copied',
        description: 'Wallet address copied to clipboard.',
      });
    } catch {
      toast({
        title: 'Copy failed',
        description: 'Could not copy address. Please copy it manually.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'flex items-center gap-2 rounded-xl border border-border bg-background px-2 sm:px-3 py-2 shadow-sm min-w-0',
            isWrongNetwork && 'border-red-300',
          )}
        >
          <Wallet className="h-4 w-4 text-[hsl(var(--primary))] flex-shrink-0" />
          {/* Mobile: icon-only to avoid header overlap */}
          <span className="hidden sm:inline font-semibold text-sm truncate">{shortAddress}</span>
          {isWrongNetwork && (
            <span className="hidden sm:inline-flex text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
              Wrong network
            </span>
          )}
          <ChevronDown className="h-4 w-4 opacity-60 flex-shrink-0" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(360px,calc(100vw-2rem))] p-4 rounded-xl">
        {/* Header row: keep copy icon aligned with address */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Wallet className="h-4 w-4 text-[hsl(var(--primary))] flex-shrink-0" />
            <span className="font-semibold text-sm truncate">{shortAddress}</span>
            {isEmbeddedActive && (
              <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex-shrink-0">
                Embedded
              </span>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            title="Copy address"
            className="h-9 w-9 flex-shrink-0"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-2 text-xs text-muted-foreground flex flex-col">
          <span className={cn('font-semibold', isWrongNetwork && 'text-red-500')}>
            Chain: {isWrongNetwork ? 'Wrong network' : targetChainName}
          </span>
          <span>Balance: {balanceFormatted}</span>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {isWrongNetwork && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => switchChain?.({ chainId: TARGET_CHAIN_ID })}
              disabled={isSwitching}
              className="flex items-center gap-2 justify-start"
            >
              <Plug className="h-4 w-4" />
              {isSwitching ? 'Switching…' : `Switch to ${targetChainName}`}
            </Button>
          )}

          <WalletSendDialog disabled={isWrongNetwork} />

          <Button
            variant="outline"
            size="sm"
            onClick={() => logout()}
            className="flex items-center gap-2 justify-center"
          >
            <LogOut className="h-4 w-4" />
            Disconnect
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default WalletConnectButton;
