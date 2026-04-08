export const BALANCE_CLAIMER_ADDRESS =
  "0x0ca4c7a370e0155c77a33e78443a54d749e0bc21" as const;

export const BALANCE_CLAIMER_ABI = [
  {
    name: "claim",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_proof", type: "bytes32[]" },
      { name: "_user", type: "address" },
      { name: "_ethBalance", type: "uint256" },
      {
        name: "_erc20Claim",
        type: "tuple[]",
        components: [
          { name: "token", type: "address" },
          { name: "balance", type: "uint256" },
        ],
      },
    ],
    outputs: [],
  },
  {
    name: "canClaim",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "_proof", type: "bytes32[]" },
      { name: "_user", type: "address" },
      { name: "_ethBalance", type: "uint256" },
      {
        name: "_erc20Claim",
        type: "tuple[]",
        components: [
          { name: "token", type: "address" },
          { name: "balance", type: "uint256" },
        ],
      },
    ],
    outputs: [{ name: "_canClaimTokens", type: "bool" }],
  },
  {
    name: "claimed",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "_user", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

export const KNOWN_TOKENS: Record<
  string,
  { symbol: string; name: string; decimals: number }
> = {
  "0x6b175474e89094c44da98b954eedeac495271d0f": {
    symbol: "DAI",
    name: "Dai Stablecoin",
    decimals: 18,
  },
};
