'use client'

import { useEffect, useRef, useState } from 'react'
import { Wallet, ExternalLink, Copy, LogOut, Check } from 'lucide-react'

const REMEMBER_KEY = 'walletConnected'

const CHAINS: Record<number, { name: string; symbol: string; explorer: string }> = {
  1: { name: 'Ethereum', symbol: 'ETH', explorer: 'https://etherscan.io' },
  11155111: { name: 'Sepolia (test)', symbol: 'ETH', explorer: 'https://sepolia.etherscan.io' },
  56: { name: 'BNB Chain', symbol: 'BNB', explorer: 'https://bscscan.com' },
  137: { name: 'Polygon', symbol: 'POL', explorer: 'https://polygonscan.com' },
  42161: { name: 'Arbitrum', symbol: 'ETH', explorer: 'https://arbiscan.io' },
  8453: { name: 'Base', symbol: 'ETH', explorer: 'https://basescan.org' },
}

// Энэ товч зөвхөн хаяг, үлдэгдлийг уншина. Гүйлгээ хийх, гарын үсэг зурах хүсэлт илгээдэггүй.
export default function WalletButton() {
  const [address, setAddress] = useState('')
  const [chainId, setChainId] = useState(0)
  const [balance, setBalance] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [installUrl, setInstallUrl] = useState('')
  const box = useRef<HTMLDivElement>(null)

  // Refresh хийсний дараа холболтоо сэргээж, MetaMask дотор хаяг солиход дагаж өөрчлөгдөнө
  useEffect(() => {
    const ethereum = window.ethereum
    if (!ethereum) return
    const onAccounts = (accounts: unknown) => {
      if (!localStorage.getItem(REMEMBER_KEY)) return
      setAddress((accounts as string[])[0] ?? '')
    }
    const onChain = (id: unknown) => setChainId(Number(id))

    ethereum.on('accountsChanged', onAccounts)
    ethereum.on('chainChanged', onChain)
    if (localStorage.getItem(REMEMBER_KEY)) {
      // eth_accounts цонх нээхгүйгээр өмнө зөвшөөрсөн хаягийг өгнө
      ethereum.request({ method: 'eth_accounts' }).then(onAccounts).catch(() => {})
    }
    return () => {
      ethereum.removeListener('accountsChanged', onAccounts)
      ethereum.removeListener('chainChanged', onChain)
    }
  }, [])

  // Хаяг, сүлжээ солигдох болон цэс нээх бүрт үлдэгдлийг шинэчилнэ
  useEffect(() => {
    const ethereum = window.ethereum
    if (!address || !ethereum) return
    let stale = false
    setBalance(null)
    Promise.all([
      ethereum.request({ method: 'eth_chainId' }),
      ethereum.request({ method: 'eth_getBalance', params: [address, 'latest'] }),
    ])
      .then(([id, wei]) => {
        if (stale) return
        setChainId(Number(id))
        setBalance(Number(wei) / 1e18)
      })
      .catch(() => {})
    return () => {
      stale = true
    }
  }, [address, chainId, open])

  // Гадна талд дарах эсвэл Escape дарахад цэс хаагдана
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const connect = async () => {
    setError('')
    const ethereum = window.ethereum
    if (!ethereum) {
      // Утсан дээр өргөтгөл байдаггүй тул сайтыг MetaMask апп дотор нээнэ
      const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent)
      setInstallUrl(
        mobile
          ? `https://metamask.app.link/dapp/${window.location.host}`
          : 'https://metamask.io/download'
      )
      setOpen(true)
      return
    }
    setInstallUrl('')
    setConnecting(true)
    try {
      const accounts = (await ethereum.request({ method: 'eth_requestAccounts' })) as string[]
      if (accounts[0]) {
        localStorage.setItem(REMEMBER_KEY, '1')
        setAddress(accounts[0])
        setOpen(false)
      }
    } catch (err) {
      const code = (err as { code?: number } | null)?.code
      setError(
        code === 4001
          ? 'Connection was cancelled'
          : code === -32002
            ? 'MetaMask is already waiting for you. Open it from the browser toolbar'
            : 'Could not connect. Please try again'
      )
      setOpen(true)
    } finally {
      setConnecting(false)
    }
  }

  const disconnect = () => {
    localStorage.removeItem(REMEMBER_KEY)
    setAddress('')
    setOpen(false)
    // Зөвшөөрлийг MetaMask талд ч цуцална (хуучин хувилбар дэмжихгүй байж болно)
    window.ethereum
      ?.request({ method: 'wallet_revokePermissions', params: [{ eth_accounts: {} }] })
      .catch(() => {})
  }

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Хаяг цэсэнд бүтнээрээ харагддаг тул гараар хуулж болно
    }
  }

  const chain = CHAINS[chainId]
  const menu = 'absolute right-0 top-full mt-2 w-72 bg-dark-800 border border-dark-600 rounded-xl shadow-xl z-50'
  const item = 'w-full flex items-center gap-3 px-3 py-2 hover:bg-dark-700 rounded-lg transition-colors'

  if (!address) {
    return (
      <div className="relative" ref={box}>
        <button
          onClick={connect}
          disabled={connecting}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-green to-accent-blue text-dark-900 font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          <Wallet className="w-4 h-4" />
          <span>{connecting ? 'Connecting...' : 'Connect Wallet'}</span>
        </button>

        {open && error && (
          <p role="alert" className={`${menu} p-4 text-sm text-accent-red`}>{error}</p>
        )}
        {open && !error && installUrl && (
          <div className={`${menu} p-4 space-y-3`}>
            <p className="font-semibold">MetaMask not found</p>
            <p className="text-sm text-dark-400">
              Install MetaMask, create a wallet, then reload this page and press Connect Wallet again.
            </p>
            <a
              href={installUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center justify-center gap-2"
            >
              Get MetaMask <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="relative" ref={box}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-2 px-4 py-2 bg-dark-700 border border-dark-600 rounded-lg hover:border-dark-500 transition-colors"
      >
        <div className="w-2 h-2 bg-accent-green rounded-full"></div>
        <span className="font-medium">{`${address.slice(0, 6)}...${address.slice(-4)}`}</span>
      </button>

      {open && (
        <div className={menu}>
          <div className="p-4 border-b border-dark-600 space-y-3">
            <div>
              <p className="text-sm text-dark-400">Connected Wallet</p>
              <p className="font-mono text-sm mt-1 break-all">{address}</p>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-dark-400">Network</span>
              <span>{chain?.name ?? (chainId ? `Chain ${chainId}` : '—')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-dark-400">Balance</span>
              <span className="font-semibold">
                {balance == null
                  ? '—'
                  : `${balance.toLocaleString('en-US', { maximumFractionDigits: 6 })} ${chain?.symbol ?? ''}`}
              </span>
            </div>
          </div>
          <div className="p-2">
            <button onClick={copyAddress} className={item}>
              {copied ? <Check className="w-4 h-4 text-accent-green" /> : <Copy className="w-4 h-4 text-dark-400" />}
              <span>{copied ? 'Copied!' : 'Copy Address'}</span>
            </button>
            {chain && (
              <a href={`${chain.explorer}/address/${address}`} target="_blank" rel="noopener noreferrer" className={item}>
                <ExternalLink className="w-4 h-4 text-dark-400" />
                <span>View on Explorer</span>
              </a>
            )}
            <button onClick={disconnect} className={`${item} text-accent-red`}>
              <LogOut className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// TypeScript declaration for window.ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (params: unknown) => void) => void
      removeListener: (event: string, callback: (params: unknown) => void) => void
    }
  }
}
