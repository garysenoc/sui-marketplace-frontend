# NFT Marketplace Deployment Information

## Deployment Details

**Transaction Digest**: `C4oMwWZEq9BbtYZhLkKFUX6LxSbxbWUpWhfghgP8vYWG`  
**Network**: `devnet`  
**Deployed Date**: 2025-01-07

## Contract Information

### Package ID
```
0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5
```

### Module Name
```
nft_marketplace
```

### Marketplace Object ID
```
0xe142cb7b64204df74540d8a4acfc78a1bab26182bc66387d51c74dea128b9795
```

### Admin Address
```
0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724
```

## Contract Functions

### Entry Functions (for wallet/CLI interaction)
- `mint_to_sender(name, description, url)` - Mint NFT to sender
- `list_nft_for_sale(nft, price)` - List NFT for sale
- `buy_nft(listing, payment, marketplace)` - Purchase a listed NFT
- `cancel_listing(listing)` - Cancel a listing
- `withdraw_marketplace_fees(marketplace, amount, recipient)` - Withdraw fees (admin)

### Public Functions (for composability)
- `mint(name, description, url)` - Returns NFT
- `list_nft(nft, price)` - List NFT
- `purchase_nft(listing, payment, marketplace)` - Purchase NFT (returns excess)
- `delist_nft(listing)` - Cancel listing

## Type Strings

### NFT Type
```
0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5::nft_marketplace::DevNetNFT
```

### Listing Type
```
0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5::nft_marketplace::Listing
```

### Marketplace Type
```
0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5::nft_marketplace::Marketplace
```

## Example Usage Commands

### Mint an NFT
```bash
sui client call \
  --package 0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5 \
  --module nft_marketplace \
  --function mint_to_sender \
  --args "My NFT" "Description" "https://example.com/image.png" \
  --gas-budget 100000000
```

### List NFT for Sale
```bash
sui client call \
  --package 0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5 \
  --module nft_marketplace \
  --function list_nft_for_sale \
  --args <NFT_ID> 1000000000 \
  --gas-budget 100000000
```

### Buy NFT
```bash
sui client call \
  --package 0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5 \
  --module nft_marketplace \
  --function buy_nft \
  --args <LISTING_ID> <PAYMENT_COIN_ID> 0xe142cb7b64204df74540d8a4acfc78a1bab26182bc66387d51c74dea128b9795 \
  --gas-budget 100000000
```

### Cancel Listing
```bash
sui client call \
  --package 0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5 \
  --module nft_marketplace \
  --function cancel_listing \
  --args <LISTING_ID> \
  --gas-budget 100000000
```

## Explorer Links

- **Transaction**: https://suiscan.xyz/devnet/tx/C4oMwWZEq9BbtYZhLkKFUX6LxSbxbWUpWhfghgP8vYWG
- **Package**: https://suiscan.xyz/devnet/object/0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5
- **Marketplace**: https://suiscan.xyz/devnet/object/0xe142cb7b64204df74540d8a4acfc78a1bab26182bc66387d51c74dea128b9795

## Notes

- The contract was deployed to **devnet** (not testnet)
- The marketplace object is a **shared object**, so it persists across transactions
- Marketplace fee is **2%** of each sale
- All prices are in **MIST** (1 SUI = 1,000,000,000 MIST)

