'use client'

import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { useAccount } from 'wagmi'

const TOKEN_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS!

export default function ImportPage() {
  const { isConnected } = useAccount()
  
  // Use ethereum: scheme which MetaMask can handle
  // This creates a deep link that opens MetaMask with the contract address
  const metamaskDeepLink = `https://metamask.app.link/dapp/ansbach.vercel.app/import`
  
  const handleAddToken = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const wasAdded = await window.ethereum.request({
          method: 'wallet_watchAsset',
          params: {
            type: 'ERC20',
            options: {
              address: TOKEN_CONTRACT_ADDRESS,
              symbol: 'WHAT',
              decimals: 18,
            },
          },
        })
        if (wasAdded) {
          alert('WHAT token added successfully!')
        }
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      <main className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Import WHAT Token
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Scan with MetaMask to add WHAT token
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          {isConnected ? (
            <>
              <div className="text-center space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click the button below to add WHAT token to your MetaMask wallet
                </p>
                <button
                  onClick={handleAddToken}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Add WHAT Token to MetaMask
                </button>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-3">
                  Or scan this QR code on mobile:
                </p>
                <div className="flex justify-center">
                  <div className="bg-white p-4 rounded-lg">
                    <QRCodeSVG
                      value={metamaskDeepLink}
                      size={200}
                      level="M"
                      includeMargin={true}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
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
              
              <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                <p className="mb-2">Scan this QR code with your phone to visit this page, then connect your wallet to add the token.</p>
              </div>
            </>
          )}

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
