# WHAT Token Faucet

A Next.js application for distributing WHAT tokens on the Sepolia testnet. Users connect their MetaMask wallet via QR code (mobile-friendly) and request 1.0 WHAT token with a 100-block cooldown period enforced by the backend.

## Features

- 🚰 **Token Faucet**: Request 1.0 WHAT token every 100 blocks
- 🔐 **Backend-Controlled**: No gas fees for users - backend wallet sends tokens
- 📱 **Mobile-First**: Optimized for mobile with MetaMask QR code connection
- ⏱️ **Real-Time Countdown**: Live block-based cooldown timer polled from backend
- 🔄 **Auto-Reconnect**: Persistent wallet connection across sessions
- 🌐 **Sepolia Testnet**: Automatic network switching
- 📲 **Token Import**: QR code for easy MetaMask token import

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

- Next.js 14 (App Router)
- React 18
- wagmi 2.x (Ethereum React hooks)
- viem (Ethereum utilities)
- TanStack Query (React Query)
- Tailwind CSS
- react-qr-code
