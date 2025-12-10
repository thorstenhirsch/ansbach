# WHAT Token Faucet

A Next.js application for distributing WHAT tokens on the Sepolia testnet. Users connect their wallet (MetaMask, Brave Wallet, or mobile via WalletConnect) and request 1.0 WHAT token with a 100-block cooldown period enforced by the backend.

## Features

- 🚰 **Token Faucet**: Request 1.0 WHAT token every 100 blocks (~20 minutes)
- 🔐 **Backend-Controlled**: No gas fees for users - backend wallet sends tokens
- 📱 **Mobile-First**: QR code connection via WalletConnect
- 🦊 **Multi-Wallet**: Supports MetaMask, Brave Wallet, and any EIP-1193 compatible wallet
- ⏱️ **Real-Time Countdown**: Live block-based cooldown timer
- 🔄 **Auto-Reconnect**: Persistent wallet connection across sessions
- 🌐 **Sepolia Testnet**: Automatic network switching
- 📲 **Token Import**: Easy WHAT token import to wallet
- ✅ **Tested**: Comprehensive unit tests with 26 passing tests

## Wallet Compatibility

✅ **Brave Wallet** - Fully supported via injected provider  
✅ **MetaMask** - Desktop and mobile  
✅ **WalletConnect** - Any mobile wallet  
✅ **Coinbase Wallet** - Via injected provider  
✅ **Trust Wallet** - Via WalletConnect  

See [BRAVE_WALLET.md](./BRAVE_WALLET.md) for detailed Brave Wallet compatibility information.

## Architecture

### Backend (Server-Side)
- **Cooldown Tracking**: Backend maintains `lastRequestBlock` mapping for each user
- **Block Monitoring**: Polls Sepolia network for current block number
- **Token Distribution**: Backend wallet transfers 1.0 WHAT tokens using ERC-20 `transfer()`
- **No User Gas Fees**: Users don't need SepoliaETH - backend pays all gas

### Frontend (Client-Side)
- **Status Polling**: Fetches cooldown status from backend every 3 seconds
- **Countdown Display**: Shows blocks remaining and estimated time
- **Request Button**: Calls backend API when cooldown expires
- **Balance Display**: Shows user's current WHAT token balance

## API Endpoints

### GET `/api/faucet?address=0x...`
Check cooldown status for an address
```json
{
  "address": "0x...",
  "currentBlock": 12345678,
  "lastRequestBlock": 12345578,
  "blocksRemaining": 0,
  "canRequest": true,
  "cooldownBlocks": 100
}
```

### POST `/api/faucet`
Request tokens (body: `{ "userAddress": "0x..." }`)
```json
{
  "success": true,
  "transactionHash": "0x...",
  "message": "1.0 WHAT token sent successfully",
  "amount": "1.0",
  "currentBlock": 12345678
}
```

## Pages

- `/` - Main faucet page with wallet connection and token request
- `/import` - Token import instructions with button for connected wallets
- `/import-token` - Auto-trigger token import page (for MetaMask deep link)
- `/ansbach` - QR code linking to https://ansbach.vercel.app
- `/metamask` - QR code for MetaMask app installation

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in:
   - `PRIVATE_KEY` - Backend wallet's private key (must have SepoliaETH for gas)
   - `NEXT_PUBLIC_ALCHEMY_RPC_URL` - Your Alchemy Sepolia RPC URL
   - `NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS` - WHAT token contract address on Sepolia
   - `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` - Get from https://cloud.walletconnect.com

3. **Transfer tokens to backend wallet**:
   The backend wallet (address derived from PRIVATE_KEY) must have:
   - ✅ SepoliaETH for gas fees
   - ✅ WHAT tokens to distribute (transfer all 20M tokens to this wallet)

4. **Run development server**:
   ```bash
   npm run dev
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

6. **Run tests**:
   ```bash
   npm test
   ```

## Testing

The project includes comprehensive unit tests:

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
- ✅ API route validation (address format, cooldown logic)
- ✅ Ethereum utility functions
- ✅ Wagmi configuration
- ✅ Brave Wallet compatibility
- ✅ EIP-1193 provider detection

See `__tests__/` directory for test implementation.

## Smart Contract Requirements

The ERC-20 token contract only needs standard functions:
- `balanceOf(address)` - Check token balance
- `transfer(address, uint256)` - Transfer tokens (called by backend)
- `symbol()`, `decimals()`, `name()` - Token metadata

**Note**: The backend maintains cooldown logic in-memory. For production, consider using Redis or a database for persistent storage across server restarts.

## Deployment

Deploy to Vercel:
```bash
npm run build
```

Set environment variables in Vercel dashboard.

## Tech Stack

- **Next.js 16** with App Router and Turbopack
- **React 19** with latest hooks
- **TypeScript 5.7** for type safety
- **wagmi 2.14** - Ethereum React hooks
- **viem 2.21** - TypeScript Ethereum utilities
- **TanStack Query 5.62** - Data fetching and caching
- **Tailwind CSS 3.4** - Styling
- **Vitest 2.1** - Unit testing
- **react-qr-code** - QR code generation

## Code Quality

- ✅ TypeScript strict mode enabled
- ✅ ESLint with Next.js config
- ✅ All linting errors resolved
- ✅ Proper error handling with typed catch blocks
- ✅ No `any` types (except in legacy wallet interfaces)
- ✅ Explicit button types for accessibility
- ✅ Comprehensive unit test coverage

## Production Checklist

Before deploying to production:

- [ ] Set all environment variables in Vercel dashboard
- [ ] Transfer WHAT tokens to backend wallet
- [ ] Fund backend wallet with SepoliaETH for gas
- [ ] Test wallet connection with MetaMask
- [ ] Test wallet connection with Brave Wallet
- [ ] Test token request flow end-to-end
- [ ] Verify cooldown tracking works
- [ ] Test mobile experience via WalletConnect
- [ ] Monitor backend wallet balance
- [ ] Consider Redis/database for cooldown persistence
