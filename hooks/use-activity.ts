'use client';

import { useSuiClient } from '@mysten/dapp-kit';
import { CONFIG } from '@/lib/config';
import { useQuery } from '@tanstack/react-query';

export interface SaleActivity {
  nftId: string;
  listingId: string;
  buyer: string;
  seller: string;
  price: string; // in MIST
  timestamp: number;
  transactionDigest: string;
}

export function useActivityFeed(limit: number = 20) {
  const client = useSuiClient();
  
  return useQuery({
    queryKey: ['activity', 'sales', CONFIG.PACKAGE_ID, limit],
    queryFn: async () => {
      if (!CONFIG.PACKAGE_ID) {
        return [];
      }
      
      try {
        // Query PurchaseNFTEvent events
        const events = await client.queryEvents({
          query: {
            MoveEventType: `${CONFIG.PACKAGE_ID}::nft_marketplace::PurchaseNFTEvent`,
          },
          limit,
          order: 'descending',
        });
        
        if (!events.data || events.data.length === 0) {
          return [];
        }
        
        // Parse events into SaleActivity format
        const activities: SaleActivity[] = events.data.map((event: any) => {
          const parsedJson = typeof event.parsedJson === 'string' 
            ? JSON.parse(event.parsedJson) 
            : event.parsedJson;
          
          return {
            nftId: parsedJson?.nft_id || '',
            listingId: parsedJson?.listing_id || '',
            buyer: parsedJson?.buyer || '',
            seller: parsedJson?.seller || '',
            price: parsedJson?.price?.toString() || '0',
            timestamp: event.timestampMs ? parseInt(event.timestampMs) : Date.now(),
            transactionDigest: event.id?.txDigest || '',
          };
        });
        
        return activities;
      } catch (error) {
        console.error('Error querying activity feed:', error);
        return [];
      }
    },
    enabled: !!CONFIG.PACKAGE_ID,
    refetchInterval: 15000, // Refresh every 15 seconds
  });
}

