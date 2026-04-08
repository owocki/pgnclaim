"use client";

import { useEffect, useState, useCallback } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatEther, type Address, type Hex } from "viem";
import {
  BALANCE_CLAIMER_ADDRESS,
  BALANCE_CLAIMER_ABI,
  KNOWN_TOKENS,
} from "@/config/contracts";

interface ProofResponse {
  eligible: boolean;
  address?: string;
  proof?: string[];
  ethBalance?: string;
  erc20Claims?: { token: string; balance: string }[];
}

function formatTokenBalance(balance: string, decimals: number): string {
  const val = formatEther(BigInt(balance));
  const num = parseFloat(val);
  if (decimals !== 18) {
    // For non-18-decimal tokens, recalculate
    const adjusted = Number(BigInt(balance)) / 10 ** decimals;
    return adjusted.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  }
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
}

export function ClaimCard() {
  const { address, isConnected } = useAccount();
  const [proofData, setProofData] = useState<ProofResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProof = useCallback(async (addr: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/proof?address=${addr}`);
      if (!res.ok) {
        throw new Error("Failed to fetch proof data");
      }
      const data: ProofResponse = await res.json();
      setProofData(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to check eligibility");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (address) {
      fetchProof(address);
    } else {
      setProofData(null);
      setError(null);
    }
  }, [address, fetchProof]);

  // Check if already claimed
  const { data: alreadyClaimed, isLoading: claimedLoading } = useReadContract({
    address: BALANCE_CLAIMER_ADDRESS,
    abi: BALANCE_CLAIMER_ABI,
    functionName: "claimed",
    args: address ? [address] : undefined,
    query: { enabled: !!address && !!proofData?.eligible },
  });

  // Prepare claim transaction
  const { writeContract, data: txHash, isPending: isClaiming, error: claimError } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  function handleClaim() {
    if (!proofData?.eligible || !proofData.proof || !proofData.address) return;

    const proof = proofData.proof as Hex[];
    const user = proofData.address as Address;
    const ethBalance = BigInt(proofData.ethBalance || "0");
    const erc20Claims = (proofData.erc20Claims || []).map((c) => ({
      token: c.token as Address,
      balance: BigInt(c.balance),
    }));

    writeContract({
      address: BALANCE_CLAIMER_ADDRESS,
      abi: BALANCE_CLAIMER_ABI,
      functionName: "claim",
      args: [proof, user, ethBalance, erc20Claims],
    });
  }

  if (!isConnected) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-lg">
          Connect your wallet above to check your PGN claim eligibility.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-emerald-500 border-r-transparent" />
        <p className="mt-4 text-gray-400">
          Loading proof data (this may take a moment on first load)...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-6 text-center">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => address && fetchProof(address)}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (proofData && !proofData.eligible) {
    return (
      <div className="rounded-xl border border-gray-700 bg-gray-900/50 p-8 text-center">
        <div className="text-5xl mb-4">-</div>
        <h2 className="text-xl font-semibold text-gray-300">
          No Claim Found
        </h2>
        <p className="mt-2 text-gray-500">
          Address{" "}
          <span className="font-mono text-sm text-gray-400">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </span>{" "}
          does not have any claimable funds from PGN.
        </p>
      </div>
    );
  }

  if (!proofData?.eligible) return null;

  const ethAmount = formatEther(BigInt(proofData.ethBalance || "0"));
  const ethNum = parseFloat(ethAmount);
  const hasErc20 =
    proofData.erc20Claims && proofData.erc20Claims.length > 0;

  const claimed = alreadyClaimed === true;

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-gray-900/50 overflow-hidden">
      {/* Header */}
      <div className="bg-emerald-950/30 border-b border-emerald-500/20 px-6 py-4">
        <h2 className="text-lg font-semibold text-emerald-400">
          Claimable Funds Found
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          Address:{" "}
          <span className="font-mono text-gray-300">{proofData.address}</span>
        </p>
      </div>

      {/* Balances */}
      <div className="p-6 space-y-4">
        {/* ETH Balance */}
        <div className="flex items-center justify-between rounded-lg bg-gray-800/50 px-5 py-4">
          <div>
            <p className="text-sm text-gray-400">ETH Balance</p>
            <p className="text-2xl font-bold text-white">
              {ethNum.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 6,
              })}{" "}
              <span className="text-lg text-gray-400">ETH</span>
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-blue-900/50 flex items-center justify-center">
            <span className="text-lg font-bold text-blue-400">E</span>
          </div>
        </div>

        {/* ERC-20 Balances */}
        {hasErc20 &&
          proofData.erc20Claims!.map((claim, i) => {
            const tokenInfo =
              KNOWN_TOKENS[claim.token.toLowerCase()] || {
                symbol: "TOKEN",
                name: claim.token.slice(0, 10) + "...",
                decimals: 18,
              };
            return (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg bg-gray-800/50 px-5 py-4"
              >
                <div>
                  <p className="text-sm text-gray-400">{tokenInfo.name}</p>
                  <p className="text-2xl font-bold text-white">
                    {formatTokenBalance(claim.balance, tokenInfo.decimals)}{" "}
                    <span className="text-lg text-gray-400">
                      {tokenInfo.symbol}
                    </span>
                  </p>
                </div>
                <div className="h-10 w-10 rounded-full bg-yellow-900/50 flex items-center justify-center">
                  <span className="text-lg font-bold text-yellow-400">
                    {tokenInfo.symbol[0]}
                  </span>
                </div>
              </div>
            );
          })}

        {/* Status / Claim Button */}
        {claimedLoading ? (
          <div className="text-center py-4">
            <p className="text-gray-400">Checking claim status...</p>
          </div>
        ) : claimed ? (
          <div className="rounded-lg bg-gray-800/50 border border-gray-600 px-5 py-4 text-center">
            <p className="text-gray-400 font-medium">
              Already Claimed
            </p>
            <p className="text-sm text-gray-500 mt-1">
              These funds have already been claimed for this address.
            </p>
          </div>
        ) : isConfirmed ? (
          <div className="rounded-lg bg-emerald-950/30 border border-emerald-500/30 px-5 py-4 text-center">
            <p className="text-emerald-400 font-medium text-lg">
              Claim Successful!
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Your funds have been sent to your wallet.
            </p>
            {txHash && (
              <a
                href={`https://etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-sm text-emerald-400 hover:text-emerald-300 underline"
              >
                View on Etherscan
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={handleClaim}
              disabled={isClaiming || isConfirming}
              className="w-full rounded-lg bg-emerald-600 px-6 py-4 text-lg font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isClaiming
                ? "Confirm in Wallet..."
                : isConfirming
                ? "Confirming..."
                : "Claim Funds"}
            </button>

            {claimError && (
              <p className="text-red-400 text-sm text-center">
                {claimError.message.includes("User rejected")
                  ? "Transaction rejected by user."
                  : "Claim failed. Please try again."}
              </p>
            )}

            <p className="text-xs text-gray-500 text-center">
              This will send a transaction on Ethereum Mainnet. You will need
              ETH for gas fees.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
