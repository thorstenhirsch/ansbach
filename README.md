# WHAT Token Faucet

A Next.js application for distributing WHAT tokens on the Sepolia testnet. Users can connect their MetaMask wallet via QR code (mobile-friendly) and request 1.0 WHAT token with a 100-block cooldown period.

## Features

- 🚰 **Token Faucet**: Request 1.0 WHAT token every 100 blocks
- 📱 **Mobile-First**: Optimized for mobile with MetaMask QR code connection
- ⏱️ **Real-Time Countdown**: Live block-based cooldown timer
- 🔄 **Auto-Reconnect**: Persistent wallet connection across sessions
- 🌐 **Sepolia Testnet**: Automatic network switching
- 📲 **Token Import**: QR code for easy MetaMask token import

## Pages

- `/` - Main faucet page with wallet connection and token request
- `/import` - QR code for importing WHAT token to MetaMask
- `/ansbach` - QR code linking to https://ansbach.vercel.app

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_ALCHEMY_RPC_URL` - Your Alchemy Sepolia RPC URL
   - `NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS` - WHAT token contract address on Sepolia
   - `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` - Get from https://cloud.walletconnect.com

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## Smart Contract Requirements

The ERC-20 token contract must implement:
- `requestTokens()` - Sends 1.0 token to msg.sender
- `lastRequestBlock(address)` - Returns block number of last request
- 100-block cooldown period enforced in contract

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
