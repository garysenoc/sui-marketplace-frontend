# Environment Variables for .env.local

This file contains all the required credentials for `.env.local` extracted from the `simple_nft_marketplace` contract.

## Required Environment Variables

Create a `.env.local` file in the `nft-marketplace-frontend` root directory with the following content:

```env
# Sui Network Configuration
# Options: testnet, mainnet, devnet, localnet
NEXT_PUBLIC_SUI_NETWORK=testnet

# Custom RPC URL (optional, defaults based on network)
# NEXT_PUBLIC_SUI_RPC_URL=https://fullnode.testnet.sui.io:443

# Contract Package ID
# From NFT_MARKETPLACE_TEST_COMMANDS.txt
NEXT_PUBLIC_PACKAGE_ID=0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395

# Module Names
# Note: The contract has a single module 'nft_marketplace' containing both NFT and marketplace functionality
# If frontend expects separate modules, use the same module name for both
NEXT_PUBLIC_NFT_MODULE=nft_marketplace
NEXT_PUBLIC_MARKETPLACE_MODULE=nft_marketplace

# Function Names
# Entry functions from the contract: mint_to_sender, list_nft_for_sale, buy_nft, cancel_listing, withdraw_marketplace_fees
# Public functions: mint, list_nft, purchase_nft, delist_nft
# Using entry functions (recommended for wallet interactions)
NEXT_PUBLIC_MINT_FUNCTION=mint_to_sender
NEXT_PUBLIC_LIST_FUNCTION=list_nft_for_sale
NEXT_PUBLIC_BUY_FUNCTION=buy_nft
NEXT_PUBLIC_CANCEL_FUNCTION=cancel_listing
NEXT_PUBLIC_WITHDRAW_FUNCTION=withdraw_marketplace_fees

# Object Type Strings (format: PACKAGE_ID::MODULE::TYPE_NAME)
# From the contract: DevNetNFT, Listing, Marketplace
NEXT_PUBLIC_NFT_TYPE=0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395::nft_marketplace::DevNetNFT
NEXT_PUBLIC_LISTING_TYPE=0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395::nft_marketplace::Listing
# Marketplace object ID (not type, but actual object ID from deployment)
# From NFT_MARKETPLACE_TEST_COMMANDS.txt
NEXT_PUBLIC_MARKETPLACE_TYPE=0x335013e33c6f749dda60578135455d2d29b001def79fbbd1021b3c6ecb7eaf22

# Admin Address (contract owner/deployer)
# From NFT_MARKETPLACE_TEST_COMMANDS.txt
NEXT_PUBLIC_ADMIN_ADDRESS=0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724
```

## Variable Reference

### Network Configuration
- **NEXT_PUBLIC_SUI_NETWORK**: Network to connect to (`testnet`, `mainnet`, `devnet`, or `localnet`)
- **NEXT_PUBLIC_SUI_RPC_URL**: (Optional) Custom RPC endpoint URL

### Contract Configuration
- **NEXT_PUBLIC_PACKAGE_ID**: The deployed package ID from `simple_nft_marketplace`
  - Value: `0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395`

### Module Configuration
- **NEXT_PUBLIC_NFT_MODULE**: Module name for NFT operations
  - Value: `nft_marketplace` (single module contains all functionality)
- **NEXT_PUBLIC_MARKETPLACE_MODULE**: Module name for marketplace operations
  - Value: `nft_marketplace` (same module)

### Function Names
- **NEXT_PUBLIC_MINT_FUNCTION**: Function to mint NFTs
  - Value: `mint_to_sender` (entry function)
- **NEXT_PUBLIC_LIST_FUNCTION**: Function to list NFTs for sale
  - Value: `list_nft_for_sale` (entry function)
- **NEXT_PUBLIC_BUY_FUNCTION**: Function to purchase NFTs
  - Value: `buy_nft` (entry function)
- **NEXT_PUBLIC_CANCEL_FUNCTION**: Function to cancel listings
  - Value: `cancel_listing` (entry function)
- **NEXT_PUBLIC_WITHDRAW_FUNCTION**: Function to withdraw marketplace fees
  - Value: `withdraw_marketplace_fees` (entry function)

### Type Strings
- **NEXT_PUBLIC_NFT_TYPE**: Full type string for NFT objects
  - Value: `0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395::nft_marketplace::DevNetNFT`
- **NEXT_PUBLIC_LISTING_TYPE**: Full type string for Listing objects
  - Value: `0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395::nft_marketplace::Listing`
- **NEXT_PUBLIC_MARKETPLACE_TYPE**: Marketplace object ID (not a type, but the actual shared object ID)
  - Value: `0x335013e33c6f749dda60578135455d2d29b001def79fbbd1021b3c6ecb7eaf22`

### Admin Configuration
- **NEXT_PUBLIC_ADMIN_ADDRESS**: Address of the contract deployer/admin
  - Value: `0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724`

## Source of Information

All values were extracted from:
1. **Contract Source**: `simple_nft_marketplace/sources/simple_nft.move`
   - Module name: `nft_marketplace`
   - Struct types: `DevNetNFT`, `Listing`, `Marketplace`
   - Entry functions: `mint_to_sender`, `list_nft_for_sale`, `buy_nft`, `cancel_listing`, `withdraw_marketplace_fees`

2. **Test Commands**: `simple_nft_marketplace/NFT_MARKETPLACE_TEST_COMMANDS.txt`
   - Package ID: `0x77833731e92ec58ddd8f3e3b9b53fa5d0a9e19c72285c93295ac930711a7f395`
   - Marketplace Object ID: `0x335013e33c6f749dda60578135455d2d29b001def79fbbd1021b3c6ecb7eaf22`
   - Admin Address: `0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724`

## Important Notes

⚠️ **Function Name Mismatch**: The frontend code expects simpler function names (e.g., `mint`, `list`, `buy`), but the contract uses entry functions with different names (e.g., `mint_to_sender`, `list_nft_for_sale`). You may need to update the frontend code to use the correct entry function names, or update the contract to match the expected names.

⚠️ **Module Structure**: The contract has a single module (`nft_marketplace`) for all functionality, while the frontend expects separate NFT and marketplace modules. Both module variables are set to `nft_marketplace` to work with the current contract structure.

⚠️ **Marketplace Type**: The `NEXT_PUBLIC_MARKETPLACE_TYPE` is set to the actual marketplace object ID (not a type string) because the frontend's `useMarketplaceInfo` hook uses it as an object ID in the `getObject` call.

