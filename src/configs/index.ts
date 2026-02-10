import { http, createConfig } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';

export const TARGET_CHAIN = sepolia;
export const TARGET_CHAIN_ID = sepolia.id;

// With Privy, wallet connectivity is handled by Privy (embedded + external wallets).
// Keep wagmi config transport-only.
const SEPOLIA_RPC_URL = import.meta.env.VITE_SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';

// NOTE: Some public Sepolia RPCs don't support eth_newFilter or aggressive batching.
// Keep this simple for reliability.
const sepoliaTransport = http(SEPOLIA_RPC_URL, { batch: false });

export const wagmiConfig = createConfig({
  chains: [sepolia, mainnet] as const,
  transports: {
    [sepolia.id]: sepoliaTransport,
    [mainnet.id]: http(),
  },
  pollingInterval: 15_000,
});
