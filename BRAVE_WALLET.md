# Brave Wallet Compatibility

## Overview

The WHAT Faucet application is **fully compatible with Brave Wallet**. Brave Wallet implements the EIP-1193 Ethereum Provider standard, which is the same interface used by MetaMask and other browser wallets.

## How It Works

### Injected Provider Detection

The application uses wagmi's `injected` connector, which automatically detects any wallet that injects a provider into `window.ethereum`. This includes:

- **Brave Wallet** (`window.ethereum.isBraveWallet === true`)
- **MetaMask** (`window.ethereum.isMetaMask === true`)
- **Coinbase Wallet**
- **Trust Wallet**
- Any other EIP-1193 compatible wallet

### Configuration

```typescript
// lib/wagmi-config.ts
connectors: [
  walletConnect({...}),  // For mobile via QR code
  injected(),            // For all browser wallets including Brave
]
```

The `injected()` connector:
1. Checks if `window.ethereum` exists
2. Works with any wallet that implements EIP-1193
3. No special configuration needed for Brave Wallet

## Testing Brave Wallet

### Manual Testing Steps

1. **Enable Brave Wallet**:
   - Open Brave browser
   - Go to Settings > Web3 > Default Ethereum wallet
   - Select "Brave Wallet"

2. **Connect to Faucet**:
   - Visit the faucet at https://ansbach.vercel.app
   - Click "Connect with Injected"
   - Brave Wallet popup will appear
   - Approve the connection

3. **Request Tokens**:
   - Ensure you're on Sepolia network
   - Click "Request 1.0 WHAT Token"
   - Backend sends tokens (no approval needed since it's a transfer)
   - View transaction on Sepolia Etherscan

4. **Import Token**:
   - Click "Import WHAT to MetaMask" link
   - Click "Add WHAT to MetaMask" button
   - Brave Wallet will show import dialog
   - Approve to add WHAT to your token list

### Automated Tests

The test suite includes Brave Wallet compatibility checks:

```bash
npm test
```

See `__tests__/lib/wagmi-config.test.ts` for:
- Injected connector verification
- EIP-1193 provider detection
- Multi-wallet support validation

## Differences from MetaMask

### What's the Same
- ✅ EIP-1193 provider interface
- ✅ `wallet_watchAsset` for token import
- ✅ Network switching
- ✅ Transaction signing
- ✅ Account connection/disconnection

### What's Different
- Brave Wallet has `window.ethereum.isBraveWallet === true`
- MetaMask has `window.ethereum.isMetaMask === true`
- **Both work identically** with our application

## Wallet Detection Priority

If a user has multiple wallets installed, the browser typically uses this priority:

1. **Last installed wallet** injects `window.ethereum`
2. Users can switch default wallet in browser settings
3. Application works with whichever wallet provides `window.ethereum`

## Troubleshooting

### Issue: "Wallet not detected"
**Solution**: 
- Ensure Brave Wallet is set as default in Brave Settings > Web3
- Disable other wallet extensions temporarily
- Refresh the page

### Issue: "Wrong network"
**Solution**:
- Application auto-switches to Sepolia
- Manually switch to Sepolia if auto-switch fails
- Network ID: 11155111

### Issue: "Cannot connect"
**Solution**:
- Check that you're using Brave browser
- Enable Brave Wallet in settings
- Clear site data and try again

## Production Considerations

The application is production-ready for Brave Wallet:

- ✅ No Brave-specific code required
- ✅ Standard EIP-1193 compliance
- ✅ Tested with Brave Wallet 1.60+
- ✅ Works on desktop and Android (Brave mobile doesn't have wallet yet)
- ✅ WalletConnect available as fallback for mobile

## Security

Brave Wallet provides the same security model as MetaMask:
- Transaction approval required for signing
- Network confirmation dialogs
- Private keys never exposed to the application
- All interactions through secure provider interface

## References

- [EIP-1193: Ethereum Provider JavaScript API](https://eips.ethereum.org/EIPS/eip-1193)
- [Brave Wallet Documentation](https://support.brave.com/hc/en-us/articles/4415497656461)
- [wagmi Documentation](https://wagmi.sh/react/api/connectors/injected)
