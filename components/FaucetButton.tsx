'use client'

import { useReadContract } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { faucetAbi } from '@/lib/faucet-abi'
import { useMemo, useState, useEffect } from 'react'

const TOKEN_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS as `0x${string}`
const COOLDOWN_BLOCKS = 100
const BLOCK_TIME_SECONDS = 12

interface FaucetButtonProps {
  address: `0x${string}`
}

interface FaucetStatus {
  currentBlock: number
  lastRequestBlock: number
  blocksRemaining: number
  canRequest: boolean
  cooldownBlocks: number
}

export function FaucetButton({ address }: FaucetButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [txHash, setTxHash] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [faucetStatus, setFaucetStatus] = useState<FaucetStatus | null>(null)

  // Poll backend for faucet status every second
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch(`/api/faucet?address=${address}`)
        if (response.ok) {
          const data = await response.json()
          setFaucetStatus(data)
        }
      } catch (err) {
        console.error('Failed to fetch faucet status:', err)
      }
    }

    fetchStatus()
    const interval = setInterval(fetchStatus, 1000)

    return () => clearInterval(interval)
  }, [address])

  // Calculate estimated time remaining
  const timeRemaining = useMemo(() => {
    if (!faucetStatus || faucetStatus.blocksRemaining === 0) return null
    
    const totalSeconds = faucetStatus.blocksRemaining * BLOCK_TIME_SECONDS
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    
    return { minutes, seconds }
  }, [faucetStatus])

  // Request tokens from backend API
  const handleRequest = async () => {
    setError(null)
    setIsLoading(true)
    setTxHash(null)
    setIsSuccess(false)

    try {
      const response = await fetch('/api/faucet', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userAddress: address }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.details || 'Failed to request tokens')
      }

      setTxHash(data.transactionHash)
      setIsSuccess(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to request tokens'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const canRequest = faucetStatus?.canRequest ?? false
  const blocksRemaining = faucetStatus?.blocksRemaining ?? null

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleRequest}
        disabled={!canRequest || isLoading}
        className={`w-full font-bold py-4 px-6 rounded-lg transition-all text-lg ${
          canRequest && !isLoading
            ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
            : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" role="img" aria-label="Loading">
              <title>Loading</title>
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Sending tokens...
          </span>
        ) : canRequest ? (
          '🚰 Request 1.0 WHAT Token'
        ) : (
          'Cooldown Period'
        )}
      </button>

      {blocksRemaining !== null && blocksRemaining > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-center">
          <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">
            {blocksRemaining} blocks remaining
          </p>
          {timeRemaining && (
            <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
              ~{timeRemaining.minutes}m {timeRemaining.seconds}s until next request
            </p>
          )}
        </div>
      )}

      {isSuccess && (
        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-4 py-3 rounded-lg">
          <p className="text-sm font-semibold">✅ Success!</p>
          <p className="text-xs mt-1">1.0 WHAT token has been sent to your wallet</p>
          {txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-green-600 dark:text-green-400 hover:underline block mt-1"
            >
              View transaction ↗
            </a>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg">
          <p className="text-sm font-semibold">❌ Error</p>
          <p className="text-xs mt-1 break-words">{error}</p>
        </div>
      )}
    </div>
  )
}
