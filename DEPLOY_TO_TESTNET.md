# Quick Guide: Deploy to Testnet and Fix "Package ID not configured"

## Option 1: Get Testnet Tokens and Deploy (Recommended)

### Step 1: Get Testnet SUI Tokens

Visit the Sui testnet faucet and request tokens:
**https://faucet.sui.io/?address=0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724**

Or manually:
1. Go to https://faucet.sui.io/
2. Enter your address: `0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724`
3. Click "Request SUI Tokens"
4. Wait 10-30 seconds for tokens to arrive

### Step 2: Verify You Have Tokens

```bash
cd /Users/garylloydsenoc/Desktop/nft/simple_nft_marketplace
sui client balance
```

You should see at least 1-2 SUI.

### Step 3: Deploy Contract to Testnet

```bash
cd /Users/garylloydsenoc/Desktop/nft/simple_nft_marketplace
sui client publish --gas-budget 100000000 --json > publish_output.json
```

### Step 4: Extract Package ID and Marketplace Object ID

```bash
# View the publish output
cat publish_output.json | grep -A 5 "packageId"

# Or extract package ID
cat publish_output.json | jq -r '.objectChanges[] | select(.type == "published") | .packageId'
```

### Step 5: Update .env.local

After deployment, update the `.env.local` file with the values from the publish transaction.

---

## Option 2: Use Devnet Temporarily (Quick Fix)

If you want to test quickly without deploying to testnet, you can temporarily switch back to devnet:

1. Update `.env.local`:
   ```env
   NEXT_PUBLIC_SUI_NETWORK=devnet
   NEXT_PUBLIC_PACKAGE_ID=0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5
   NEXT_PUBLIC_NFT_TYPE=0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5::nft_marketplace::DevNetNFT
   NEXT_PUBLIC_LISTING_TYPE=0xa91bc9531e4325e0da2413bb4f8bc25bd502d39d0dc48128b89aa680dd00fce5::nft_marketplace::Listing
   NEXT_PUBLIC_MARKETPLACE_TYPE=0xe142cb7b64204df74540d8a4acfc78a1bab26182bc66387d51c74dea128b9795
   ```

2. Make sure your wallet is connected to devnet in your browser wallet extension.

---

## Current Status

- **Network**: testnet
- **Package ID**: Not deployed yet (needs deployment)
- **Active Address**: `0xaa37802ef769cea5cb80e09712a861750aa6402cd2d2caf02c8780717689b724`
- **Admin Address**: `0xd521a7c075dc422222bca144bcf21291b1f80fdff404603f02564dfccd880e69`

