'use client';

import { useCurrentAccount, useDisconnectWallet, useWallets, useConnectWallet } from '@mysten/dapp-kit';
import { useSuiClientQuery } from '@mysten/dapp-kit';
import { formatAddress, formatSuiAmount } from '@/lib/utils';
import { useState } from 'react';

export function WalletButton() {
  const account = useCurrentAccount();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: connect } = useConnectWallet();
  const wallets = useWallets();
  const [isReconnecting, setIsReconnecting] = useState(false);
  const { data: balance } = useSuiClientQuery(
    'getBalance',
    {
      owner: account?.address || '',
    },
    {
      enabled: !!account?.address,
      refetchInterval: 5000,
    }
  );

  if (!account) {
    return (
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Connect your wallet to get started
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col">
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {formatAddress(account.address)}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {balance ? `${formatSuiAmount(balance.totalBalance)} SUI` : 'Loading...'}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => {
            setIsReconnecting(true);
            disconnect(undefined, {
              onSuccess: () => {
                // Don't clear storage - let autoConnect handle reconnection
                // Reconnect after a short delay
                setTimeout(() => {
                  if (wallets.length > 0) {
                    connect({ wallet: wallets[0] }, {
                      onSuccess: () => {
                        setIsReconnecting(false);
                      },
                      onError: () => {
                        setIsReconnecting(false);
                      },
                    });
                  } else {
                    setIsReconnecting(false);
                  }
                }, 500);
              },
            });
          }}
          disabled={isReconnecting}
          className="rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          {isReconnecting ? 'Reconnecting...' : 'Refresh Session'}
        </button>
        <button
          onClick={() => disconnect()}
          className="rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}

