'use client';

import { useOwnedNFTs } from '@/hooks/use-nfts';
import { NFTCard } from './nft-card';
import { useState } from 'react';

interface NFTListProps {
  onNFTClick?: (objectId: string) => void;
}

export function NFTList({ onNFTClick }: NFTListProps) {
  const { data, isLoading, error } = useOwnedNFTs();
  const [selectedNFT, setSelectedNFT] = useState<string | null>(null);

  const handleClick = (objectId: string) => {
    setSelectedNFT(objectId);
    onNFTClick?.(objectId);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
            <div className="h-48 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <p className="text-sm text-red-600 dark:text-red-400">
          Error loading NFTs: {error.message}
        </p>
      </div>
    );
  }

  const nfts = data?.data || [];

  if (nfts.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400">You don't own any NFTs yet.</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
          Mint your first NFT to get started!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {nfts.map((nft) => {
        const objectId = nft.data?.objectId || '';
        if (!objectId) return null;
        return (
          <NFTCard
            key={objectId}
            objectId={objectId}
            onClick={() => handleClick(objectId)}
          />
        );
      })}
    </div>
  );
}

