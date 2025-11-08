# ZKLogin Expiration Handling Guide

## Understanding ZKLogin Expiration

According to the [Sui ZKLogin documentation](https://sdk.mystenlabs.com/typescript/zklogin), ZKLogin signatures contain a `maxEpoch` parameter that determines when the signature expires. When the current network epoch exceeds the `maxEpoch` in the signature, the signature becomes invalid and transactions will fail.

### Error Message
```
ZKLogin expired at epoch 45, current epoch 909
```

This means:
- The signature was valid until epoch 45
- The current network epoch is 909
- The signature has expired and needs to be refreshed

## How It's Fixed

The application now includes automatic detection and handling of ZKLogin expiration:

### 1. **ZKLogin Handler Component** (`components/zklogin-handler.tsx`)
   - Monitors for ZKLogin expiration errors globally
   - Automatically disconnects expired sessions
   - Clears cached wallet data to force fresh connection

### 2. **Refresh Session Button** (`components/wallet-button.tsx`)
   - One-click solution to refresh ZKLogin signatures
   - Automatically disconnects and reconnects to get a fresh signature with updated `maxEpoch`
   - Located in the wallet button component (top right)

### 3. **Error Handling in Transactions**
   - All transaction components (mint, list, buy, cancel, withdraw) detect ZKLogin expiration
   - Provide clear error messages with instructions
   - Automatically disconnect expired sessions

## How to Use

### When You See the Expiration Error:

1. **Click "Refresh Session" Button**
   - Located in the wallet component (top right of the page)
   - This will:
     - Disconnect your current session
     - Clear cached data
     - Automatically reconnect with a fresh ZKLogin signature
     - The new signature will have an updated `maxEpoch` for the current epoch

2. **Manual Reconnection** (if needed)
   - Click "Disconnect" button
   - Clear browser storage (optional, handled automatically)
   - Click "Connect Wallet" to reconnect
   - Re-authenticate with your ZKLogin provider (Google, etc.)

## Technical Details

### ZKLogin Signature Structure
According to the documentation, ZKLogin signatures contain:
- `inputs`: The zkLogin inputs
- `maxEpoch`: The maximum epoch until which the signature is valid
- `userSignature`: The user's signature

When `currentEpoch > maxEpoch`, the signature expires.

### Current Implementation
The app uses `@mysten/dapp-kit` which handles ZKLogin authentication. The wallet provider automatically manages ZKLogin sessions, but when signatures expire, they need to be refreshed by reconnecting.

## Prevention Tips

1. **Regular Reconnection**: Periodically refresh your session using the "Refresh Session" button
2. **Monitor Error Messages**: The app now provides clear messages when expiration occurs
3. **Use Traditional Wallets**: For production use, consider using traditional Sui wallets (like Sui Wallet extension) instead of ZKLogin if you need more control over session management

## References

- [Sui ZKLogin Documentation](https://sdk.mystenlabs.com/typescript/zklogin)
- [Sui TypeScript SDK](https://sdk.mystenlabs.com/typescript)

