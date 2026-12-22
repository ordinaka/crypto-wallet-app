"use client";

import React, { useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  EyeOff,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { ChainId } from "@/lib/types";
import { formatCrypto, formatUsd, shortenAddress } from "@/lib/walletEngine";
import { CoinBadge, Sparkline } from "./Sparkline";

export function MainWalletView() {
  const {
    wallet,
    holdings,
    marketCoins,
    totalPortfolioUsd,
    hideBalances,
    setHideBalances,
    getCoinPrice,
    getAddressForChain,
    setActiveSection,
    setPrefillSendSymbol,
    setPrefillSwapPair,
    pushToast,
  } = useWallet();

  const [query, setQuery] = useState("");
  const [chainFilter, setChainFilter] = useState<"all" | ChainId>("all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyAddr = async (key: string, addr: string) => {
    if (!addr) return;
    await navigator.clipboard.writeText(addr);
    setCopiedKey(key);
    pushToast({ title: "Address Copied", description: shortenAddress(addr, 8, 6), variant: "info" });
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const filteredHoldings = holdings.filter((h) => {
    const matchesQuery =
      h.symbol.toLowerCase().includes(query.toLowerCase()) ||
      h.name.toLowerCase().includes(query.toLowerCase());
    const matchesChain = chainFilter === "all" || h.chain === chainFilter;
    return matchesQuery && matchesChain;
  });

  const chainAddresses: { key: string; label: string; chain: ChainId; addr: string }[] = [
    { key: "evm", label: "EVM (ETH / BSC / POL)", chain: "ethereum", addr: getAddressForChain("ethereum") },
    { key: "sol", label: "Solana", chain: "solana", addr: getAddressForChain("solana") },
    { key: "btc", label: "Bitcoin (SegWit)", chain: "bitcoin", addr: getAddressForChain("bitcoin") },
  ];

  return (
    <div className="space-y-5">
      {/* Wallet Header */}
      <div className="obsidian-card relative overflow-hidden rounded-2xl p-6">
        <div className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Main Wallet
              </span>
              {wallet && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {wallet.label}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="tabular-nums text-3xl font-bold text-white sm:text-4xl">
                {formatUsd(totalPortfolioUsd, hideBalances)}
              </h1>
              <button
                type="button"
                onClick={() => setHideBalances(!hideBalances)}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-slate-400 hover:text-white"
                aria-label="Toggle balance visibility"
              >
                {hideBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveSection("send")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
            >
              <ArrowUpRight className="h-4 w-4" /> Send
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("receive")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <QrCode className="h-4 w-4" /> Receive
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("deposit")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
            >
              <Plus className="h-4 w-4" /> Deposit
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("swap")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              <ArrowLeftRight className="h-4 w-4" /> Swap
            </button>
          </div>
        </div>

        {/* Multi-Chain Address Strip */}
        {wallet ? (
          <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {chainAddresses.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/35 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </div>
                  <div className="truncate font-mono text-xs text-slate-200">
                    {shortenAddress(item.addr, 10, 8)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyAddr(item.key, item.addr)}
                  className="ml-2 rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
                  aria-label={`Copy ${item.label} address`}
                >
                  {copiedKey === item.key ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs text-amber-200">
            <span>No active wallet connected. Create, import, or connect a wallet to view addresses.</span>
            <button
              type="button"
              onClick={() => setActiveSection("connect")}
              className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-black hover:bg-amber-400"
            >
              Connect Now
            </button>
          </div>
        )}
      </div>

      {/* Token Balances Table */}
      <div className="obsidian-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "ethereum", "bsc", "polygon", "solana", "bitcoin"] as const).map(
              (chain) => (
                <button
                  key={chain}
                  type="button"
                  onClick={() => setChainFilter(chain)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    chainFilter === chain
                      ? "border border-indigo-500/40 bg-indigo-500/15 text-white"
                      : "border border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {chain === "all" ? "All Chains" : NETWORKS[chain].shortName}
                </button>
              )
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search token..."
              className="w-full rounded-xl border border-white/[0.08] bg-black/40 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/40 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                <th className="pb-3 pr-3 font-medium">Asset</th>
                <th className="pb-3 pr-3 font-medium">Network</th>
                <th className="pb-3 pr-3 text-right font-medium">Price</th>
                <th className="pb-3 pr-3 text-right font-medium">24H</th>
                <th className="pb-3 pr-3 text-right font-medium">Balance</th>
                <th className="pb-3 pr-3 text-right font-medium">Value</th>
                <th className="pb-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filteredHoldings.map((h) => {
                const coin = marketCoins.find((c) => c.symbol === h.symbol);
                const price = getCoinPrice(h.symbol);
                const usd = h.balance * price;
                const change = coin?.change24h ?? 0;
                const up = change >= 0;

                return (
                  <tr key={h.symbol} className="hover:bg-white/[0.025]">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <CoinBadge symbol={h.symbol} color={h.color} size="md" />
                        <div>
                          <div className="font-semibold text-white">{h.symbol}</div>
                          <div className="text-[11px] text-slate-500">{h.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-medium ${NETWORKS[h.chain].badgeBg}`}
                      >
                        {NETWORKS[h.chain].name}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3 text-right tabular-nums text-slate-200">
                      {formatUsd(price)}
                    </td>
                    <td className="py-3.5 pr-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {coin && (
                          <Sparkline data={coin.sparkline} positive={up} width={36} height={14} />
                        )}
                        <span
                          className={`tabular-nums font-medium ${
                            up ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {up ? "+" : ""}
                          {change.toFixed(2)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 text-right tabular-nums font-medium text-slate-200">
                      {formatCrypto(h.balance, hideBalances)} {h.symbol}
                    </td>
                    <td className="py-3.5 pr-3 text-right tabular-nums font-bold text-white">
                      {formatUsd(usd, hideBalances)}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillSendSymbol(h.symbol);
                            setActiveSection("send");
                          }}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300 hover:border-rose-500/30 hover:text-rose-300"
                        >
                          Send
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSection("receive")}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300 hover:border-cyan-500/30 hover:text-cyan-300"
                        >
                          <ArrowDownLeft className="inline h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillSwapPair({
                              from: h.symbol,
                              to: h.symbol === "USDT" ? "ETH" : "USDT",
                            });
                            setActiveSection("swap");
                          }}
                          className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-300 hover:border-amber-500/30 hover:text-amber-300"
                        >
                          Swap
                        </button>
                      </div>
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
