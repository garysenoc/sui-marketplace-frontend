'use client';

import { useActivityFeed } from '@/hooks/use-activity';
import { formatAddress, formatSuiAmount } from '@/lib/utils';
import { useNFT } from '@/hooks/use-nfts';
import Link from 'next/link';

interface ActivityItemProps {
  activity: {
    nftId: string;
    listingId: string;
    buyer: string;
    seller: string;
    price: string;
    timestamp: number;
    transactionDigest: string;
  };
}

function ActivityItem({ activity }: ActivityItemProps) {
  const { data: nftData } = useNFT(activity.nftId);
  
  let nftName = activity.nftId.slice(0, 8) + '...';
  let imageUrl = '';
  
  if (nftData?.data?.content && 'fields' in nftData.data.content) {
    const fields = nftData.data.content.fields as Record<string, any>;
    nftName = fields.name || nftName;
    imageUrl = fields.url || fields.image_url || '';
  }
  
  const date = new Date(activity.timestamp);
  const timeAgo = getTimeAgo(date);
  
  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={nftName}
          className="h-16 w-16 rounded object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : (
        <div className="flex h-16 w-16 items-center justify-center rounded bg-gray-100 dark:bg-gray-800">
          <span className="text-xs text-gray-400">NFT</span>
        </div>
      )}
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
          <span className="font-semibold">{nftName}</span> sold
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Seller: {formatAddress(activity.seller)} → Buyer: {formatAddress(activity.buyer)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {timeAgo}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-green-600 dark:text-green-400">
          {formatSuiAmount(activity.price)} SUI
        </p>
        {activity.transactionDigest && (
          <Link
            href={`https://suiscan.xyz/testnet/tx/${activity.transactionDigest}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline dark:text-blue-400"
          >
            View TX
          </Link>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export function ActivityFeed() {
  const { data: activities, isLoading, error } = useActivityFeed(20);
  
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 w-full animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
        <p className="text-sm text-red-600 dark:text-red-400">
          Error loading activity: {error instanceof Error ? error.message : String(error)}
        </p>
      </div>
    );
  }
  
  if (!activities || activities.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400">No recent sales</p>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
          Sales will appear here once NFTs are purchased
        </p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {activities.map((activity, index) => (
        <ActivityItem key={`${activity.transactionDigest}-${index}`} activity={activity} />
      ))}
    </div>
  );
}

