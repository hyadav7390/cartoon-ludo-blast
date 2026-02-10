import { useMemo, useState } from 'react';
import { Address, isAddress, parseEther } from 'viem';
import { useAccount, useSendTransaction, useWaitForTransactionReceipt } from 'wagmi';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { TARGET_CHAIN_ID } from '@/configs';
import { ArrowUpRight, Loader2 } from 'lucide-react';

interface WalletSendDialogProps {
  disabled?: boolean;
  defaultTo?: string;
}

const WalletSendDialog = ({ disabled, defaultTo }: WalletSendDialogProps) => {
  const { address } = useAccount();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [to, setTo] = useState(defaultTo ?? '');
  const [amountEth, setAmountEth] = useState('');

  const {
    data: txHash,
    sendTransactionAsync,
    isPending: isSending,
  } = useSendTransaction();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: txHash,
    chainId: TARGET_CHAIN_ID,
    query: { enabled: Boolean(txHash) },
  });

  const isBusy = isSending || isConfirming;

  const canSubmit = useMemo(() => {
    if (!address) return false;
    if (!isAddress(to)) return false;
    const trimmed = amountEth.trim();
    if (!trimmed) return false;
    try {
      return parseEther(trimmed) > 0n;
    } catch {
      return false;
    }
  }, [address, amountEth, to]);

  const onSubmit = async () => {
    if (!sendTransactionAsync) return;

    if (!isAddress(to)) {
      toast({
        title: 'Invalid address',
        description: 'Enter a valid EVM address to send funds to.',
        variant: 'destructive',
      });
      return;
    }

    let value: bigint;
    try {
      value = parseEther(amountEth.trim());
    } catch {
      toast({
        title: 'Invalid amount',
        description: 'Enter a valid amount in ETH.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await sendTransactionAsync({
        to: to as Address,
        value,
        chainId: TARGET_CHAIN_ID,
      });

      toast({
        title: 'Transaction sent',
        description: 'Confirming…',
      });

      // Close the dialog immediately; the balance UI will update via watch.
      setOpen(false);
      setAmountEth('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Transaction failed';
      toast({
        title: 'Send failed',
        description: message,
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || !address}
          className="flex items-center gap-2"
        >
          <ArrowUpRight className="h-4 w-4" />
          Send
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw / Send from wallet</DialogTitle>
          <DialogDescription>
            Send ETH from your currently connected wallet (embedded or external) to another address.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="send-to">To address</Label>
            <Input
              id="send-to"
              placeholder="0x..."
              value={to}
              onChange={(e) => setTo(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            {to.length > 0 && !isAddress(to) && (
              <p className="text-xs text-destructive">Enter a valid address.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="send-amount">Amount (ETH)</Label>
            <Input
              id="send-amount"
              placeholder="0.01"
              inputMode="decimal"
              value={amountEth}
              onChange={(e) => setAmountEth(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={isBusy}>
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={!canSubmit || isBusy}>
            {isBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              'Send'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default WalletSendDialog;
