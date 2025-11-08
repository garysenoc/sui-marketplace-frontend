'use client';

import { useState } from 'react';
import { useNFT } from '@/hooks/use-nfts';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONFIG } from '@/lib/config';
import { formatAddress } from '@/lib/utils';
import toast from 'react-hot-toast';

interface NFTDetailProps {
  objectId: string;
  onClose?: () => void;
  onBurn?: () => void; // Callback after successful burn
}

export function NFTDetail({ objectId, onClose, onBurn }: NFTDetailProps) {
  const { data, isLoading, error, refetch } = useNFT(objectId);
  const account = useCurrentAccount();
  const { mutate: signAndExecute, isPending: isBurning } = useSignAndExecuteTransaction();
  const [showBurnConfirm, setShowBurnConfirm] = useState(false);
  
  // Auto-refresh ownership data periodically to catch ownership changes (e.g., after purchase)
  // This ensures the burn button appears if you become the owner

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-gray-900">
        <div className="animate-pulse space-y-4">
          <div className="h-96 w-full rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-8 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <p className="text-sm text-red-600 dark:text-red-400">Failed to load NFT details</p>
        {onClose && (
          <button
            onClick={onClose}
            className="mt-4 rounded-md bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
          >
            Close
          </button>
        )}
      </div>
    );
  }

  const content = data.data.content;
  const owner = data.data.owner;
  
  // Check if NFT is owned by current user
  // Normalize addresses for comparison (case-insensitive)
  const normalizeAddress = (addr: string) => addr?.toLowerCase().trim() || '';
  const currentAddress = account?.address ? normalizeAddress(account.address) : '';
  
  // Extract owner address - owner can be string or object
  let ownerAddress: string | null = null;
  if (owner) {
    if (typeof owner === 'string') {
      ownerAddress = normalizeAddress(owner);
    } else if (typeof owner === 'object' && owner !== null && 'AddressOwner' in owner) {
      ownerAddress = normalizeAddress(owner.AddressOwner);
    }
  }
  
  const isOwner = currentAddress && ownerAddress && currentAddress === ownerAddress;
  
  // Debug logging
  console.log('NFT Detail Debug:', {
    accountAddress: account?.address,
    currentAddress,
    owner,
    ownerAddress,
    isOwner,
    hasAccount: !!account,
    hasOwner: !!owner,
  });

  const handleBurn = () => {
    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    if (!account) {
      toast.error('Please connect your wallet first');
      return;
    }

    const tx = new Transaction();
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.NFT}::burn_nft`,
      arguments: [
        tx.object(objectId),
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: (result) => {
          toast.success(`NFT burned successfully! Digest: ${result.digest.slice(0, 8)}...`);
          setShowBurnConfirm(false);
          onBurn?.(); // Callback to refresh NFT list
          onClose?.(); // Close detail view
        },
        onError: (error) => {
          const errorMessage = error.message || String(error);
          if (errorMessage.includes('ZKLogin expired') || errorMessage.includes('Signature is not valid')) {
            toast.error(
              'Your wallet session has expired. Please disconnect and reconnect your wallet to refresh your signature.',
              { duration: 6000 }
            );
          } else {
            console.error('Burn error:', error);
            toast.error(`Failed to burn NFT: ${errorMessage}`, { duration: 8000 });
          }
        },
      }
    );
  };

  if (content && 'fields' in content) {
    const fields = content.fields as Record<string, any>;
    const name = fields.name || 'Unnamed NFT';
    const description = fields.description || '';
    const imageUrl = fields.image_url || fields.url || '';

    return (
      <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {onClose && (
          <div className="flex justify-end p-4">
            <button
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              ✕ Close
            </button>
          </div>
        )}
        <div className="p-6">
          <div className="mb-6 flex flex-col gap-6 md:flex-row">
            <div className="flex-shrink-0">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name}
                  className="h-96 w-full rounded-lg object-cover md:w-96"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-image.svg';
                  }}
                />
              ) : (
                <div className="flex h-96 w-full items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 md:w-96">
                  <span className="text-gray-400">No Image</span>
                </div>
              )}
            </div>
            <div className="flex-1">
              <h2 className="mb-4 text-3xl font-bold text-gray-900 dark:text-gray-100">
                {name}
              </h2>
              {description && (
                <p className="mb-6 text-gray-600 dark:text-gray-400">{description}</p>
              )}
              <div className="space-y-2 mb-6">
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Object ID:
                  </span>
                  <p className="font-mono text-sm text-gray-900 dark:text-gray-100">
                    {objectId}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Short ID:
                  </span>
                  <p className="font-mono text-sm text-gray-900 dark:text-gray-100">
                    {formatAddress(objectId)}
                  </p>
                </div>
                {owner && (
                  <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Owner:
                    </span>
                    <p className="font-mono text-sm text-gray-900 dark:text-gray-100">
                      {typeof owner === 'string' 
                        ? formatAddress(owner)
                        : typeof owner === 'object' && owner !== null && 'AddressOwner' in owner
                        ? formatAddress(owner.AddressOwner)
                        : 'Shared'}
                    </p>
                  </div>
                )}
              </div>
              
              {/* Debug Info - Temporary */}
              {account && (
                <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                  <p><strong>Debug:</strong></p>
                  <p>Your Address: {formatAddress(currentAddress)}</p>
                  <p>Owner Address: {ownerAddress ? formatAddress(ownerAddress) : 'Unknown'}</p>
                  <p>Is Owner: {isOwner ? '✅ Yes' : '❌ No'}</p>
                  {owner && (
                    <p>Raw Owner: {typeof owner === 'string' ? owner : typeof owner === 'object' && owner !== null && 'AddressOwner' in owner ? owner.AddressOwner : JSON.stringify(owner)}</p>
                  )}
                </div>
              )}
              
              {/* Burn NFT Button - Only show if owned by current user */}
              {isOwner ? (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setShowBurnConfirm(true)}
                    disabled={isBurning}
                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isBurning ? 'Burning...' : '🔥 Burn NFT'}
                  </button>
                  <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                    ⚠️ Warning: Burning an NFT permanently deletes it. This action cannot be undone.
                  </p>
                </div>
              ) : account && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {!ownerAddress 
                      ? 'Unable to determine NFT owner. Burn button not available.'
                      : 'You do not own this NFT. Only the owner can burn it.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Burn Confirmation Dialog */}
        {showBurnConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="rounded-lg border border-red-200 bg-white p-6 dark:border-red-800 dark:bg-gray-900 max-w-md w-full mx-4">
              <h3 className="text-lg font-bold text-red-600 dark:text-red-400 mb-4">
                ⚠️ Confirm Burn NFT
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                Are you sure you want to burn this NFT?
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {name}
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mb-6">
                This action is <strong>permanent and cannot be undone</strong>. The NFT will be permanently deleted from the blockchain.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBurnConfirm(false)}
                  disabled={isBurning}
                  className="flex-1 rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBurn}
                  disabled={isBurning}
                  className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isBurning ? 'Burning...' : 'Yes, Burn NFT'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}

