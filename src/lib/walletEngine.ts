import { BrowserProvider, Wallet, formatEther, isAddress, keccak256, toUtf8Bytes } from "ethers";
import { ActiveWallet, ChainId } from "./types";

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BECH32_ALPHABET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

function deriveDeterministicString(seed: string, length: number, alphabet: string): string {
  let hash = keccak256(toUtf8Bytes(seed));
  let result = "";
  let idx = 2;
  while (result.length < length) {
    if (idx + 2 > hash.length) {
      hash = keccak256(toUtf8Bytes(hash + result));
      idx = 2;
    }
    const byte = parseInt(hash.slice(idx, idx + 2), 16);
    result += alphabet[byte % alphabet.length];
    idx += 2;
  }
  return result;
}

export function deriveMultiChainAddresses(evmAddress: string): {
  solanaAddress: string;
  bitcoinAddress: string;
} {
  const solanaAddress = deriveDeterministicString(`sol:${evmAddress.toLowerCase()}`, 44, BASE58_ALPHABET);
  const bitcoinAddress =
    "bc1q" + deriveDeterministicString(`btc:${evmAddress.toLowerCase()}`, 38, BECH32_ALPHABET);
  return { solanaAddress, bitcoinAddress };
}

export function createLocalMnemonicWallet(label = "Main Wallet"): ActiveWallet {
  const wallet = Wallet.createRandom();
  const phrase = wallet.mnemonic?.phrase ?? "";
  const { solanaAddress, bitcoinAddress } = deriveMultiChainAddresses(wallet.address);

  return {
    mode: "local",
    label,
    address: wallet.address,
    solanaAddress,
    bitcoinAddress,
    mnemonic: phrase,
    createdAt: new Date().toISOString(),
    isLocked: false,
  };
}

export function importLocalWallet(secretInput: string, label = "Imported Wallet"): ActiveWallet {
  const trimmed = secretInput.trim();
  if (!trimmed) {
    throw new Error("Please enter a 12/24-word recovery phrase or a private key.");
  }

  let evmAddress = "";
  let mnemonic: string | undefined;

  if (trimmed.includes(" ")) {
    const normalized = trimmed.replace(/\s+/g, " ").toLowerCase();
    const words = normalized.split(" ");
    if (words.length !== 12 && words.length !== 24) {
      throw new Error("Recovery phrase must contain 12 or 24 words.");
    }
    try {
      const wallet = Wallet.fromPhrase(normalized);
      evmAddress = wallet.address;
    } catch {
      const derivedKey = keccak256(toUtf8Bytes(normalized));
      evmAddress = new Wallet(derivedKey).address;
    }
    mnemonic = normalized;
  } else {
    const key = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
    try {
      const wallet = new Wallet(key);
      evmAddress = wallet.address;
    } catch {
      throw new Error("Invalid private key format. Expected 64 hex characters.");
    }
  }

  const { solanaAddress, bitcoinAddress } = deriveMultiChainAddresses(evmAddress);

  return {
    mode: "local",
    label,
    address: evmAddress,
    solanaAddress,
    bitcoinAddress,
    mnemonic,
    createdAt: new Date().toISOString(),
    isLocked: false,
  };
}

export interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
}

export function getInjectedEthereum(): EthereumProvider | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as { ethereum?: EthereumProvider };
  return win.ethereum ?? null;
}

export async function connectBrowserEvmWallet(): Promise<{
  wallet: ActiveWallet;
  ethBalance: number | null;
  chainIdHex: string | null;
}> {
  const ethereum = getInjectedEthereum();
  if (!ethereum) {
    throw new Error("No browser Web3 wallet detected. Install MetaMask or Rabby, or create/import a Trust-style wallet below.");
  }

  const provider = new BrowserProvider(ethereum);
  const accounts = (await provider.send("eth_requestAccounts", [])) as string[];
  if (!accounts || accounts.length === 0) {
    throw new Error("No account authorized in your browser wallet.");
  }

  const address = accounts[0];
  let ethBalance: number | null = null;
  let chainIdHex: string | null = null;

  try {
    const rawBal = await provider.getBalance(address);
    ethBalance = Number(formatEther(rawBal));
  } catch {
    ethBalance = null;
  }

  try {
    chainIdHex = (await ethereum.request({ method: "eth_chainId" })) as string;
  } catch {
    chainIdHex = null;
  }

  const { solanaAddress, bitcoinAddress } = deriveMultiChainAddresses(address);

  return {
    wallet: {
      mode: "metamask",
      label: ethereum.isMetaMask ? "MetaMask" : "Browser Web3",
      address,
      solanaAddress,
      bitcoinAddress,
      createdAt: new Date().toISOString(),
      isLocked: false,
    },
    ethBalance,
    chainIdHex,
  };
}

export function isValidAddressForChain(address: string, chain: ChainId): boolean {
  const clean = address.trim();
  if (!clean) return false;
  if (chain === "ethereum" || chain === "bsc" || chain === "polygon") {
    return isAddress(clean);
  }
  if (chain === "solana") {
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(clean);
  }
  if (chain === "bitcoin") {
    return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,60}$/.test(clean);
  }
  return false;
}

export function shortenAddress(addr: string, start = 6, end = 4): string {
  if (!addr) return "";
  if (addr.length <= start + end + 3) return addr;
  return `${addr.slice(0, start)}...${addr.slice(-end)}`;
}

export function generateTxHash(): string {
  const bytes = new Uint8Array(32);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 32; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return (
    "0x" +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}

export function formatUsd(value: number, hidden = false): string {
  if (hidden) return "••••••";
  if (Math.abs(value) >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);
  }
  if (Math.abs(value) >= 1) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
}

export function formatCrypto(value: number, hidden = false): string {
  if (hidden) return "••••";
  if (value === 0) return "0";
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
  return value.toLocaleString("en-US", { maximumFractionDigits: 6 });
}
