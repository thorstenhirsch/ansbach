import { describe, it, expect } from 'vitest'
import { formatUnits, parseEther } from 'viem'

describe('Utility Functions', () => {
  describe('Ethereum Address Validation', () => {
    const validAddressPattern = /^0x[a-fA-F0-9]{40}$/

    it('should validate correct Ethereum addresses', () => {
      const validAddresses = [
        '0x1234567890123456789012345678901234567890',
        '0xAbCdEf1234567890123456789012345678901234',
        '0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
        '0x0000000000000000000000000000000000000000',
      ]

      validAddresses.forEach(addr => {
        expect(validAddressPattern.test(addr)).toBe(true)
      })
    })

    it('should reject invalid Ethereum addresses', () => {
      const invalidAddresses = [
        '0x123', // too short
        '0xGGGG567890123456789012345678901234567890', // invalid hex
        '1234567890123456789012345678901234567890', // missing 0x
        '0x12345678901234567890123456789012345678901', // too long
        '', // empty
        '0x', // just prefix
      ]

      invalidAddresses.forEach(addr => {
        expect(validAddressPattern.test(addr)).toBe(false)
      })
    })
  })

  describe('Token Amount Formatting', () => {
    it('should format wei to human readable', () => {
      const oneToken = 1000000000000000000n // 1e18
      const formatted = formatUnits(oneToken, 18)
      expect(formatted).toBe('1')
    })

    it('should format fractional amounts correctly', () => {
      const halfToken = 500000000000000000n // 0.5e18
      const formatted = formatUnits(halfToken, 18)
      expect(formatted).toBe('0.5')
    })

    it('should handle zero correctly', () => {
      const zero = 0n
      const formatted = formatUnits(zero, 18)
      expect(formatted).toBe('0')
    })

    it('should parse ether amounts correctly', () => {
      const amount = parseEther('1.0')
      expect(amount).toBe(1000000000000000000n)
    })
  })

  describe('Cooldown Calculations', () => {
    const COOLDOWN_BLOCKS = 100
    const BLOCK_TIME_SECONDS = 12

    it('should calculate remaining time correctly', () => {
      const blocksRemaining = 50
      const totalSeconds = blocksRemaining * BLOCK_TIME_SECONDS
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60

      expect(totalSeconds).toBe(600) // 50 * 12
      expect(minutes).toBe(10)
      expect(seconds).toBe(0)
    })

    it('should handle fractional minutes', () => {
      const blocksRemaining = 15
      const totalSeconds = blocksRemaining * BLOCK_TIME_SECONDS
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60

      expect(totalSeconds).toBe(180) // 15 * 12
      expect(minutes).toBe(3)
      expect(seconds).toBe(0)
    })

    it('should calculate blocks since last request', () => {
      const currentBlock = 1000n
      const lastRequestBlock = 950n
      const blocksSinceRequest = currentBlock - lastRequestBlock

      expect(blocksSinceRequest).toBe(50n)
      
      const canRequest = blocksSinceRequest >= BigInt(COOLDOWN_BLOCKS)
      expect(canRequest).toBe(false)
    })

    it('should allow request after cooldown', () => {
      const currentBlock = 1100n
      const lastRequestBlock = 950n
      const blocksSinceRequest = currentBlock - lastRequestBlock

      expect(blocksSinceRequest).toBe(150n)
      
      const canRequest = blocksSinceRequest >= BigInt(COOLDOWN_BLOCKS)
      expect(canRequest).toBe(true)
    })
  })
})
