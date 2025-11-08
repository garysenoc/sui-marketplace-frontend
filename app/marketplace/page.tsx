import { Nav } from '@/components/nav';
import { Marketplace } from '@/components/marketplace';
import { ListNFT } from '@/components/list-nft';
import { ActivityFeed } from '@/components/activity-feed';

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Marketplace</h1>
        </div>
        <div className="mb-8">
          <ListNFT />
        </div>
        
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Marketplace - Listings with Search/Filter */}
          <div className="lg:col-span-2">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">Available Listings</h2>
            <Marketplace />
          </div>
          
          {/* Activity Feed Sidebar */}
          <div className="lg:col-span-1">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">Recent Sales</h2>
            <ActivityFeed />
          </div>
        </div>
      </main>
    </div>
  );
}

