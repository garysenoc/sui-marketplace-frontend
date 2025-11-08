'use client';

import { formatAddress, formatSuiAmount } from '@/lib/utils';
import { useNFT } from '@/hooks/use-nfts';

interface ListingCardProps {
  listingId: string;
  price: string | number;
  nftId?: string;
  nftData?: {
    name?: string;
    description?: string;
    imageUrl?: string;
  } | null;
  onBuy?: (listingId: string, price: string) => void;
  onCancel?: (listingId: string) => void;
  isOwner?: boolean;
}

export function ListingCard({ listingId, price, nftId, nftData, onBuy, onCancel, isOwner }: ListingCardProps) {
  const { data: fetchedNftData } = useNFT(nftId || '');

  // Use provided nftData first, then fallback to fetched data
  let name = 'Unknown NFT';
  let description = '';
  let imageUrl = '';

  if (nftData) {
    // Use NFT data extracted from listing
    name = nftData.name || name;
    description = nftData.description || '';
    imageUrl = nftData.imageUrl || '';
  } else if (fetchedNftData?.data?.content && 'fields' in fetchedNftData.data.content) {
    // Fallback to fetching NFT data
    const fields = fetchedNftData.data.content.fields as Record<string, any>;
    name = fields.name || name;
    description = fields.description || '';
    imageUrl = fields.image_url || fields.url || '';
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="relative h-48 w-full overflow-hidden rounded-lg">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder-image.svg';
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-100 dark:bg-gray-800">
            <span className="text-gray-400">No Image</span>
          </div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-100">
          {name}
        </h3>
        {description && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
            {description}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Price</p>
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {formatSuiAmount(price)} SUI
            </p>
          </div>
          {isOwner && onCancel ? (
            <button
              onClick={() => onCancel(listingId)}
              className="rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors"
            >
              Cancel
            </button>
          ) : onBuy ? (
            <button
              onClick={() => onBuy(listingId, price.toString())}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Buy
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
          Listing: {formatAddress(listingId)}
        </p>
      </div>
    </div>
  );
}

