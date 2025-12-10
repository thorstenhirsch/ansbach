import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { createWalletClient, createPublicClient, http, parseEther } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { sepolia } from 'viem/chains'
import { faucetAbi } from '@/lib/faucet-abi'

const TOKEN_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS as `0x${string}` | undefined
const ALCHEMY_RPC_URL = process.env.NEXT_PUBLIC_ALCHEMY_RPC_URL || ''
const COOLDOWN_BLOCKS = 100

// In-memory storage for last request blocks
// In production, use Redis or database
const lastRequestBlocks = new Map<string, bigint>()

// Create public client for reading blockchain data
const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(ALCHEMY_RPC_URL),
})

export async function POST(request: NextRequest) {
  try {
    // Check for private key at runtime
    const PRIVATE_KEY = process.env.PRIVATE_KEY as `0x${string}` | undefined
    
    if (!PRIVATE_KEY) {
      return NextResponse.json(
        { error: 'Server configuration error: PRIVATE_KEY not set' },
        { status: 500 }
      )
    }

    if (!TOKEN_CONTRACT_ADDRESS) {
      return NextResponse.json(
        { error: 'Server configuration error: TOKEN_CONTRACT_ADDRESS not set' },
        { status: 500 }
      )
    }

    // Create wallet client at runtime
    const account = privateKeyToAccount(PRIVATE_KEY)
    const walletClient = createWalletClient({
      account,
      chain: sepolia,
      transport: http(ALCHEMY_RPC_URL),
    })

    const body = await request.json()
    const { userAddress } = body

    if (!userAddress || typeof userAddress !== 'string') {
      return NextResponse.json(
        { error: 'Invalid userAddress parameter' },
        { status: 400 }
      )
    }

    // Validate Ethereum address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(userAddress)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      )
    }

    // Get current block number
    const currentBlock = await publicClient.getBlockNumber()

    // Check cooldown period
    const lastRequestBlock = lastRequestBlocks.get(userAddress.toLowerCase()) || 0n
    const blocksSinceLastRequest = currentBlock - lastRequestBlock
    
    if (lastRequestBlock > 0n && blocksSinceLastRequest < BigInt(COOLDOWN_BLOCKS)) {
      const blocksRemaining = BigInt(COOLDOWN_BLOCKS) - blocksSinceLastRequest
      return NextResponse.json(
        {
          error: 'Cooldown period not elapsed',
          blocksRemaining: Number(blocksRemaining),
          currentBlock: Number(currentBlock),
          lastRequestBlock: Number(lastRequestBlock),
          cooldownBlocks: COOLDOWN_BLOCKS,
        },
        { status: 429 }
      )
    }

    // Transfer 1.0 token (with 18 decimals = 1e18 wei) to the user
    // Using transfer() method from ERC-20 standard
    const amount = parseEther('1.0') // 1000000000000000000 wei
    
    const hash = await walletClient.writeContract({
      address: TOKEN_CONTRACT_ADDRESS,
      abi: faucetAbi,
      functionName: 'transfer',
      args: [userAddress as `0x${string}`, amount],
    })

    // Update last request block for this address
    lastRequestBlocks.set(userAddress.toLowerCase(), currentBlock)

    return NextResponse.json({
      success: true,
      transactionHash: hash,
      message: '1.0 WHAT token sent successfully',
      amount: '1.0',
      currentBlock: Number(currentBlock),
    })
  } catch (error) {
    console.error('Faucet error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to send tokens'
    const errorDetails = (error as { shortMessage?: string; details?: string })?.shortMessage || 
                        (error as { details?: string })?.details || 
                        String(error)
    
    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
      },
      { status: 500 }
    )
  }
}

// GET endpoint to check cooldown status for an address
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const address = searchParams.get('address')

    if (!address || typeof address !== 'string') {
      return NextResponse.json(
        { error: 'Missing address parameter' },
        { status: 400 }
      )
    }

    // Validate Ethereum address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      )
    }

    // Get current block number
    const currentBlock = await publicClient.getBlockNumber()

    // Get last request block for this address
    const lastRequestBlock = lastRequestBlocks.get(address.toLowerCase()) || 0n
    
    let blocksRemaining = 0
    let canRequest = true

    if (lastRequestBlock > 0n) {
      const blocksSinceLastRequest = currentBlock - lastRequestBlock
      if (blocksSinceLastRequest < BigInt(COOLDOWN_BLOCKS)) {
        blocksRemaining = Number(BigInt(COOLDOWN_BLOCKS) - blocksSinceLastRequest)
        canRequest = false
      }
    }

    return NextResponse.json({
      address,
      currentBlock: Number(currentBlock),
      lastRequestBlock: Number(lastRequestBlock),
      blocksRemaining,
      canRequest,
      cooldownBlocks: COOLDOWN_BLOCKS,
    })
  } catch (error) {
    console.error('Faucet status check error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to check faucet status'
    const errorDetails = (error as { shortMessage?: string; details?: string })?.shortMessage || 
                        (error as { details?: string })?.details || 
                        String(error)
    
    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
      },
      { status: 500 }
    )
  }
}
