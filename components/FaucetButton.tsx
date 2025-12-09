'use client'

import { useBlockNumber, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { faucetAbi } from '@/lib/faucet-abi'
import { useMemo, useState } from 'react'

const TOKEN_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS as `0x${string}`
const COOLDOWN_BLOCKS = 100
const BLOCK_TIME_SECONDS = 12

interface FaucetButtonProps {
  address: `0x${string}`
}

export function FaucetButton({ address }: FaucetButtonProps) {
  const [error, setError] = useState<string | null>(null)

  // Watch current block number
  const { data: currentBlock } = useBlockNumber({
    watch: true,
    chainId: sepolia.id,
  })

  // Read last request block for this address
  const { data: lastRequestBlock } = useReadContract({
    address: TOKEN_CONTRACT_ADDRESS,
    abi: faucetAbi,
    functionName: 'lastRequestBlock',
    args: [address],
    chainId: sepolia.id,
  })

  // Calculate blocks remaining
  const blocksRemaining = useMemo(() => {
    if (!currentBlock || lastRequestBlock === undefined) return null
    
    // First time users (lastRequestBlock == 0) can request immediately
    if (lastRequestBlock === 0n) return 0
    
    const elapsed = Number(currentBlock - lastRequestBlock)
    const remaining = COOLDOWN_BLOCKS - elapsed
    return Math.max(0, remaining)
  }, [currentBlock, lastRequestBlock])

  // Calculate estimated time remaining
  const timeRemaining = useMemo(() => {
    if (blocksRemaining === null || blocksRemaining === 0) return null
    
    const totalSeconds = blocksRemaining * BLOCK_TIME_SECONDS
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    
    return { minutes, seconds }
  }, [blocksRemaining])

  // Request tokens
  const { writeContract, data: hash, isPending } = useWriteContract({
    mutation: {
      onError: (err) => {
        setError(err.message)
      },
      onSuccess: () => {
        setError(null)
      },
    },
  })

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  const handleRequest = () => {
    setError(null)
    writeContract({
      address: TOKEN_CONTRACT_ADDRESS,
      abi: faucetAbi,
      functionName: 'requestTokens',
      chainId: sepolia.id,
    })
  }

  const canRequest = blocksRemaining === 0
  const isLoading = isPending || isConfirming

  return (
    <div className="space-y-4">
      <button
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
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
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
            {isPending ? 'Confirming...' : 'Processing...'}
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
