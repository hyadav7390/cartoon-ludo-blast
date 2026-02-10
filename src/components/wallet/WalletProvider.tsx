import { PropsWithChildren, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PrivyProvider, useWallets } from '@privy-io/react-auth';
import { WagmiProvider, useSetActiveWallet } from '@privy-io/wagmi';

import { wagmiConfig, TARGET_CHAIN } from '@/configs';

const PRIVY_APP_ID = (import.meta.env.VITE_PRIVY_APP_ID ?? '').trim();
const WALLETCONNECT_PROJECT_ID = (import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ?? '').trim();

if (!PRIVY_APP_ID) {
  throw new Error('VITE_PRIVY_APP_ID is not defined. Add it to your .env to enable Privy embedded wallets.');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  },
});

function EnsureEmbeddedActiveWallet() {
  const { wallets } = useWallets();
  const { setActiveWallet } = useSetActiveWallet();

  useEffect(() => {
    const embedded = wallets.find((w) => w.connectorType === 'embedded');
    if (embedded) {
      setActiveWallet(embedded);
    }
  }, [setActiveWallet, wallets]);

  return null;
}

const WalletProvider = ({ children }: PropsWithChildren) => (
  <PrivyProvider
    appId={PRIVY_APP_ID}
    config={{
      supportedChains: [TARGET_CHAIN],
      defaultChain: TARGET_CHAIN,
      loginMethods: ['email', 'wallet'],
      walletConnectCloudProjectId: WALLETCONNECT_PROJECT_ID || undefined,
      embeddedWallets: {
        createOnLogin: 'all-users',
        requireUserPasswordOnCreate: false,
        showWalletUIs: false,
      },
      appearance: {
        theme: 'light',
        accentColor: '#2c7a3f',
      },
    }}
  >
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <EnsureEmbeddedActiveWallet />
        {children}
      </WagmiProvider>
    </QueryClientProvider>
  </PrivyProvider>
);

export default WalletProvider;
