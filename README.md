# Sui NFT Marketplace Frontend

A full-featured NFT marketplace frontend built with Next.js, React, and Sui blockchain integration.

## Features

- **Wallet Integration**: Connect and disconnect Sui wallets, display address and SUI balance
- **NFT Management**: View owned NFTs, detailed NFT view
- **Mint NFTs**: Create new NFTs with name, description, and image URL
- **Marketplace**: List NFTs for sale, browse listings, buy NFTs, cancel listings
- **Admin Panel**: View marketplace fees and withdraw accumulated fees (admin-only)

## Prerequisites

- Node.js 18+ and npm
- A Sui testnet or localnet environment
- Published NFT marketplace Move contracts
- A browser wallet that supports Sui (e.g., Sui Wallet)

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   
   Create a `.env.local` file in the root directory with the following variables:
   
   ```env
   # Sui Network Configuration
   NEXT_PUBLIC_SUI_NETWORK=testnet
   
   # Custom RPC URL (optional)
   # NEXT_PUBLIC_SUI_RPC_URL=https://fullnode.testnet.sui.io:443
   
   # Contract Package ID
   NEXT_PUBLIC_PACKAGE_ID=your_package_id_here
   
   # Module Names
   NEXT_PUBLIC_NFT_MODULE=nft
   NEXT_PUBLIC_MARKETPLACE_MODULE=marketplace
   
   # Function Names
   NEXT_PUBLIC_MINT_FUNCTION=mint
   NEXT_PUBLIC_LIST_FUNCTION=list
   NEXT_PUBLIC_BUY_FUNCTION=buy
   NEXT_PUBLIC_CANCEL_FUNCTION=cancel
   NEXT_PUBLIC_WITHDRAW_FUNCTION=withdraw_fees
   
   # Object Type Strings (format: PACKAGE_ID::MODULE::TYPE_NAME)
   NEXT_PUBLIC_NFT_TYPE=0x123::nft::NFT
   NEXT_PUBLIC_LISTING_TYPE=0x123::marketplace::Listing
   NEXT_PUBLIC_MARKETPLACE_TYPE=0x123::marketplace::Marketplace
   
   # Admin Address (contract owner)
   NEXT_PUBLIC_ADMIN_ADDRESS=0x...
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open** [http://localhost:3000](http://localhost:3000) in your browser

## Contract Function Mapping

The application expects the following contract structure:

### NFT Module (`NEXT_PUBLIC_NFT_MODULE`)

- **`mint`**: Mints a new NFT
  - Parameters: `name: string`, `description: string`, `image_url: string`
  - Returns: NFT object

### Marketplace Module (`NEXT_PUBLIC_MARKETPLACE_MODULE`)

- **`list`**: Lists an NFT for sale
  - Parameters: `nft: NFT`, `price: u64`
  - Returns: Listing object

- **`buy`**: Purchases a listed NFT
  - Parameters: `listing: Listing`, `payment: Coin<SUI>`
  - Transfers NFT to buyer and payment to seller

- **`cancel`**: Cancels a listing
  - Parameters: `listing: Listing`
  - Returns NFT to original owner

- **`withdraw_fees`**: Withdraws accumulated marketplace fees (admin only)
  - Parameters: `marketplace: Marketplace`, `recipient: address`
  - Transfers accumulated fees to recipient

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── page.tsx           # My NFTs page
│   ├── mint/              # Mint NFT page
│   ├── marketplace/       # Marketplace page
│   └── admin/             # Admin page
├── components/            # React components
│   ├── providers.tsx      # DApp Kit providers
│   ├── wallet-*.tsx       # Wallet connection components
│   ├── nft-*.tsx          # NFT display components
│   ├── mint-nft.tsx       # Mint form component
│   ├── marketplace.tsx   # Marketplace listing component
│   ├── admin.tsx          # Admin panel component
│   └── nav.tsx            # Navigation component
├── hooks/                 # Custom React hooks
│   ├── use-nfts.ts        # NFT data fetching hooks
│   └── use-marketplace.ts # Marketplace data hooks
└── lib/                   # Utilities and config
    ├── config.ts          # Contract configuration
    └── utils.ts           # Helper functions
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Usage Flow

1. **Connect Wallet**: Click "Connect Wallet" and select your Sui wallet
2. **Mint NFT**: Navigate to "Mint" page, fill in NFT details, and submit
3. **List NFT**: Go to "Marketplace" page, select an NFT and set a price
4. **Buy NFT**: Browse listings on the marketplace and click "Buy" on any listing
5. **Cancel Listing**: As the listing owner, click "Cancel" to remove your listing
6. **Admin Functions**: As the contract owner, access the "Admin" page to view fees and withdraw

## Security Notes

- Client-side form validation prevents invalid inputs
- Listing prices must be greater than 0
- Admin actions are guarded by checking the admin address
- All transactions require wallet approval

## Troubleshooting

- **Wallet not connecting**: Ensure you have a Sui wallet extension installed
- **Transaction failures**: Verify your contract configuration matches your deployed contracts
- **NFTs not showing**: Check that `NEXT_PUBLIC_NFT_TYPE` matches your contract's NFT type
- **Listings not loading**: Verify `NEXT_PUBLIC_LISTING_TYPE` is correct

## Technologies Used

- [Next.js](https://nextjs.org) - React framework
- [Sui DApp Kit](https://sui.io/developers/dapp-kit) - Sui blockchain integration
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [React Hot Toast](https://react-hot-toast.com) - Toast notifications
- [TypeScript](https://www.typescriptlang.org) - Type safety
# sui-marketplace-frontend
