import { http, createConfig, createStorage } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { walletConnect, injected } from 'wagmi/connectors'

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || ''
const alchemyRpcUrl = process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL

export const config = createConfig({
  chains: [sepolia],
  connectors: [
    walletConnect({
      projectId,
      metadata: {
        name: 'WHAT Faucet',
        description: 'Get WHAT on Sepolia testnet',
        url: 'https://ansbach.vercel.app',
        icons: ['https://avatars.githubusercontent.com/u/37784886']
      },
      showQrModal: true,
    }),
    injected(),
  ],
  transports: {
    [sepolia.id]: http(alchemyRpcUrl),
  },
  storage: createStorage({
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  }),
  ssr: true,
})
