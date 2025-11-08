'use client';

import { useState, useRef } from 'react';
import { useSignAndExecuteTransaction, useDisconnectWallet, useConnectWallet, useWallets, useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONFIG } from '@/lib/config';
import toast from 'react-hot-toast';

export function MintNFT() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mintedNftId, setMintedNftId] = useState<string | null>(null);
  const retryCountRef = useRef(0);
  const pendingMintRef = useRef<{ name: string; description: string; imageUrl: string } | null>(null);
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: connect } = useConnectWallet();
  const wallets = useWallets();
  const account = useCurrentAccount();
  const suiClient = useSuiClient();

  const executeMint = (mintName: string, mintDescription: string, mintImageUrl: string) => {
    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    try {
    const tx = new Transaction();
      const target = `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.NFT}::${CONFIG.FUNCTIONS.MINT}`;
      
      console.log('Minting NFT with:', { target, mintName, mintDescription, mintImageUrl });
      
    tx.moveCall({
        target: target,
      arguments: [
          tx.pure.string(mintName),
          tx.pure.string(mintDescription || ''),
          tx.pure.string(mintImageUrl || ''),
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: async (result) => {
            console.log('Mint successful:', result);
            
            // Wait for transaction and extract the created NFT object ID
            try {
              const { effects } = await suiClient.waitForTransaction({
                digest: result.digest,
                options: {
                  showEffects: true,
                  showObjectChanges: true,
                },
              });

              // Find the created NFT object
              const createdNft = effects?.created?.find((obj: any) => 
                obj.reference?.objectId && 
                obj.owner?.AddressOwner === account?.address
              ) || effects?.objectChanges?.find((change: any) => 
                change.type === 'created' && 
                change.objectType?.includes('DevNetNFT')
              );

              if (createdNft?.reference?.objectId || createdNft?.objectId) {
                const nftId = createdNft.reference?.objectId || createdNft.objectId;
                setMintedNftId(nftId);
                toast.success(
                  `NFT minted successfully! Object ID: ${nftId.slice(0, 8)}...`,
                  { duration: 8000 }
                );
              } else {
                toast.success(`NFT minted successfully! Digest: ${result.digest}`);
              }
            } catch (error) {
              console.error('Error waiting for transaction:', error);
              toast.success(`NFT minted successfully! Digest: ${result.digest}`);
            }
            
            setName('');
            setDescription('');
            setImageUrl('');
            setIsRefreshing(false);
            retryCountRef.current = 0;
            pendingMintRef.current = null;
        },
        onError: (error) => {
            console.error('Mint error:', error);
            const errorMessage = error.message || String(error);
            const errorString = String(error);
            
            // Check for ZKLogin expiration - be more thorough in detection
            const isZkLoginExpired = 
              errorMessage.includes('ZKLogin expired') || 
              errorMessage.includes('ZKLogin') && errorMessage.includes('expired') ||
              errorMessage.includes('Signature is not valid') || 
              (errorMessage.includes('expired') && errorMessage.includes('epoch')) ||
              errorString.includes('ZKLogin expired') ||
              errorString.includes('expired at epoch');
            
            if (isZkLoginExpired) {
              console.log('ZKLogin expiration detected, refreshing session...');
              
              // Prevent infinite retry loops
              if (retryCountRef.current >= 2) {
                setIsRefreshing(false);
                retryCountRef.current = 0;
                toast.error(
                  'Failed to refresh session after multiple attempts. Please manually click "Refresh Session" button.',
                  { duration: 10000 }
                );
                return;
              }
              
              // Store the mint data for retry
              pendingMintRef.current = { name: mintName, description: mintDescription, imageUrl: mintImageUrl };
              
              // Only refresh if not already refreshing
              if (!isRefreshing) {
                retryCountRef.current++;
                setIsRefreshing(true);
                toast.info('ZKLogin session expired. Refreshing session...', { duration: 4000 });
                
                // Note: We don't clear localStorage here to preserve wallet connection
                // The disconnect/reconnect will handle getting a fresh signature
                
                // Disconnect
                disconnect(undefined, {
                  onSuccess: () => {
                    console.log('Disconnected, waiting before reconnect...');
                    // Wait a bit longer to ensure disconnect is complete
                    setTimeout(() => {
                      if (wallets.length > 0) {
                        console.log('Reconnecting wallet...');
                        connect({ wallet: wallets[0] }, {
                          onSuccess: () => {
                            console.log('Reconnected successfully, waiting for account...');
                            // Wait for account to be available before retrying
                            let attempts = 0;
                            const maxAttempts = 20; // 10 seconds total (20 * 500ms)
                            const checkAccount = setInterval(() => {
                              attempts++;
                              // Check if wallet is connected by checking localStorage or window
                              const walletData = typeof window !== 'undefined' ? localStorage.getItem('sui-wallet-kit') : null;
                              
                              if (account || walletData) {
                                clearInterval(checkAccount);
                                console.log('Account available, retrying mint...');
                                toast.success('Session refreshed! Retrying mint...', { duration: 3000 });
                                // Retry the mint after session refresh - give it more time for the account to be ready
                                setTimeout(() => {
                                  if (pendingMintRef.current) {
                                    console.log('Executing retry mint...');
                                    executeMint(
                                      pendingMintRef.current.name,
                                      pendingMintRef.current.description,
                                      pendingMintRef.current.imageUrl
                                    );
                                    pendingMintRef.current = null;
                                  }
                                }, 2000);
                              } else if (attempts >= maxAttempts) {
                                clearInterval(checkAccount);
                                setIsRefreshing(false);
                                retryCountRef.current = 0;
                                toast.error('Timeout waiting for wallet connection. Please try again.', { duration: 8000 });
                              }
                            }, 500);
                          },
                          onError: (connectError) => {
                            console.error('Connection error:', connectError);
                            setIsRefreshing(false);
                            retryCountRef.current = 0;
                            toast.error(
                              'Failed to refresh session. Please click "Refresh Session" button manually and try again.',
                              { duration: 8000 }
                            );
                          },
                        });
                      } else {
                        setIsRefreshing(false);
                        retryCountRef.current = 0;
                        toast.error(
                          'No wallet available. Please install a Sui wallet and reconnect.',
                          { duration: 8000 }
                        );
                      }
                    }, 1000);
                  },
                  onError: (disconnectError) => {
                    console.error('Disconnect error:', disconnectError);
                    setIsRefreshing(false);
                    retryCountRef.current = 0;
                    toast.error(
                      'Failed to disconnect. Please try clicking "Refresh Session" button manually.',
                      { duration: 8000 }
                    );
                  },
                });
              }
            } else {
              setIsRefreshing(false);
              retryCountRef.current = 0;
              console.error('Mint failed with error:', errorMessage);
              toast.error(`Failed to mint NFT: ${errorMessage}`);
            }
        },
      }
    );
    } catch (error) {
      console.error('Transaction build error:', error);
      setIsRefreshing(false);
      toast.error(`Failed to create transaction: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!account) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }

    if (isRefreshing) {
      toast.info('Session is being refreshed. Please wait...');
      return;
    }

    executeMint(name, description, imageUrl);
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Mint NFT</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Name *
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={isPending}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
            placeholder="Enter NFT name"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isPending}
            rows={4}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
            placeholder="Enter NFT description"
          />
        </div>
        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Image URL
          </label>
          <input
            id="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            disabled={isPending}
            className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
            placeholder="https://example.com/image.png"
          />
        </div>
        <button
          type="submit"
          disabled={isPending || isRefreshing || !name.trim()}
          className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isRefreshing ? 'Refreshing Session...' : isPending ? 'Minting...' : 'Mint NFT'}
        </button>
        {mintedNftId && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
            <p className="text-sm font-semibold text-green-800 dark:text-green-200">
              NFT Minted Successfully!
            </p>
            <p className="mt-2 text-xs font-mono text-green-700 dark:text-green-300 break-all">
              Object ID: {mintedNftId}
            </p>
            <button
              onClick={() => setMintedNftId(null)}
              className="mt-2 text-xs text-green-600 dark:text-green-400 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

