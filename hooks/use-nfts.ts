'use client';

import { useSuiClientQuery } from '@mysten/dapp-kit';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { CONFIG } from '@/lib/config';

export function useOwnedNFTs() {
  const account = useCurrentAccount();

  return useSuiClientQuery(
    'getOwnedObjects',
    {
      owner: account?.address || '',
      filter: {
        StructType: CONFIG.TYPES.NFT,
      },
      options: {
        showContent: true,
        showType: true,
      },
    },
    {
      enabled: !!account?.address && !!CONFIG.TYPES.NFT,
      refetchInterval: 10000,
    }
  );
}

export function useNFT(objectId: string) {
  return useSuiClientQuery(
    'getObject',
    {
      id: objectId,
      options: {
        showContent: true,
        showType: true,
        showOwner: true, // Explicitly request owner information
      },
    },
    {
      enabled: !!objectId,
      refetchInterval: 5000, // Auto-refresh every 5 seconds to catch ownership changes
    }
  );
}

