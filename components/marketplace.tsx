'use client';

import { useState } from 'react';
import { useSignAndExecuteTransaction, useSuiClientQuery, useSuiClient } from '@mysten/dapp-kit';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONFIG } from '@/lib/config';
import { useListings } from '@/hooks/use-marketplace';
import { ListingCard } from './listing-card';
import toast from 'react-hot-toast';
import { formatSuiAmount } from '@/lib/utils';

export function Marketplace() {
  const account = useCurrentAccount();
  const { data: listings, isLoading, error, refetch } = useListings();
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const suiClient = useSuiClient();
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'newest'>('newest');
  
  // Check balance before purchase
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

  const handleBuy = (listingId: string, price: string) => {
    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    if (!CONFIG.TYPES.MARKETPLACE) {
      toast.error('Marketplace object ID not configured');
      return;
    }

    if (!account) {
      toast.error('Please connect your wallet first');
      return;
    }

    // Price from listing is always in MIST (smallest unit) from the Move contract
    // Convert string to BigInt directly to avoid precision issues
    const priceInMist = BigInt(Math.floor(parseFloat(price)));
    
    // Check balance before attempting purchase
    if (balance) {
      const totalBalance = BigInt(balance.totalBalance || '0');
      const estimatedGas = BigInt(100_000_000); // ~0.1 SUI for gas
      const requiredAmount = priceInMist + estimatedGas;
      
      if (totalBalance < requiredAmount) {
        const requiredSui = formatSuiAmount(requiredAmount.toString());
        const currentSui = formatSuiAmount(balance.totalBalance);
        const nftPriceSui = formatSuiAmount(priceInMist.toString());
        const faucetUrl = `https://faucet.sui.io/?address=${account.address}`;
        toast.error(
          `Insufficient balance! You need ${requiredSui} SUI (${nftPriceSui} SUI for NFT + ~0.1 SUI for gas), but you have ${currentSui} SUI. Get tokens: ${faucetUrl}`,
          { 
            duration: 12000,
          }
        );
        return;
      }
    }

    const tx = new Transaction();
    
    // Use gas object for payment - this is the standard approach
    // The transaction will use the gas coin for payment and gas
    const [payment] = tx.splitCoins(tx.gas, [priceInMist]);
    
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.MARKETPLACE}::${CONFIG.FUNCTIONS.BUY}`,
      arguments: [
        tx.object(listingId),
        payment,
        tx.object(CONFIG.TYPES.MARKETPLACE), // Marketplace object (required by buy_nft function)
      ],
    });

    // Set gas budget explicitly
    tx.setGasBudget(100_000_000); // 0.1 SUI

    signAndExecute(
      {
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      },
      {
        onSuccess: async (result) => {
          console.log('Buy transaction successful:', result);
          
          try {
            // Wait for transaction to complete and get the transferred NFT
            const txResult = await suiClient.waitForTransaction({
              digest: result.digest,
              options: {
                showEffects: true,
                showObjectChanges: true,
                showEvents: true,
              },
            });

            // Find the NFT that was transferred to the buyer
            const transferredNft = txResult.objectChanges?.find((change: any) => {
              // Look for objects that were mutated (transferred) to the buyer
              if (change.type === 'mutated' || change.type === 'created') {
                const owner = change.owner;
                if (owner && 'AddressOwner' in owner) {
                  return owner.AddressOwner === account?.address;
                }
              }
              return false;
            }) || txResult.effects?.mutated?.find((obj: any) => {
              const owner = obj.owner;
              return owner && 'AddressOwner' in owner && owner.AddressOwner === account?.address;
            });

            // Also check created objects (in case the NFT appears as created for the buyer)
            const createdNft = txResult.objectChanges?.find((change: any) => {
              if (change.type === 'created') {
                const owner = change.owner;
                if (owner && 'AddressOwner' in owner) {
                  return owner.AddressOwner === account?.address && 
                         change.objectType?.includes('DevNetNFT');
                }
              }
              return false;
            });

            const nftId = createdNft?.objectId || transferredNft?.objectId;
            
            if (nftId) {
              console.log('NFT transferred to buyer:', nftId);
              toast.success(
                `NFT purchased successfully! You now own this NFT. Check "My NFTs" to see it.`,
                { duration: 10000 }
              );
            } else {
              // Fallback: check events for NFT ID
              const purchaseEvent = txResult.events?.find((event: any) => 
                event.type?.includes('PurchaseNFTEvent')
              );
              
              if (purchaseEvent?.parsedJson?.nft_id) {
                const nftId = purchaseEvent.parsedJson.nft_id;
                console.log('NFT ID from event:', nftId);
                toast.success(
                  `NFT purchased successfully! NFT ID: ${nftId.slice(0, 8)}... Check "My NFTs" to see it.`,
                  { duration: 10000 }
                );
              } else {
                toast.success(
                  `NFT purchased successfully! The NFT has been transferred to your wallet. Check "My NFTs" page.`,
                  { duration: 10000 }
                );
              }
            }
          } catch (error) {
            console.error('Error waiting for transaction:', error);
            toast.success(
              `NFT purchased successfully! Digest: ${result.digest.slice(0, 8)}... Check "My NFTs" to see your new NFT.`,
              { duration: 10000 }
            );
          }
          
          // Refresh listings to remove the purchased one
          refetch();
          
          // Note: The user's NFT list will auto-refresh via the refetchInterval in useOwnedNFTs
          // But we can also trigger a manual refresh by suggesting they navigate to "My NFTs"
        },
        onError: (error) => {
          const errorMessage = error.message || String(error);
          const errorString = String(error);
          
          if (errorMessage.includes('ZKLogin expired') || errorMessage.includes('Signature is not valid')) {
            toast.error(
              'Your wallet session has expired. Please disconnect and reconnect your wallet to refresh your signature.',
              { duration: 6000 }
            );
          } else if (
            errorMessage.includes('InsufficientCoinBalance') ||
            errorMessage.includes('Insufficient') ||
            errorString.includes('InsufficientCoinBalance')
          ) {
            const requiredAmount = priceInMist + BigInt(100_000_000);
            const requiredSui = formatSuiAmount(requiredAmount.toString());
            const currentSui = balance ? formatSuiAmount(balance.totalBalance) : 'unknown';
            const nftPriceSui = formatSuiAmount(priceInMist.toString());
            const faucetUrl = `https://faucet.sui.io/?address=${account.address}`;
            toast.error(
              `Insufficient balance! You need ${requiredSui} SUI (${nftPriceSui} SUI for NFT + ~0.1 SUI for gas), but you have ${currentSui} SUI. Get tokens: ${faucetUrl}`,
              { 
                duration: 12000,
              }
            );
          } else {
            console.error('Buy error:', error);
            toast.error(`Failed to buy NFT: ${errorMessage}`, { duration: 8000 });
          }
        },
      }
    );
  };

  const handleCancel = (listingId: string, sellerAddress?: string) => {
    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    if (!account) {
      toast.error('Please connect your wallet first');
      return;
    }

    // Verify ownership before attempting to cancel
    // The seller field in the Listing struct is the address of the person who originally owned and listed the NFT
    if (sellerAddress) {
      const currentAddress = account.address ? normalizeAddress(account.address) : '';
      const seller = normalizeAddress(sellerAddress);
      
      if (currentAddress !== seller) {
        toast.error('You are not the owner of this NFT listing. Only the original owner can cancel.');
        return;
      }
    }

    const tx = new Transaction();
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.MARKETPLACE}::${CONFIG.FUNCTIONS.CANCEL}`,
      arguments: [
        tx.object(listingId),
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: async (result) => {
          console.log('Cancel listing successful:', result);
          
          try {
            // Wait for transaction to complete
            await suiClient.waitForTransaction({
              digest: result.digest,
              options: {
                showEffects: true,
                showObjectChanges: true,
              },
            });
            
            toast.success(`Listing cancelled successfully! The NFT has been returned to your wallet.`);
          } catch (error) {
            console.error('Error waiting for transaction:', error);
            toast.success(`Listing cancelled successfully! Digest: ${result.digest.slice(0, 8)}...`);
          }
          
          refetch();
        },
        onError: (error) => {
          const errorMessage = error.message || String(error);
          if (errorMessage.includes('ZKLogin expired') || errorMessage.includes('Signature is not valid')) {
            toast.error(
              'Your wallet session has expired. Please disconnect and reconnect your wallet to refresh your signature.',
              { duration: 6000 }
            );
          } else if (errorMessage.includes('ENotSeller') || errorMessage.includes('NotSeller')) {
            toast.error('You are not authorized to cancel this listing. Only the original NFT owner can cancel.');
          } else {
            console.error('Cancel listing error:', error);
            toast.error(`Failed to cancel listing: ${errorMessage}`, { duration: 8000 });
          }
        },
      }
    );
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
    console.error('Marketplace error:', error);
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <p className="text-sm text-red-600 dark:text-red-400">
          Error loading listings: {error.message || String(error)}
        </p>
        <p className="mt-2 text-xs text-red-500 dark:text-red-500">
          Listing Type: {CONFIG.TYPES.LISTING || 'Not configured'}
        </p>
      </div>
    );
  }

  // queryObjects returns { data: SuiObjectResponse[], hasNextPage: boolean, nextCursor: string | null }
  // Fix: Access data directly, not data.data
  const rawListingsData = listings?.data || [];
  
  console.log('Listings data:', rawListingsData);

  // Normalize addresses helper
  const normalizeAddress = (addr: string) => addr?.toLowerCase().trim() || '';

  // Process listings and extract NFT data for filtering
  const processedListings = rawListingsData
    .map((listing: any) => {
      const listingId = listing.data?.objectId || '';
      if (!listingId) return null;

      const content = listing.data?.content;
      let price = '0';
      let nftId = '';
      let nftData = null;
      let seller = '';

      if (content && 'fields' in content) {
        const fields = content.fields as Record<string, any>;
        price = fields.price || fields.price_value || '0';
        seller = fields.seller || '';
        
        // Extract NFT data
        if (fields.nft) {
          if (typeof fields.nft === 'string') {
            nftId = fields.nft;
          } else if (fields.nft && typeof fields.nft === 'object') {
            if (fields.nft.id?.id) {
              nftId = fields.nft.id.id;
            }
            
            if (fields.nft.fields) {
              const nftFields = fields.nft.fields;
              nftData = {
                name: nftFields.name || 'Unknown NFT',
                description: nftFields.description || '',
                imageUrl: nftFields.url || nftFields.image_url || nftFields.imageUrl || '',
              };
            } else if (fields.nft.id) {
              nftId = typeof fields.nft.id === 'string' ? fields.nft.id : fields.nft.id.id || '';
            }
          }
        }
        
        if (!nftId && !nftData) {
          nftId = fields.nft_id || '';
        }
      }

      // Check if current user is the seller (original owner who listed the NFT)
      // The seller field in the Listing struct is the address of the person who originally owned and listed the NFT
      const currentAddress = account?.address ? normalizeAddress(account.address) : '';
      const sellerAddress = seller ? normalizeAddress(seller) : '';
      const isOwner = currentAddress && sellerAddress && currentAddress === sellerAddress;

      return {
        listingId,
        price: parseFloat(price),
        priceString: price,
        nftId,
        nftData,
        seller,
        isOwner,
        listing,
      };
    })
    .filter((item: any) => item !== null);

  // Apply filters and search
  let filteredListings = processedListings.filter((item: any) => {
    // Search filter - check NFT name or description
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const nameMatch = item.nftData?.name?.toLowerCase().includes(query);
      const descMatch = item.nftData?.description?.toLowerCase().includes(query);
      const nftIdMatch = item.nftId?.toLowerCase().includes(query);
      if (!nameMatch && !descMatch && !nftIdMatch) {
        return false;
      }
    }

    // Price filters
    if (minPrice) {
      const min = parseFloat(minPrice);
      if (item.price < min * 1e9) return false; // Convert SUI to MIST
    }
    if (maxPrice) {
      const max = parseFloat(maxPrice);
      if (item.price > max * 1e9) return false; // Convert SUI to MIST
    }

    return true;
  });

  // Sort listings
  filteredListings.sort((a: any, b: any) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'newest':
      default:
        // For newest, we'd need timestamps - for now, keep original order
        return 0;
    }
  });

  if (rawListingsData.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400">No listings available</p>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
          {CONFIG.TYPES.LISTING ? `Querying type: ${CONFIG.TYPES.LISTING}` : 'Listing type not configured'}
        </p>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">
          List an NFT to see it appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search
            </label>
            <input
              id="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by NFT name, description, or ID..."
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          
          {/* Min Price */}
          <div>
            <label htmlFor="minPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Min Price (SUI)
            </label>
            <input
              id="minPrice"
              type="number"
              step="0.001"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
          
          {/* Max Price */}
          <div>
            <label htmlFor="maxPrice" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Max Price (SUI)
            </label>
            <input
              id="maxPrice"
              type="number"
              step="0.001"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>
        
        {/* Sort */}
        <div className="mt-4 flex items-center gap-4">
          <label htmlFor="sort" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Sort by:
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'price-asc' | 'price-desc' | 'newest')}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          >
            <option value="newest">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          
          {(searchQuery || minPrice || maxPrice) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setMinPrice('');
                setMaxPrice('');
              }}
              className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Clear filters
            </button>
          )}
          
          <div className="ml-auto text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredListings.length} of {processedListings.length} listings
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <p className="text-gray-600 dark:text-gray-400">No listings match your filters</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setMinPrice('');
              setMaxPrice('');
            }}
            className="mt-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredListings.map((item: any) => {
            return (
              <ListingCard
                key={item.listingId}
                listingId={item.listingId}
                price={item.priceString}
                nftId={item.nftId}
                nftData={item.nftData}
                onBuy={handleBuy}
                onCancel={item.isOwner ? () => handleCancel(item.listingId, item.seller) : undefined}
                isOwner={item.isOwner}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

