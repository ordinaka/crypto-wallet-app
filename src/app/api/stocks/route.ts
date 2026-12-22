import { NextResponse } from "next/server";
import { FALLBACK_STOCK_QUOTES } from "@/lib/stocks";
import { StockQuote } from "@/lib/types";

export const revalidate = 45;

interface YahooChartResult {
  chart?: {
    result?: Array<{
      meta?: {
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
      };
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
  };
}

async function fetchYahooQuote(base: StockQuote): Promise<StockQuote> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    base.symbol
  )}?interval=15m&range=1d`;

  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0",
      Accept: "application/json",
    },
    next: { revalidate: 45 },
  });

  if (!res.ok) return base;
  const json = (await res.json()) as YahooChartResult;
  const result = json.chart?.result?.[0];
  const price = result?.meta?.regularMarketPrice;
  const prevClose = result?.meta?.chartPreviousClose ?? result?.meta?.previousClose;

  if (typeof price !== "number" || !Number.isFinite(price)) {
    return base;
  }

  const closes = (result?.indicators?.quote?.[0]?.close ?? []).filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v)
  );
  const step = Math.max(1, Math.floor(closes.length / 12));
  const sparkline =
    closes.length >= 2
      ? closes.filter((_, idx) => idx % step === 0).slice(-12)
      : base.sparkline;

  const basePrev = typeof prevClose === "number" && prevClose > 0 ? prevClose : price - base.change;
  const change = Number((price - basePrev).toFixed(2));
  const changePct = basePrev > 0 ? Number(((change / basePrev) * 100).toFixed(2)) : base.changePct;

  return {
    ...base,
    price: Number(price.toFixed(2)),
    change,
    changePct,
    sparkline: sparkline.length >= 2 ? sparkline : base.sparkline,
  };
}

export async function GET() {
  try {
    const settled = await Promise.allSettled(
      FALLBACK_STOCK_QUOTES.map((q) => fetchYahooQuote(q))
    );
    const quotes = settled.map((item, idx) =>
      item.status === "fulfilled" ? item.value : FALLBACK_STOCK_QUOTES[idx]
    );
    const liveCount = settled.filter((s) => s.status === "fulfilled").length;

    return NextResponse.json({
      source: liveCount > 0 ? "yahoo-finance" : "fallback",
      quotes,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({
      source: "fallback",
      quotes: FALLBACK_STOCK_QUOTES,
      updatedAt: new Date().toISOString(),
    });
  }
}
