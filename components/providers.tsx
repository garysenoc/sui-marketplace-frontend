'use client';

import { SuiClientProvider, WalletProvider } from '@mysten/dapp-kit';
import { getFullnodeUrl } from '@mysten/sui/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CONFIG } from '@/lib/config';
import { Toaster } from 'react-hot-toast';
import { ZKLoginHandler } from './zklogin-handler';

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  const network = CONFIG.NETWORK as 'testnet' | 'mainnet' | 'localnet' | 'devnet';
  const rpcUrl = CONFIG.RPC_URL || getFullnodeUrl(network);

  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={{ [network]: { url: rpcUrl } }} defaultNetwork={network}>
        <WalletProvider 
          autoConnect 
          storageKey="sui-wallet-kit"
          storage={typeof window !== 'undefined' ? window.localStorage : undefined}
        >
          <ZKLoginHandler />
          {children}
          <Toaster position="top-right" />
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}

