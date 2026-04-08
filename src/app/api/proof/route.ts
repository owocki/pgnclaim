import { NextRequest, NextResponse } from "next/server";

interface ProofData {
  address: string;
  proof: string[];
  ethBalance: string;
  erc20Claims: { token: string; balance: string }[];
}

const PROOFS_URL = "https://docs.publicgoods.network/funds-proofs.txt";

let proofCache: Map<string, ProofData> | null = null;
let fetchPromise: Promise<Map<string, ProofData>> | null = null;

function parseProofLine(line: string): string[] {
  // Format: Proof: [0x...,0x...,...]
  const match = line.match(/^Proof:\s*\[(.+)\]$/);
  if (!match) return [];
  return match[1].split(",").map((h) => h.trim());
}

function parseArgsLine(line: string): {
  address: string;
  ethBalance: string;
  erc20Claims: { token: string; balance: string }[];
} {
  // Format: Args: address: 0x..., uint256(ethBalance): 123, tuple(address,uint256)[]: [["0x...", "123"]]
  const addressMatch = line.match(/address:\s*(0x[a-fA-F0-9]{40})/);
  const ethMatch = line.match(/uint256\(ethBalance\):\s*(\d+)/);
  const tupleMatch = line.match(/tuple\(address,uint256\)\[\]:\s*(\[.*\])$/);

  const address = addressMatch ? addressMatch[1] : "";
  const ethBalance = ethMatch ? ethMatch[1] : "0";
  const erc20Claims: { token: string; balance: string }[] = [];

  if (tupleMatch) {
    const tupleStr = tupleMatch[1];
    // Parse [["0xAddr", "balance"], ["0xAddr2", "balance2"]]
    if (tupleStr !== "[]") {
      const pairRegex = /\["(0x[a-fA-F0-9]{40})",\s*"(\d+)"\]/g;
      let pairMatch;
      while ((pairMatch = pairRegex.exec(tupleStr)) !== null) {
        erc20Claims.push({ token: pairMatch[1], balance: pairMatch[2] });
      }
    }
  }

  return { address, ethBalance, erc20Claims };
}

async function fetchAndParseProofs(): Promise<Map<string, ProofData>> {
  const response = await fetch(PROOFS_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch proofs: ${response.status}`);
  }

  const text = await response.text();
  const map = new Map<string, ProofData>();

  const entries = text.split(
    /^-{3,}$/m
  );

  for (const entry of entries) {
    const lines = entry.trim().split("\n").filter((l) => l.trim());
    if (lines.length < 3) continue;

    let addressLine = "";
    let proofLine = "";
    let argsLine = "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("Address:")) addressLine = trimmed;
      else if (trimmed.startsWith("Proof:")) proofLine = trimmed;
      else if (trimmed.startsWith("Args:")) argsLine = trimmed;
    }

    if (!addressLine || !proofLine || !argsLine) continue;

    const proof = parseProofLine(proofLine);
    const args = parseArgsLine(argsLine);

    if (args.address && proof.length > 0) {
      map.set(args.address.toLowerCase(), {
        address: args.address,
        proof,
        ethBalance: args.ethBalance,
        erc20Claims: args.erc20Claims,
      });
    }
  }

  return map;
}

async function getProofMap(): Promise<Map<string, ProofData>> {
  if (proofCache) return proofCache;
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetchAndParseProofs().then((map) => {
    proofCache = map;
    fetchPromise = null;
    return map;
  });

  return fetchPromise;
}

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address");

  if (!address) {
    return NextResponse.json(
      { error: "Missing address parameter" },
      { status: 400 }
    );
  }

  try {
    const map = await getProofMap();
    const data = map.get(address.toLowerCase());

    if (!data) {
      return NextResponse.json({ eligible: false });
    }

    return NextResponse.json({ eligible: true, ...data });
  } catch (error) {
    console.error("Error fetching proof data:", error);
    return NextResponse.json(
      { error: "Failed to load proof data. Please try again." },
      { status: 500 }
    );
  }
}
