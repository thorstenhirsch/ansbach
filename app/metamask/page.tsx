'use client'

import { QRCodeSVG } from 'qrcode.react'

export default function MetaMaskPage() {
  // MetaMask download link that works for both iOS and Android
  const metamaskUrl = 'https://metamask.io/download/'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-orange-50 to-amber-100 dark:from-gray-900 dark:to-gray-800">
      <main className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Install MetaMask
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Scan to download MetaMask mobile app
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-4">
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-lg">
              <QRCodeSVG
                value={metamaskUrl}
                size={256}
                level="M"
                includeMargin={true}
              />
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Download Link:
            </p>
            <a
              href={metamaskUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-600 dark:text-orange-400 hover:underline font-mono text-sm break-all block"
            >
              {metamaskUrl}
            </a>
          </div>

        </div>
      </main>
    </div>
  )
}
