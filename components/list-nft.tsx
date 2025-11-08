'use client';

import { useState } from 'react';
import { useSignAndExecuteTransaction, useDisconnectWallet, useConnectWallet, useWallets } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONFIG } from '@/lib/config';
import toast from 'react-hot-toast';
import { useOwnedNFTs } from '@/hooks/use-nfts';

export function ListNFT() {
  const [selectedNFT, setSelectedNFT] = useState('');
  const [price, setPrice] = useState('');
  const { data: nfts } = useOwnedNFTs();
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: connect } = useConnectWallet();
  const wallets = useWallets();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const priceValue = parseFloat(price);
    if (!price || priceValue <= 0) {
      toast.error('Price must be greater than 0');
      return;
    }

    if (!selectedNFT) {
      toast.error('Please select an NFT');
      return;
    }

    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    // Convert price to MIST (1 SUI = 1e9 MIST)
    const priceInMist = BigInt(Math.floor(priceValue * 1e9));

    const tx = new Transaction();
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.MARKETPLACE}::${CONFIG.FUNCTIONS.LIST}`,
      arguments: [
        tx.object(selectedNFT),
        tx.pure.u64(priceInMist),
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: (result) => {
          toast.success(`NFT listed successfully! Digest: ${result.digest}`);
          setSelectedNFT('');
          setPrice('');
        },
        onError: (error) => {
          const errorMessage = error.message || String(error);
          if (errorMessage.includes('ZKLogin expired') || errorMessage.includes('Signature is not valid') || (errorMessage.includes('expired') && errorMessage.includes('epoch'))) {
            toast.info('ZKLogin session expired. Refreshing session...', { duration: 3000 });
            
            disconnect(undefined, {
              onSuccess: () => {
                // Don't clear localStorage - preserve wallet connection for persistence
                // The disconnect/reconnect will handle getting a fresh signature
                setTimeout(() => {
                  if (wallets.length > 0) {
                    connect({ wallet: wallets[0] }, {
                      onSuccess: () => {
                        toast.success('Session refreshed! Please try listing again.', { duration: 5000 });
                      },
                      onError: () => {
                        toast.error('Failed to refresh session. Please click "Refresh Session" button manually.', { duration: 8000 });
                      },
                    });
                  }
                }, 500);
              },
            });
          } else {
            toast.error(`Failed to list NFT: ${errorMessage}`);
          }
        },
      }
    );
  };

  const nftOptions = (nfts?.data || []).map((nft) => {
    const objectId = nft.data?.objectId || '';
    const content = nft.data?.content;
    let name = objectId.slice(0, 8) + '...';
    if (content && 'fields' in content) {
      const fields = content.fields as Record<string, any>;
      name = fields.name || name;
    }
    return { objectId, name };
  });

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">List NFT for Sale</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nft" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select NFT
          </label>
          <select
            id="nft"
            value={selectedNFT}
            onChange={(e) => setSelectedNFT(e.target.value)}
            required
            disabled={isPending || nftOptions.length === 0}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
          >
            <option value="">-- Select an NFT --</option>
            {nftOptions.map((nft) => (
              <option key={nft.objectId} value={nft.objectId}>
                {nft.name}
              </option>
            ))}
          </select>
          {nftOptions.length === 0 && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              You don't own any NFTs to list
            </p>
          )}
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Price (SUI) *
          </label>
          <input
            id="price"
            type="number"
            step="0.0001"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            disabled={isPending}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
            placeholder="0.0"
          />
        </div>
        <button
          type="submit"
          disabled={isPending || !selectedNFT || !price || parseFloat(price) <= 0}
          className="w-full rounded-md bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Listing...' : 'List NFT'}
        </button>
      </form>
    </div>
  );
}

