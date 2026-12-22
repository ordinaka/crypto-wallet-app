"use client";

import React, { useMemo, useState } from "react";
import { Newspaper, Search, TrendingDown, TrendingUp } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { BUSINESS_HEADLINES } from "@/lib/stocks";
import { Sparkline } from "./Sparkline";

export function StocksView() {
  const { stockQuotes, stockSource } = useWallet();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "indices" | "equities">("all");
  const [showPercent, setShowPercent] = useState(false);

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
      }),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stockQuotes.filter((s) => {
      const matchesTab =
        tab === "all" ||
        (tab === "indices" && s.isIndex) ||
        (tab === "equities" && !s.isIndex);
      const matchesQuery =
        !q ||
        s.displaySymbol.toLowerCase().includes(q) ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [stockQuotes, query, tab]);

  const stats = useMemo(() => {
    const advancing = stockQuotes.filter((s) => s.change > 0).length;
    const declining = stockQuotes.filter((s) => s.change < 0).length;
    const avgPct =
      stockQuotes.reduce((acc, s) => acc + s.changePct, 0) /
      Math.max(1, stockQuotes.length);
    const topGainer = [...stockQuotes].sort((a, b) => b.changePct - a.changePct)[0];
    return { advancing, declining, avgPct, topGainer };
  }, [stockQuotes]);

  return (
    <div className="space-y-5">
      {/* Header matching Stocks screenshot */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            NYSE · NASDAQ · US Indices (
            {stockSource === "yahoo-finance" ? "Yahoo Finance Live" : "Live Market Feed"})
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-bold text-white">Stocks</h1>
            <span className="text-base font-semibold text-slate-500">{todayLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex rounded-xl border border-white/[0.08] bg-[#0f131c] p-1 text-xs">
            {(["all", "indices", "equities"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1 font-medium capitalize transition ${
                  tab === t ? "bg-indigo-500/20 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AAPL, Dow Jones, NVDA..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#0f131c] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Market Breadth Summary Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="obsidian-card rounded-2xl p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Advancing
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-emerald-400">
            {stats.advancing}
          </div>
        </div>
        <div className="obsidian-card rounded-2xl p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Declining
          </div>
          <div className="mt-1 tabular-nums text-2xl font-bold text-rose-400">
            {stats.declining}
          </div>
        </div>
        <div className="obsidian-card rounded-2xl p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Avg Move
          </div>
          <div
            className={`mt-1 tabular-nums text-2xl font-bold ${
              stats.avgPct >= 0 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {stats.avgPct >= 0 ? "+" : ""}
            {stats.avgPct.toFixed(2)}%
          </div>
        </div>
        <div className="obsidian-card rounded-2xl p-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Top Gainer
          </div>
          <div className="mt-1 text-2xl font-bold text-indigo-400">
            {stats.topGainer?.displaySymbol ?? "NFLX"}
          </div>
        </div>
      </div>

      {/* Stocks Watchlist (Apple Stocks clean row styling + dashed baseline sparkline + green/red pill) */}
      <div className="obsidian-card rounded-2xl p-5">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
          <span>Click any green/red badge to toggle points vs percentage</span>
          <button
            type="button"
            onClick={() => setShowPercent((v) => !v)}
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/[0.07]"
          >
            Showing: {showPercent ? "% Change" : "Price Change"}
          </button>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {filtered.map((stock) => {
            const up = stock.change >= 0;
            return (
              <div
                key={stock.symbol}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{stock.displaySymbol}</span>
                    <span className="rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-medium uppercase text-slate-400">
                      {stock.exchange}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500">{stock.name}</p>
                </div>

                <div className="hidden sm:flex items-center justify-center px-3">
                  <Sparkline
                    data={stock.sparkline}
                    positive={up}
                    width={92}
                    height={26}
                    showBaseline
                  />
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="tabular-nums text-sm font-bold text-white">
                    {stock.price.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPercent((v) => !v)}
                    className={`inline-flex min-w-[76px] items-center justify-center gap-1 rounded-md px-2 py-0.5 tabular-nums text-[11px] font-semibold text-white transition ${
                      up
                        ? "bg-emerald-500/90 hover:bg-emerald-500"
                        : "bg-rose-500/90 hover:bg-rose-500"
                    }`}
                  >
                    {up ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {showPercent
                      ? `${up ? "+" : ""}${stock.changePct.toFixed(2)}%`
                      : `${up ? "+" : ""}${stock.change.toFixed(2)}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Business News / Yahoo Finance section */}
      <div className="obsidian-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
              <Newspaper className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">Business News</h2>
              <p className="text-[11px] text-slate-400">From Yahoo Finance · Market Watch</p>
            </div>
          </div>
          <span className="text-xs font-bold tracking-tight text-indigo-400">yahoo!finance</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {BUSINESS_HEADLINES.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-white/15 hover:bg-white/[0.04]"
            >
              <div className="mb-1.5 flex items-center justify-between text-[10px]">
                <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-semibold text-indigo-300">
                  {item.tag} · {item.ticker}
                </span>
                <span className="text-slate-500">{item.timeAgo}</span>
              </div>
              <p className="text-xs font-medium leading-relaxed text-slate-200">{item.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
