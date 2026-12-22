import { FALLBACK_MARKET_COINS } from "./constants";
import { ChainId, MarketCoin } from "./types";

const SYMBOL_CHAIN_MAP: Record<string, { chain: ChainId; color: string }> = {
  BTC: { chain: "bitcoin", color: "#F7931A" },
  ETH: { chain: "ethereum", color: "#627EEA" },
  SOL: { chain: "solana", color: "#14F195" },
  BNB: { chain: "bsc", color: "#F3BA2F" },
  USDT: { chain: "ethereum", color: "#26A17B" },
  USDC: { chain: "ethereum", color: "#2775CA" },
  XRP: { chain: "ethereum", color: "#38BDF8" },
  ADA: { chain: "bsc", color: "#3B82F6" },
  DOGE: { chain: "bsc", color: "#C2A633" },
  LTC: { chain: "bitcoin", color: "#94A3B8" },
};

export interface CoinGeckoMarketItem {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_24h: number | null;
  price_change_24h: number | null;
  sparkline_in_7d?: { price: number[] };
}

export function mapCoinGeckoToMarketCoins(items: CoinGeckoMarketItem[]): MarketCoin[] {
  return items.map((item, idx) => {
    const sym = item.symbol.toUpperCase();
    const meta = SYMBOL_CHAIN_MAP[sym] ?? { chain: "ethereum" as ChainId, color: "#6366F1" };
    const rawSpark = item.sparkline_in_7d?.price ?? [];
    // Downsample 168 points into ~16 smooth sparkline points
    const step = Math.max(1, Math.floor(rawSpark.length / 16));
    const sparkline =
      rawSpark.length > 0
        ? rawSpark.filter((_, i) => i % step === 0).slice(-16)
        : [item.current_price * 0.99, item.current_price];

    return {
      id: item.id,
      rank: idx + 1,
      symbol: sym,
      name: item.name,
      price: item.current_price,
      change24h: item.price_change_percentage_24h ?? 0,
      priceChange24h: item.price_change_24h ?? 0,
      sparkline,
      marketCap: item.market_cap ?? 0,
      volume24h: item.total_volume ?? 0,
      color: meta.color,
      chain: meta.chain,
    };
  });
}

export function applyLiveMicroTick(coins: MarketCoin[]): MarketCoin[] {
  return coins.map((coin) => {
    if (coin.symbol === "USDT" || coin.symbol === "USDC") return coin;
    const jitter = (Math.random() - 0.495) * 0.0022; // +-0.11% micro movement
    const nextPrice = Math.max(0.0001, coin.price * (1 + jitter));
    const nextChange = coin.change24h + jitter * 100 * 0.3;
    const nextSpark = [...coin.sparkline.slice(1), nextPrice];
    return {
      ...coin,
      price: nextPrice,
      change24h: Number(nextChange.toFixed(2)),
      sparkline: nextSpark,
    };
  });
}

export function getFallbackMarketCoins(): MarketCoin[] {
  return FALLBACK_MARKET_COINS;
}
