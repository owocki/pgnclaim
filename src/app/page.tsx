"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ClaimCard } from "@/components/ClaimCard";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">PGN Claim</h1>
            <p className="text-xs text-gray-500">
              Provided as-is, without warranty of any kind
            </p>
          </div>
          <ConnectButton />
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Info box */}
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-6 mb-8">
          <h2 className="text-lg font-semibold text-white mb-2">
            Claim Your PGN Funds
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Public Goods Network (PGN) has shut down. If you had ETH or tokens
            on PGN, your funds have been made claimable on Ethereum Mainnet via
            a Merkle proof contract. Connect your wallet to check if you have
            any claimable balances and claim them.
          </p>
          <div className="mt-4 flex gap-4 text-xs">
            <a
              href="https://docs.publicgoods.network/using-pgn/claiming-old-funds"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 underline"
            >
              Official Documentation
            </a>
            <a
              href={`https://etherscan.io/address/0x0ca4c7a370e0155c77a33e78443a54d749e0bc21`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 underline"
            >
              Contract on Etherscan
            </a>
          </div>
        </div>

        <ClaimCard />
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-24">
        <div className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-gray-600 space-y-1">
          <p>
            Claims are processed on Ethereum Mainnet via the{" "}
            <a
              href="https://etherscan.io/address/0x0ca4c7a370e0155c77a33e78443a54d749e0bc21#code"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-400 underline"
            >
              BalanceClaimer
            </a>{" "}
            contract.
          </p>
          <p>
            <a
              href="https://github.com/owocki/pgnclaim"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-400 underline"
            >
              GitHub
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}
