import { http, createConfig, createStorage } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { walletConnect, injected } from 'wagmi/connectors'

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || ''
const alchemyRpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL

// Get current origin for WalletConnect metadata
const getOrigin = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return 'https://ansbach.vercel.app' // Fallback for SSR
}

// Validate RPC URL and provide fallback
const rpcUrl = alchemyRpcUrl && alchemyRpcUrl.includes('sepolia') 
  ? alchemyRpcUrl 
  : 'https://rpc.sepolia.org'

// Console warnings
if (typeof window !== 'undefined') {
  if (!alchemyRpcUrl || !alchemyRpcUrl.includes('sepolia')) {
    console.warn('⚠️ Using fallback Sepolia RPC. Set NEXT_PUBLIC_ALCHEMY_RPC_URL for better performance.')
  }
  if (!projectId) {
    console.warn('⚠️ WalletConnect projectId not configured. WalletConnect connector will not work.')
  } else {
    console.log('🔗 WalletConnect origin:', getOrigin())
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
        description: 'Get WHAT tokens on Sepolia testnet',
        url: getOrigin(),
        icons: ['https://avatars.githubusercontent.com/u/37784886']
      },
      showQrModal: true,
      qrModalOptions: {
        themeMode: 'light',
      },
    }),
  ],
  transports: {
    [sepolia.id]: http(rpcUrl, {
      // Explicitly disable WebSocket fallback since we only have HTTP endpoints
      // This prevents "WebSocket connection closed abnormally" errors
      retryCount: 3,
      retryDelay: 1000,
    }),
  },
  storage: createStorage({
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  }),
  ssr: true,
})
