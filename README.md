# PGN Claim

Claim your ETH and token balances from the now-defunct [Public Goods Network (PGN)](https://publicgoods.network/).

PGN has shut down, but funds have been made claimable on Ethereum Mainnet via a Merkle proof contract. This app lets you connect your wallet, check eligibility, and claim in one click.

## How It Works

1. Connect your wallet
2. The app looks up your address against the official [proof data](https://docs.publicgoods.network/funds-proofs.txt)
3. If eligible, you'll see your claimable ETH and any ERC-20 tokens (e.g. DAI)
4. Click "Claim Funds" to submit the transaction on Ethereum Mainnet

Claims go through the [BalanceClaimer](https://etherscan.io/address/0x0ca4c7a370e0155c77a33e78443a54d749e0bc21#code) contract, which verifies a Merkle proof and releases your funds.

## Setup

```bash
# Install dependencies
npm install

# Set your WalletConnect project ID (get one at https://cloud.walletconnect.com)
echo 'NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id_here' > .env.local

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- [Next.js](https://nextjs.org/) 14 (App Router)
- [wagmi](https://wagmi.sh/) v2 + [viem](https://viem.sh/) v2
- [RainbowKit](https://www.rainbowkit.com/) v2
- [Tailwind CSS](https://tailwindcss.com/)

## References

- [Claiming Old Funds - PGN Docs](https://docs.publicgoods.network/using-pgn/claiming-old-funds)
- [BalanceClaimer contract on Etherscan](https://etherscan.io/address/0x0ca4c7a370e0155c77a33e78443a54d749e0bc21#code)
