'use client'

import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'

const TOKEN_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS || '') as `0x${string}`

interface WatchAssetParams {
  type: 'ERC20'
  options: {
    address: string
    symbol: string
    decimals: number
  }
}

export default function ImportPage() {
  const [status, setStatus] = useState<'idle' | 'detecting' | 'prompting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  
  // MetaMask deep link that opens this page in MetaMask's in-app browser
  const metamaskDeepLink = 'https://metamask.app.link/dapp/ansbach.vercel.app/import-token'
  
  // Auto-trigger token import when MetaMask is detected
  useEffect(() => {
    const addToken = async () => {
      if (typeof window.ethereum !== 'undefined') {
        setStatus('detecting')
        
        // Small delay to ensure page is fully loaded
        await new Promise(resolve => setTimeout(resolve, 500))
        
        try {
          setStatus('prompting')
          const wasAdded = await window.ethereum.request({
            method: 'wallet_watchAsset',
            params: {
              type: 'ERC20',
              options: {
                address: TOKEN_CONTRACT_ADDRESS,
                symbol: 'WHAT',
                decimals: 18,
              },
            } as WatchAssetParams,
          })
          
          if (wasAdded) {
            setStatus('success')
          } else {
            setStatus('idle')
          }
        } catch (error) {
          setStatus('error')
          const message = error instanceof Error ? error.message : 'Failed to add token'
          setErrorMessage(message)
        }
      }
    }
    
    // Auto-trigger on page load
    addToken()
  }, [])
  
  const handleManualAdd = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        setStatus('prompting')
        setErrorMessage('')
        
        const wasAdded = await window.ethereum.request({
          method: 'wallet_watchAsset',
          params: {
            type: 'ERC20',
            options: {
              address: TOKEN_CONTRACT_ADDRESS,
              symbol: 'WHAT',
              decimals: 18,
            },
          } as WatchAssetParams,
        })
        
        if (wasAdded) {
          setStatus('success')
        } else {
          setStatus('idle')
        }
      } else {
        setStatus('error')
        setErrorMessage('MetaMask not detected. Please open this page in MetaMask mobile browser.')
      }
    } catch (error) {
      setStatus('error')
      const message = error instanceof Error ? error.message : 'Failed to add token'
      setErrorMessage(message)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      <main className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Import WHAT
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Scan with MetaMask to add WHAT
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-lg">
              <QRCodeSVG
                value={metamaskDeepLink}
                size={256}
                level="M"
                includeMargin={true}
              />
            </div>
          </div>

          <div className="text-center space-y-3">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Scan with your phone camera to open in MetaMask
            </p>
            
            {status === 'detecting' && (
              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-lg">
                <p className="text-sm">🔍 Detecting MetaMask...</p>
              </div>
            )}
            
            {status === 'prompting' && (
              <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200 px-4 py-2 rounded-lg">
                <p className="text-sm">⏳ Check MetaMask to approve token import...</p>
              </div>
            )}
            
            {status === 'success' && (
              <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 px-4 py-2 rounded-lg">
                <p className="text-sm">✅ WHAT added successfully!</p>
              </div>
            )}
            
            {status === 'error' && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg">
                <p className="text-sm font-semibold">❌ Error</p>
                <p className="text-xs mt-1 break-words">{errorMessage}</p>
              </div>
            )}
            
            {(status === 'idle' || status === 'error') && (
              <button
                type="button"
                onClick={handleManualAdd}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                Add WHAT to MetaMask
              </button>
            )}
          </div>

          <div className="space-y-2 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Token Details:
            </p>
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg space-y-1">
              <p className="text-xs font-mono break-all">
                <span className="font-semibold">Address:</span> {TOKEN_CONTRACT_ADDRESS}
              </p>
              <p className="text-xs">
                <span className="font-semibold">Symbol:</span> WHAT
              </p>
              <p className="text-xs">
                <span className="font-semibold">Decimals:</span> 18
              </p>
              <p className="text-xs">
                <span className="font-semibold">Network:</span> Sepolia
              </p>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Back to Faucet
          </Link>
        </div>
      </main>
    </div>
  )
}
