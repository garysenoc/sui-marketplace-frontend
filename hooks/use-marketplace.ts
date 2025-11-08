'use client';

import { useSuiClientQuery, useSuiClient } from '@mysten/dapp-kit';
import { CONFIG } from '@/lib/config';
import { useQuery } from '@tanstack/react-query';

export function useListings(page: number = 0, pageSize: number = 10) {
  const client = useSuiClient();
  
  return useQuery({
    queryKey: ['listings', CONFIG.TYPES.LISTING, page, pageSize],
    queryFn: async () => {
      if (!CONFIG.TYPES.LISTING) {
        console.warn('LISTING_TYPE not configured');
        return null;
      }
      
      try {
        console.log('Querying listings with type:', CONFIG.TYPES.LISTING);
        
        // Query events for ListNFTEvent to find all listing IDs
        // Then fetch each listing object
        const events = await client.queryEvents({
          query: {
            MoveEventType: `${CONFIG.PACKAGE_ID}::nft_marketplace::ListNFTEvent`,
          },
          limit: 100,
          order: 'descending',
        });
        
        console.log('Found listing events:', events.data?.length || 0);
        
        if (!events.data || events.data.length === 0) {
          return { data: [], hasNextPage: false, nextCursor: null };
        }
        
        // Extract listing IDs from events
        const listingIds = events.data
          .map((event: any) => {
            const parsedJson = typeof event.parsedJson === 'string' 
              ? JSON.parse(event.parsedJson) 
              : event.parsedJson;
            return parsedJson?.listing_id;
          })
          .filter((id: string) => id); // Remove any undefined/null values
        
        console.log('Extracted listing IDs:', listingIds);
        
        if (listingIds.length === 0) {
          return { data: [], hasNextPage: false, nextCursor: null };
        }
        
        // Fetch all listing objects
        const listingObjects = await Promise.all(
          listingIds.map((id: string) =>
            client.getObject({
              id,
              options: {
                showContent: true,
                showType: true,
                showOwner: true,
              },
            })
          )
        );
        
        // Filter out null results and format as SuiObjectResponse
        const validListings = listingObjects
          .filter((obj: any) => obj && obj.data)
          .map((obj: any) => ({
            data: obj.data,
          }));
        
        console.log('Found valid listings:', validListings.length);
        
        return {
          data: validListings,
          hasNextPage: events.hasNextPage || false,
          nextCursor: events.nextCursor || null,
        };
      } catch (error) {
        console.error('Error querying listings:', error);
        throw error;
      }
    },
    enabled: !!CONFIG.TYPES.LISTING && !!CONFIG.PACKAGE_ID,
    refetchInterval: 10000,
  });
}

export function useMarketplaceInfo() {
  return useSuiClientQuery(
    'getObject',
    {
      id: CONFIG.TYPES.MARKETPLACE, // This should be the marketplace object ID
      options: {
        showContent: true,
      },
    },
    {
      enabled: !!CONFIG.TYPES.MARKETPLACE,
      refetchInterval: 15000,
    }
  );
}

