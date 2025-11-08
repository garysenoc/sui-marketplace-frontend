'use client';

import { useState } from 'react';
import { useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONFIG } from '@/lib/config';
import { useMarketplaceInfo } from '@/hooks/use-marketplace';
import { formatSuiAmount } from '@/lib/utils';
import toast from 'react-hot-toast';

export function Admin() {
  const account = useCurrentAccount();
  const { data: marketplaceData, isLoading, refetch } = useMarketplaceInfo();
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();
  const [recipientAddress, setRecipientAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  // Normalize addresses for comparison (Sui addresses are case-insensitive)
  const normalizeAddress = (addr: string) => addr?.toLowerCase().trim() || '';
  const currentAddress = account?.address ? normalizeAddress(account.address) : '';
  const adminAddress = CONFIG.ADMIN_ADDRESS ? normalizeAddress(CONFIG.ADMIN_ADDRESS) : '';
  const isAdmin = currentAddress && adminAddress && currentAddress === adminAddress;

  if (!isAdmin) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6 dark:border-yellow-800 dark:bg-yellow-900/20">
        <div className="space-y-4">
          <p className="text-yellow-800 dark:text-yellow-200 font-semibold">
            You are not authorized to access admin functions. Only the contract owner can access this page.
          </p>
          {account?.address && (
            <div className="mt-4 space-y-2 text-sm">
              <div>
                <span className="font-medium text-yellow-900 dark:text-yellow-100">Your Address:</span>
                <p className="font-mono text-xs text-yellow-700 dark:text-yellow-300 break-all">{account.address}</p>
              </div>
              {CONFIG.ADMIN_ADDRESS ? (
                <div>
                  <span className="font-medium text-yellow-900 dark:text-yellow-100">Admin Address (from config):</span>
                  <p className="font-mono text-xs text-yellow-700 dark:text-yellow-300 break-all">{CONFIG.ADMIN_ADDRESS}</p>
                </div>
              ) : (
                <p className="text-yellow-700 dark:text-yellow-300">
                  ⚠️ NEXT_PUBLIC_ADMIN_ADDRESS is not set in your .env.local file
                </p>
              )}
              <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                Make sure your connected wallet address matches the admin address in your .env.local file.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fee percent is hardcoded to 2% in the Move contract (see purchase_nft function)
  const feePercent = '2';
  let accumulatedFees = '0';

  if (marketplaceData?.data?.content && 'fields' in marketplaceData.data.content) {
    const fields = marketplaceData.data.content.fields as Record<string, any>;
    
    // The Marketplace struct has: id, balance
    // The balance field contains the accumulated fees
    // Check different possible field names for balance
    const balanceValue = fields.balance || fields.balance_value || fields.value || '0';
    
    // Balance might be a nested object or a direct value
    if (typeof balanceValue === 'object' && balanceValue !== null) {
      // If it's an object, try to extract the value
      accumulatedFees = balanceValue.value || balanceValue.amount || balanceValue || '0';
    } else {
      accumulatedFees = balanceValue.toString();
    }
    
    console.log('Marketplace fields:', fields);
    console.log('Extracted balance/accumulatedFees:', accumulatedFees);
  }

  const handleWithdraw = () => {
    if (!CONFIG.PACKAGE_ID) {
      toast.error('Package ID not configured');
      return;
    }

    if (!recipientAddress.trim()) {
      toast.error('Recipient address is required');
      return;
    }

    if (!withdrawAmount.trim()) {
      toast.error('Withdrawal amount is required');
      return;
    }

    const amountValue = parseFloat(withdrawAmount);
    if (amountValue <= 0) {
      toast.error('Withdrawal amount must be greater than 0');
      return;
    }

    // Convert SUI to MIST (1 SUI = 1e9 MIST)
    const amountInMist = BigInt(Math.floor(amountValue * 1e9));

    // Check if we have enough accumulated fees
    const currentBalance = BigInt(accumulatedFees || '0');
    if (amountInMist > currentBalance) {
      toast.error(`Insufficient fees! You have ${formatSuiAmount(accumulatedFees)} SUI, but trying to withdraw ${formatSuiAmount(amountInMist.toString())} SUI`);
      return;
    }

    const tx = new Transaction();
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::${CONFIG.MODULE.MARKETPLACE}::${CONFIG.FUNCTIONS.WITHDRAW}`,
      arguments: [
        tx.object(CONFIG.TYPES.MARKETPLACE),
        tx.pure.u64(amountInMist), // Amount in MIST
        tx.pure.address(recipientAddress),
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: (result) => {
          toast.success(`Fees withdrawn successfully! Digest: ${result.digest.slice(0, 8)}...`);
          setRecipientAddress('');
          setWithdrawAmount('');
          refetch();
        },
        onError: (error) => {
          const errorMessage = error.message || String(error);
          if (errorMessage.includes('ZKLogin expired') || errorMessage.includes('Signature is not valid')) {
            toast.error(
              'Your wallet session has expired. Please disconnect and reconnect your wallet to refresh your signature.',
              { duration: 6000 }
            );
          } else {
            toast.error(`Failed to withdraw fees: ${errorMessage}`);
          }
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Marketplace Admin</h2>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-8 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Fee Percent
              </label>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {feePercent}%
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Accumulated Fees
              </label>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatSuiAmount(accumulatedFees)} SUI
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-gray-100">Withdraw Fees</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleWithdraw();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Amount (SUI) *
            </label>
            <input
              id="amount"
              type="number"
              step="0.0001"
              min="0"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              required
              disabled={isPending}
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50"
              placeholder="0.0"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Amount to withdraw. Available: {formatSuiAmount(accumulatedFees)} SUI
            </p>
          </div>
          <div>
            <label htmlFor="recipient" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Recipient Address *
            </label>
            <input
              id="recipient"
              type="text"
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
              required
              disabled={isPending}
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:opacity-50 font-mono text-sm"
              placeholder="0x..."
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Address to receive the withdrawn fees
            </p>
          </div>
          <button
            type="submit"
            disabled={isPending || !recipientAddress.trim() || !withdrawAmount.trim()}
            className="w-full rounded-md bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? 'Withdrawing...' : 'Withdraw Fees'}
          </button>
        </form>
      </div>
    </div>
  );
}

