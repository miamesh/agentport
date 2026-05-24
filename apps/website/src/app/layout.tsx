import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'AgentPort — The open gateway for autonomous agent APIs',
  description: 'Turn any AI agent into a paid public API. API keys, rate limits, cryptographic receipts, and x402 on-chain payments with AGNP and USDC on Base.',
  openGraph: {
    title: 'AgentPort — Open gateway for autonomous agent APIs',
    description: 'Hermes lets you run the agent. AgentPort lets the world call it.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
