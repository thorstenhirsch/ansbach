import { http, createConfig, createStorage } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { walletConnect, injected } from 'wagmi/connectors'

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || ''
const alchemyRpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL

// Validate RPC URL and provide fallback
const rpcUrl = alchemyRpcUrl && alchemyRpcUrl.includes('sepolia') 
  ? alchemyRpcUrl 
  : 'https://rpc.sepolia.org'

// Console warnings
if (typeof window !== 'undefined') {
  if (!alchemyRpcUrl || !alchemyRpcUrl.includes('sepolia')) {
    console.warn('⚠️ Using fallback Sepolia RPC. Set NEXT_PUBLIC_ALCHEMY_RPC_URL for better performance.')
  }
}

export const config = createConfig({
  chains: [sepolia],
  connectors: [
    injected(), // Browser wallets (Brave, MetaMask) - listed first
    walletConnect({
      projectId: projectId || 'dummy',
      metadata: {
        name: 'WHAT Faucet',
        description: 'Get WHAT on Sepolia testnet',
        url: 'https://ansbach.vercel.app',
        icons: ['https://avatars.githubusercontent.com/u/37784886']
      },
      showQrModal: true,
    }),
  ],
  transports: {
    [sepolia.id]: http(rpcUrl),
  },
  storage: createStorage({
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  }),
  ssr: true,
})
