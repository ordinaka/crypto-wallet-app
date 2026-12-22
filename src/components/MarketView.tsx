"use client";

import React, { useState } from "react";
import { ArrowLeftRight, Search, TrendingDown, TrendingUp } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { formatUsd } from "@/lib/walletEngine";
import { CoinBadge, Sparkline } from "./Sparkline";

export function MarketView() {
  const { marketCoins, marketSource, setPrefillSwapPair, setActiveSection } = useWallet();
  const [query, setQuery] = useState("");

  const filtered = marketCoins.filter(
    (c) =>
      c.symbol.toLowerCase().includes(query.toLowerCase()) ||
      c.name.toLowerCase().includes(query.toLowerCase())
  );

  const formatCompact = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Crypto Market ({marketSource === "coingecko" ? "CoinGecko Live" : "Live Feed"})
          </div>
          <h1 className="text-2xl font-bold text-white">Live Crypto Prices</h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Bitcoin, SOL, ETH..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#0f131c] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/40 focus:outline-none"
          />
        </div>
      </div>

      <div className="obsidian-card overflow-hidden rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-3 font-medium">#</th>
                <th className="pb-3 pr-3 font-medium">Asset</th>
                <th className="pb-3 pr-3 text-right font-medium">Price (USD)</th>
                <th className="pb-3 pr-3 text-right font-medium">24H Change</th>
                <th className="pb-3 pr-3 text-right font-medium hidden md:table-cell">7D Trend</th>
                <th className="pb-3 pr-3 text-right font-medium hidden lg:table-cell">Market Cap</th>
                <th className="pb-3 pr-3 text-right font-medium hidden lg:table-cell">24H Volume</th>
                <th className="pb-3 text-right font-medium">Trade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filtered.map((coin) => {
                const up = coin.change24h >= 0;
                return (
                  <tr key={coin.id} className="hover:bg-white/[0.025]">
                    <td className="py-3.5 pr-3 tabular-nums text-slate-500">{coin.rank}</td>
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <CoinBadge symbol={coin.symbol} color={coin.color} size="md" />
                        <div>
                          <div className="font-semibold text-white">{coin.symbol}</div>
                          <div className="text-[11px] text-slate-500">{coin.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 text-right tabular-nums font-semibold text-white">
                      {formatUsd(coin.price)}
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 tabular-nums font-medium ${
                          up ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {up ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {up ? "+" : ""}
                        {coin.change24h.toFixed(2)}%
                      </span>
                    </td>
                    <td className="hidden py-3.5 pr-3 text-right md:table-cell">
                      <div className="inline-flex justify-end">
                        <Sparkline data={coin.sparkline} positive={up} width={68} height={20} />
                      </div>
                    </td>
                    <td className="hidden py-3.5 pr-3 text-right tabular-nums text-slate-300 lg:table-cell">
                      {formatCompact(coin.marketCap)}
                    </td>
                    <td className="hidden py-3.5 pr-3 text-right tabular-nums text-slate-400 lg:table-cell">
                      {formatCompact(coin.volume24h)}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setPrefillSwapPair({
                            from: coin.symbol === "USDT" ? "ETH" : "USDT",
                            to: coin.symbol,
                          });
                          setActiveSection("swap");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/25"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                        Swap
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
