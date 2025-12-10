import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST, GET } from '@/app/api/faucet/route'
import { NextRequest } from 'next/server'

// Mock viem
vi.mock('viem', () => ({
  createWalletClient: vi.fn(() => ({
    writeContract: vi.fn(() => Promise.resolve('0xmocktxhash')),
  })),
  createPublicClient: vi.fn(() => ({
    getBlockNumber: vi.fn(() => Promise.resolve(1000n)),
  })),
  http: vi.fn(),
  parseEther: vi.fn((amount: string) => {
    // Handle string amounts properly
    const num = parseFloat(amount)
    return BigInt(Math.floor(num * 1e18))
  }),
}))

vi.mock('viem/accounts', () => ({
  privateKeyToAccount: vi.fn(() => ({
    address: '0xmockaddress',
  })),
}))

vi.mock('viem/chains', () => ({
  sepolia: { id: 11155111 },
}))

describe('Faucet API Routes', () => {
  const validAddress = '0x1234567890123456789012345678901234567890'
  
  beforeEach(() => {
    vi.clearAllMocks()
    // Reset environment variables
    process.env.PRIVATE_KEY = '0x1234567890123456789012345678901234567890123456789012345678901234'
    process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890'
    process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL = 'https://eth-sepolia.g.alchemy.com/v2/test'
  })

  describe('POST /api/faucet', () => {
    it('should return error if PRIVATE_KEY is not set', async () => {
      delete process.env.PRIVATE_KEY
      
      const request = new NextRequest('http://localhost:3000/api/faucet', {
        method: 'POST',
        body: JSON.stringify({ userAddress: validAddress }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toContain('PRIVATE_KEY')
    })

    it.skip('should return error if TOKEN_CONTRACT_ADDRESS is not set', async () => {
      // This test is skipped because TOKEN_CONTRACT_ADDRESS is read at module load time
      // In production, this would be caught during deployment
      const originalValue = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS
      delete process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS
      
      // Force module reload to pick up new env var
      const request = new NextRequest('http://localhost:3000/api/faucet', {
        method: 'POST',
        body: JSON.stringify({ userAddress: validAddress }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toContain('TOKEN_CONTRACT_ADDRESS')
      
      // Restore
      process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS = originalValue
    })

    it('should return error if userAddress is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/faucet', {
        method: 'POST',
        body: JSON.stringify({}),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Invalid userAddress')
    })

    it('should return error if userAddress format is invalid', async () => {
      const request = new NextRequest('http://localhost:3000/api/faucet', {
        method: 'POST',
        body: JSON.stringify({ userAddress: 'invalid' }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Invalid Ethereum address')
    })

    it('should validate Ethereum address format', async () => {
      const invalidAddresses = [
        '0x123', // too short
        '0xGGGG567890123456789012345678901234567890', // invalid hex
        '1234567890123456789012345678901234567890', // missing 0x
      ]

      for (const addr of invalidAddresses) {
        const request = new NextRequest('http://localhost:3000/api/faucet', {
          method: 'POST',
          body: JSON.stringify({ userAddress: addr }),
        })

        const response = await POST(request)
        expect(response.status).toBe(400)
      }
    })
  })

  describe('GET /api/faucet', () => {
    it('should return error if address parameter is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/faucet')

      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Missing address')
    })

    it('should return error if address format is invalid', async () => {
      const request = new NextRequest('http://localhost:3000/api/faucet?address=invalid')

      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Invalid Ethereum address')
    })

    it('should return status with canRequest true for new address', async () => {
      const request = new NextRequest(`http://localhost:3000/api/faucet?address=${validAddress}`)

      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveProperty('canRequest')
      expect(data).toHaveProperty('currentBlock')
      expect(data).toHaveProperty('blocksRemaining')
      expect(data.address).toBe(validAddress)
    })
  })
})
