'use client'

import { useAccount, useConnect, useDisconnect, useReadContract, useSwitchChain } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { formatUnits } from 'viem'
import { faucetAbi } from '@/lib/faucet-abi'
import { FaucetButton } from '@/components/FaucetButton'
import Link from 'next/link'
import { useEffect } from 'react'

const TOKEN_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS || '') as `0x${string}`

export default function Home() {
  const { address, chain, isConnected } = useAccount()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()
  const { switchChain } = useSwitchChain()

  const { data: balance } = useReadContract({
    address: TOKEN_CONTRACT_ADDRESS,
    abi: faucetAbi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  })

  const { data: totalSupply } = useReadContract({
    address: TOKEN_CONTRACT_ADDRESS,
    abi: faucetAbi,
    functionName: 'totalSupply',
    query: {
      enabled: true,
    },
  })

  // Auto-switch to Sepolia if connected to wrong chain
  useEffect(() => {
    if (isConnected && chain?.id !== sepolia.id) {
      switchChain?.({ chainId: sepolia.id })
    }
  }, [isConnected, chain?.id, switchChain])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Connection Status Indicator - Fixed top-right */}
      {isConnected && address && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-4 py-2 rounded-lg shadow-lg">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-sm font-semibold">Connected</span>
        </div>
      )}

      <main className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            WHAT Faucet
          </h1>
          <h2>Wertloser Hochschule Ansbach Token</h2>
          {totalSupply && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Supply: {Number(formatUnits(totalSupply, 18)).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} WHAT
            </p>
          )}
          <br />
          <p className="text-gray-600 dark:text-gray-300">
            <b>Get 1.0 WHAT on Sepolia testnet:</b>
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          {!isConnected ? (
            <div className="space-y-4">
              <p className="text-center text-gray-600 dark:text-gray-300">
                Connect your wallet to get started
              </p>
              {connectors.map((connector) => (
                <button
                  key={connector.id}
                  type="button"
                  onClick={() => connect({ connector })}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Connect with {connector.name}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Connected Address:
                </p>
                <p className="text-xs font-mono bg-gray-100 dark:bg-gray-700 p-2 rounded break-all">
                  {address}
                </p>
              </div>

              {chain?.id !== sepolia.id && (
                <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-700 text-yellow-800 dark:text-yellow-200 px-4 py-3 rounded">
                  <p className="text-sm">
                    Please switch to Sepolia network
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your WHAT Balance:
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {balance ? formatUnits(balance, 18) : '0.0'} WHAT
                </p>
              </div>

              {address && <FaucetButton address={address} />}

              <button
                type="button"
                onClick={() => disconnect()}
                className="w-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            href="/import"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Import WHAT to MetaMask →
          </Link>
        </div>
      </main>
    </div>
  )
}
