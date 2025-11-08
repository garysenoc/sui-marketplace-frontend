'use client';

import { useEffect } from 'react';
import { useCurrentAccount, useDisconnectWallet, useConnectWallet } from '@mysten/dapp-kit';
import toast from 'react-hot-toast';

export function ZKLoginHandler() {
  const account = useCurrentAccount();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: connect } = useConnectWallet();

  useEffect(() => {
    // Listen for ZKLogin expiration errors in the console/logs
    const handleError = (event: ErrorEvent) => {
      const errorMessage = event.message || String(event.error);
      if (
        errorMessage.includes('ZKLogin expired') ||
        errorMessage.includes('Signature is not valid') ||
        (errorMessage.includes('expired') && errorMessage.includes('epoch'))
      ) {
            if (account) {
              // Only clear storage if it's actually a ZKLogin expiration
              // Don't clear on normal errors
              toast.error(
                'Your ZKLogin session expired. Please reconnect your wallet.',
                { duration: 10000 }
              );
            }
      }
    };

    // Listen for unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const errorMessage = event.reason?.message || String(event.reason);
      if (
        errorMessage.includes('ZKLogin expired') ||
        errorMessage.includes('Signature is not valid') ||
        (errorMessage.includes('expired') && errorMessage.includes('epoch'))
      ) {
        if (account) {
          // Don't automatically disconnect - let the transaction error handlers manage it
          // This prevents interfering with normal wallet persistence
          toast.error(
            'Your ZKLogin session expired. The transaction will automatically refresh.',
            { duration: 10000 }
          );
        }
      }
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [account, disconnect, connect]);

  return null; // This component doesn't render anything
}

