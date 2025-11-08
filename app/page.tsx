'use client';

import { useState } from 'react';
import { NFTList } from '@/components/nft-list';
import { NFTDetail } from '@/components/nft-detail';
import { Nav } from '@/components/nav';

export default function Home() {
  const [selectedNFT, setSelectedNFT] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleBurn = () => {
    // Refresh the NFT list after burning
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-gray-100">My NFTs</h1>
        {selectedNFT ? (
          <div>
            <button
              onClick={() => setSelectedNFT(null)}
              className="mb-4 text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              ← Back to list
            </button>
            <NFTDetail 
              key={refreshKey}
              objectId={selectedNFT} 
              onClose={() => setSelectedNFT(null)}
              onBurn={handleBurn}
            />
          </div>
        ) : (
          <NFTList key={refreshKey} onNFTClick={setSelectedNFT} />
        )}
      </main>
    </div>
  );
}
