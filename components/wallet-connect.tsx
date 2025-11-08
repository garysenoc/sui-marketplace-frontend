'use client';

import { useConnectWallet, useCurrentAccount, useWallets } from '@mysten/dapp-kit';
import { WalletButton } from './wallet-button';

export function WalletConnect() {
  const account = useCurrentAccount();
  const { mutate: connect, isPending } = useConnectWallet();
  const wallets = useWallets();

  if (account) {
    return <WalletButton />;
  }

  const handleConnect = () => {
    // Try to connect to the first available wallet
    if (wallets.length > 0) {
      connect({ wallet: wallets[0] });
    } else {
      // If no wallet is installed, the user will need to install one
      alert('Please install a Sui wallet extension (e.g., Sui Wallet) to connect.');
    }
  };

  return (
    <button
      onClick={handleConnect}
      disabled={isPending || wallets.length === 0}
      className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {isPending ? 'Connecting...' : 'Connect Wallet'}
    </button>
  );
}

