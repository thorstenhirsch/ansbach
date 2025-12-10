import '@testing-library/jest-dom'

// Mock environment variables
process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890'
process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/test'
process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID = 'test-project-id'
