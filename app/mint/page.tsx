import { Nav } from '@/components/nav';
import { MintNFT } from '@/components/mint-nft';

export default function MintPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black">
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <MintNFT />
      </main>
    </div>
  );
}

