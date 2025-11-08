// Contract configuration
// Replace these values with your actual deployed contract details

export const CONFIG = {
  // Sui network configuration
  NETWORK: process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet',
  RPC_URL: process.env.NEXT_PUBLIC_SUI_RPC_URL || 'https://fullnode.testnet.sui.io:443',

  // Package ID - Replace with your deployed package ID
  PACKAGE_ID: process.env.NEXT_PUBLIC_PACKAGE_ID || '',

  // Module names
  MODULE: {
    NFT: process.env.NEXT_PUBLIC_NFT_MODULE || 'nft',
    MARKETPLACE: process.env.NEXT_PUBLIC_MARKETPLACE_MODULE || 'marketplace',
  },

  // Function names
  FUNCTIONS: {
    MINT: process.env.NEXT_PUBLIC_MINT_FUNCTION || 'mint',
    LIST: process.env.NEXT_PUBLIC_LIST_FUNCTION || 'list',
    BUY: process.env.NEXT_PUBLIC_BUY_FUNCTION || 'buy',
    CANCEL: process.env.NEXT_PUBLIC_CANCEL_FUNCTION || 'cancel',
    WITHDRAW: process.env.NEXT_PUBLIC_WITHDRAW_FUNCTION || 'withdraw_fees',
  },

  // Object type strings
  TYPES: {
    NFT: process.env.NEXT_PUBLIC_NFT_TYPE || '', // e.g., '0x123::nft::NFT'
    LISTING: process.env.NEXT_PUBLIC_LISTING_TYPE || '', // e.g., '0x123::marketplace::Listing'
    MARKETPLACE: process.env.NEXT_PUBLIC_MARKETPLACE_TYPE || '', // e.g., '0x123::marketplace::Marketplace'
  },

  // Admin address (contract owner)
  ADMIN_ADDRESS: process.env.NEXT_PUBLIC_ADMIN_ADDRESS || '',
};

