'use client';

import { useNFT } from '@/hooks/use-nfts';
import { formatAddress } from '@/lib/utils';

interface NFTCardProps {
  objectId: string;
  onClick?: () => void;
}

export function NFTCard({ objectId, onClick }: NFTCardProps) {
  const { data, isLoading, error } = useNFT(objectId);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <div className="h-48 w-full animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="mt-4 space-y-2">
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <p className="text-sm text-red-600 dark:text-red-400">Failed to load NFT</p>
      </div>
    );
  }

  const content = data.data.content;
  if (content && 'fields' in content) {
    const fields = content.fields as Record<string, any>;
    const name = fields.name || 'Unnamed NFT';
    const description = fields.description || '';
    const imageUrl = fields.image_url || fields.url || '';

    return (
      <div
        className="cursor-pointer rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
        onClick={onClick}
      >
        <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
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
        <div className="p-4">
          <h3 className="truncate text-lg font-semibold text-gray-900 dark:text-gray-100">
            {name}
          </h3>
          {description && (
            <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
            {formatAddress(objectId)}
          </p>
        </div>
      </div>
    );
  }

  return null;
}

