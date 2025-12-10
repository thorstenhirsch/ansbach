import { cookieStorage, createStorage } from '@wagmi/core'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { sepolia } from '@reown/appkit/networks'
import { metaMask } from 'wagmi/connectors'

// Get projectId from https://dashboard.reown.com
export const reownProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
export const infuraAPIKey = process.env.NEXT_PUBLIC_INFURA_API_KEY

if (!reownProjectId) {
  throw new Error('Project ID is not defined')
}
if (!infuraAPIKey) {
  throw new Error('Infura API Key is not defined')
}

export const networks = [sepolia]

//Set up the Wagmi Adapter (Config)
export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage
  }),
  ssr: true,
  projectId: reownProjectId,
  connectors: [
    metaMask({infuraAPIKey: infuraAPIKey})
  ],
  networks
})

export const config = wagmiAdapter.wagmiConfig
