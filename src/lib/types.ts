export type NavSection =
  | "dashboard"
  | "wallet"
  | "connect"
  | "send"
  | "receive"
  | "deposit"
  | "swap"
  | "transactions"
  | "market"
  | "stocks"
  | "security"
  | "grant"
  | "support";

export type ChainId = "ethereum" | "bsc" | "polygon" | "solana" | "bitcoin";

export interface NetworkConfig {
  id: ChainId;
  name: string;
  shortName: string;
  symbol: string;
  chainIdHex?: string;
  chainIdNum?: number;
  rpcUrl?: string;
  explorerUrl: string;
  color: string;
  badgeBg: string;
  gasUnit: string;
  estGasUsd: number;
}

export interface MarketCoin {
  id: string; // CoinGecko id
  rank: number;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  priceChange24h: number;
  sparkline: number[];
  marketCap: number;
  volume24h: number;
  color: string;
  chain: ChainId;
}

export interface WalletHolding {
  symbol: string;
  name: string;
  chain: ChainId;
  balance: number;
  contractAddress?: string;
  coingeckoId: string;
  color: string;
}

export type TransactionType = "send" | "receive" | "swap" | "deposit";
export type TransactionStatus = "confirmed" | "pending" | "failed";

export interface WalletTransaction {
  id: string;
  hash: string;
  type: TransactionType;
  status: TransactionStatus;
  symbol: string;
  amount: number;
  usdValue: number;
  toSymbol?: string;
  toAmount?: number;
  chain: ChainId;
  fromAddress: string;
  toAddress: string;
  feeUsd: number;
  timestamp: string;
  note?: string;
}

export type WalletConnectionMode = "none" | "local" | "metamask" | "walletconnect";

export interface StockQuote {
  symbol: string;
  displaySymbol: string;
  name: string;
  exchange: string;
  price: number;
  change: number;
  changePct: number;
  sparkline: number[];
  isIndex?: boolean;
  sector: string;
}

export interface BusinessHeadline {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  ticker: string;
  tag: string;
}

export interface ActiveWallet {
  mode: WalletConnectionMode;
  label: string;
  address: string;
  solanaAddress: string;
  bitcoinAddress: string;
  mnemonic?: string; // stored only for local generated/imported wallets
  createdAt: string;
  isLocked: boolean;
}
