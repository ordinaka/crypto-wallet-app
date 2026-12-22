import { NextResponse } from "next/server";
import { FALLBACK_MARKET_COINS } from "@/lib/constants";
import { CoinGeckoMarketItem, mapCoinGeckoToMarketCoins } from "@/lib/market";

export const revalidate = 30;

const COINGECKO_URL =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin,tether,usd-coin,ripple,cardano,dogecoin,litecoin&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=24h";

export async function GET() {
  try {
    const res = await fetch(COINGECKO_URL, {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      return NextResponse.json({
        source: "fallback",
        coins: FALLBACK_MARKET_COINS,
        updatedAt: new Date().toISOString(),
      });
    }

    const data = (await res.json()) as CoinGeckoMarketItem[];
    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({
        source: "fallback",
        coins: FALLBACK_MARKET_COINS,
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      source: "coingecko",
      coins: mapCoinGeckoToMarketCoins(data),
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      source: "fallback",
      coins: FALLBACK_MARKET_COINS,
      updatedAt: new Date().toISOString(),
    });
  }
}
