'use client'

import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import Link from 'next/link'

const TOKEN_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS || '') as `0x${string}`

interface WatchAssetParams {
  type: 'ERC20'
  options: {
    address: string
    symbol: string
    decimals: number
  }
}

export default function ImportTokenPage() {
  const [status, setStatus] = useState<'loading' | 'prompting' | 'success' | 'error' | 'no-metamask'>('loading')
  const [errorMessage, setErrorMessage] = useState<string>('')
  
  useEffect(() => {
    const addToken = async () => {
      // Wait a moment for page to fully load
      await new Promise(resolve => setTimeout(resolve, 300))
      
      if (typeof window.ethereum !== 'undefined') {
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
            setStatus('error')
            setErrorMessage('Token import was cancelled')
          }
        } catch (error) {
          setStatus('error')
          const message = error instanceof Error ? error.message : 'Failed to add token'
          setErrorMessage(message)
        }
      } else {
        setStatus('no-metamask')
      }
    }
    
    addToken()
  }, [])
  
  const handleRetry = async () => {
    setStatus('loading')
    setErrorMessage('')
    
    try {
      if (typeof window.ethereum !== 'undefined') {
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
          setStatus('error')
          setErrorMessage('Token import was cancelled')
        }
      } else {
        setStatus('no-metamask')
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Import WHAT
          </h1>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          {status === 'loading' && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
              <p className="mt-4 text-gray-600 dark:text-gray-400">Initializing...</p>
            </div>
          )}
          
          {status === 'prompting' && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">⏳</div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                Check MetaMask
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Approve the token import in MetaMask to continue
              </p>
            </div>
          )}
          
          {status === 'success' && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">✅</div>
              <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                Success!
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                WHAT has been added to your MetaMask wallet
              </p>
            </div>
          )}
          
          {status === 'error' && (
            <div className="text-center py-8 space-y-4">
              <div className="text-6xl mb-4">❌</div>
              <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                Error
              </p>
              <p className="text-sm text-red-800 dark:text-red-200 break-words px-4">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
          
          {status === 'no-metamask' && (
            <div className="text-center py-8 space-y-4">
              <div className="text-6xl mb-4">🦊</div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                MetaMask Not Detected
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 px-4">
                Please scan this QR code with your MetaMask mobile app to access this page:
              </p>
              <div className="flex justify-center mt-4">
                <div className="bg-white p-3 rounded-lg">
                  <QRCodeSVG
                    value="https://metamask.app.link/dapp/ansbach.vercel.app/import-token"
                    size={200}
                    level="M"
                    includeMargin={true}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <p className="text-xs text-center text-gray-600 dark:text-gray-400 mb-2">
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
            className="text-purple-600 dark:text-purple-400 hover:underline"
          >
            ← Back to Faucet
          </Link>
        </div>
      </main>
    </div>
  )
}
