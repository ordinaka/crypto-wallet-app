"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpDown,
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Flame,
  Link2,
  Plus,
  QrCode,
  Send,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { NavSection } from "@/lib/types";
import { formatCrypto, formatUsd, shortenAddress } from "@/lib/walletEngine";
import { CoinBadge, Sparkline } from "./Sparkline";

interface QuickActionDef {
  id: string;
  label: string;
  target: NavSection;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  circleBg: string;
  glowBg: string;
}

const QUICK_ACTIONS: QuickActionDef[] = [
  {
    id: "deposit",
    label: "Deposit",
    target: "deposit",
    icon: ArrowDownLeft,
    iconColor: "text-emerald-400",
    circleBg: "bg-emerald-500/15 border-emerald-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.45)]",
  },
  {
    id: "send",
    label: "Send",
    target: "send",
    icon: ArrowUpRight,
    iconColor: "text-rose-400",
    circleBg: "bg-rose-500/15 border-rose-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(244,63,94,0.45)]",
  },
  {
    id: "receive",
    label: "Receive",
    target: "receive",
    icon: QrCode,
    iconColor: "text-cyan-400",
    circleBg: "bg-cyan-500/15 border-cyan-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(34,211,238,0.45)]",
  },
  {
    id: "swap",
    label: "Swap",
    target: "swap",
    icon: ArrowLeftRight,
    iconColor: "text-amber-400",
    circleBg: "bg-amber-500/15 border-amber-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(245,158,11,0.45)]",
  },
  {
    id: "connect",
    label: "Connect",
    target: "connect",
    icon: Link2,
    iconColor: "text-indigo-400",
    circleBg: "bg-indigo-500/15 border-indigo-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(99,102,241,0.45)]",
  },
  {
    id: "wallet",
    label: "Main Wallet",
    target: "wallet",
    icon: Wallet,
    iconColor: "text-violet-400",
    circleBg: "bg-violet-500/15 border-violet-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(139,92,246,0.45)]",
  },
  {
    id: "transfer",
    label: "Transfer",
    target: "send",
    icon: Send,
    iconColor: "text-sky-400",
    circleBg: "bg-sky-500/15 border-sky-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(56,189,248,0.45)]",
  },
  {
    id: "history",
    label: "History",
    target: "transactions",
    icon: Clock,
    iconColor: "text-teal-400",
    circleBg: "bg-teal-500/15 border-teal-500/25",
    glowBg: "group-hover:shadow-[0_0_20px_-5px_rgba(20,184,166,0.45)]",
  },
];

export function DashboardView() {
  const {
    wallet,
    holdings,
    marketCoins,
    stockQuotes,
    selectedChain,
    hideBalances,
    setHideBalances,
    totalPortfolioUsd,
    portfolio24hChangePct,
    portfolio24hChangeUsd,
    getCoinPrice,
    setActiveSection,
    setPrefillSwapPair,
    setPrefillSendSymbol,
    pushToast,
  } = useWallet();

  const [copiedAddr, setCopiedAddr] = useState(false);
  const [sortBy, setSortBy] = useState<"rank" | "price" | "change">("rank");
  const [stockSortBy, setStockSortBy] = useState<"default" | "price" | "change">("default");

  const activeNetwork = NETWORKS[selectedChain];

  const handleCopyAddress = async () => {
    if (!wallet?.address) return;
    await navigator.clipboard.writeText(wallet.address);
    setCopiedAddr(true);
    pushToast({
      title: "Address Copied",
      description: shortenAddress(wallet.address, 8, 6),
      variant: "info",
    });
    setTimeout(() => setCopiedAddr(false), 1800);
  };

  const marketStats = useMemo(() => {
    const advancing = marketCoins.filter((c) => c.change24h > 0).length;
    const declining = marketCoins.filter((c) => c.change24h < 0).length;
    const avgMove =
      marketCoins.reduce((acc, c) => acc + c.change24h, 0) /
      Math.max(1, marketCoins.length);
    const topGainer = [...marketCoins].sort((a, b) => b.change24h - a.change24h)[0];
    return { advancing, declining, avgMove, topGainer };
  }, [marketCoins]);

  const sortedMarket = useMemo(() => {
    const list = [...marketCoins];
    if (sortBy === "price") return list.sort((a, b) => b.price - a.price);
    if (sortBy === "change") return list.sort((a, b) => b.change24h - a.change24h);
    return list.sort((a, b) => a.rank - b.rank);
  }, [marketCoins, sortBy]);

  const stockStats = useMemo(() => {
    const advancing = stockQuotes.filter((s) => s.change > 0).length;
    const declining = stockQuotes.filter((s) => s.change < 0).length;
    const avgMove =
      stockQuotes.reduce((acc, s) => acc + s.changePct, 0) /
      Math.max(1, stockQuotes.length);
    const topGainer = [...stockQuotes].sort((a, b) => b.changePct - a.changePct)[0];
    return { advancing, declining, avgMove, topGainer };
  }, [stockQuotes]);

  const sortedStocks = useMemo(() => {
    const list = [...stockQuotes];
    if (stockSortBy === "price") return list.sort((a, b) => b.price - a.price);
    if (stockSortBy === "change") return list.sort((a, b) => b.changePct - a.changePct);
    return list;
  }, [stockQuotes, stockSortBy]);

  const nonZeroCount = holdings.filter((h) => h.balance > 0).length;

  const [appliedGrant, setAppliedGrant] = useState<{
    grantAmount: string;
    currency: string;
    purpose?: string;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("grant_application_summary");
      if (raw) {
        setAppliedGrant(JSON.parse(raw));
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  return (
    <div className="space-y-5">
      {appliedGrant && (
        <div className="obsidian-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Approved Grant
                </p>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Approved
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                {appliedGrant.purpose || "Grant Application"}
              </p>
              <p className="mt-1 text-xs text-emerald-200/80">
                Connect your decentralized wallet that has the available funds to withdraw.
              </p>
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-4">
            <div className="text-left sm:text-right">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Grant Amount
              </p>
              <p className="text-xl font-bold text-white">
                {appliedGrant.currency}
                {appliedGrant.grantAmount}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection("connect")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/20 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30 hover:text-white sm:w-auto"
            >
              <Link2 className="h-3.5 w-3.5" />
              Withdraw / Connect Wallet
            </button>
          </div>
        </div>
      )}
      {/* Top Row: Portfolio Hero + Vault Card (matching screenshot) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Portfolio Hero */}
        <div className="obsidian-card relative overflow-hidden rounded-2xl p-6 lg:col-span-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-600/10 blur-3xl" />

          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Portfolio
                </span>
                <button
                  type="button"
                  onClick={() => setHideBalances(!hideBalances)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
                  aria-label={hideBalances ? "Show balances" : "Hide balances"}
                >
                  {hideBalances ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="tabular-nums text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {formatUsd(totalPortfolioUsd, hideBalances)}
                </h1>
                <span
                  className={`tabular-nums inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    portfolio24hChangePct >= 0
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-rose-500/10 text-rose-400"
                  }`}
                >
                  {portfolio24hChangePct >= 0 ? "+" : ""}
                  {portfolio24hChangePct.toFixed(2)}% (
                  {hideBalances ? "••••" : formatUsd(portfolio24hChangeUsd)})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {wallet ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {wallet.label} · {wallet.mode === "metamask" ? "Web3 Connected" : "Self-Custody"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveSection("connect")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    Wallet Disconnected · Click to Connect
                  </button>
                )}

                <span className="inline-flex items-center gap-1.5 text-xs text-sky-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>Live Portfolio Tracking</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </span>
              </div>
            </div>

            {/* Right Wallet Icon Action */}
            <button
              type="button"
              onClick={() => setActiveSection("wallet")}
              title="Open Main Wallet"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300 shadow-[0_0_24px_-6px_rgba(99,102,241,0.6)] transition hover:bg-indigo-500/25"
            >
              <Wallet className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Right Card: Active Vault Summary (inspired by "Your Card" in screenshot) */}
        <div className="obsidian-card relative overflow-hidden rounded-2xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Your Wallet</h2>
            <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              {activeNetwork.shortName}
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-gradient-to-br from-[#131826] via-[#0e121c] to-[#0a0d14] p-3.5">
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1.5">
                <Wallet className="h-3 w-3 text-indigo-400" />
                {wallet ? wallet.label : "NO WALLET"}
              </span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-slate-300">
                {wallet ? "MULTI-CHAIN" : "OFFLINE"}
              </span>
            </div>

            {wallet ? (
              <div className="mb-3 flex items-center justify-between rounded-lg bg-black/30 px-2.5 py-1.5">
                <span className="font-mono text-xs text-slate-300">
                  {shortenAddress(wallet.address, 8, 6)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="text-slate-400 transition hover:text-white"
                  aria-label="Copy wallet address"
                >
                  {copiedAddr ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ) : (
              <p className="mb-3 text-xs text-slate-500">No active wallet connected</p>
            )}

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveSection("wallet")}
                className="flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.07]"
              >
                <span>Main Wallet</span>
                <span className="text-slate-400">→</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("connect")}
                className="flex w-full items-center justify-between rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
              >
                <span>{wallet ? "Connect / Switch Wallet" : "Create or Connect"}</span>
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Row (matching screenshot's 8 dark icon tiles) */}
      <div>
        <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          Quick Actions
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => setActiveSection(action.target)}
                className={`obsidian-tile group flex flex-col items-center justify-center gap-2.5 rounded-2xl px-3 py-4 ${action.glowBg}`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition-transform group-hover:scale-105 ${action.circleBg}`}
                >
                  <Icon className={`h-4 w-4 ${action.iconColor}`} />
                </span>
                <span className="text-xs font-medium text-slate-300 group-hover:text-white">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Metrics Row (Growth, Market Value, Gas & Holdings with corner glows) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: 24h Growth */}
        <div className="obsidian-card relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-500/20 blur-2xl" />
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Growth (24H)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="tabular-nums text-2xl font-bold text-white">
            {portfolio24hChangePct >= 0 ? "+" : ""}
            {portfolio24hChangePct.toFixed(2)}%
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">vs yesterday</span>
            <span
              className={`tabular-nums font-medium ${
                portfolio24hChangeUsd >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {hideBalances
                ? "••••"
                : `${portfolio24hChangeUsd >= 0 ? "+" : ""}${formatUsd(portfolio24hChangeUsd)}`}
            </span>
          </div>
        </div>

        {/* Card 2: Market Value */}
        <div className="obsidian-card relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/15 blur-2xl" />
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Market Value
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/25 bg-emerald-500/15 text-emerald-300">
              <Activity className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="tabular-nums text-2xl font-bold text-white">
            {formatUsd(totalPortfolioUsd, hideBalances)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">{nonZeroCount} active assets</span>
            <span className="tabular-nums font-medium text-emerald-400">live</span>
          </div>
        </div>

        {/* Card 3: Network Gas */}
        <div className="obsidian-card relative overflow-hidden rounded-2xl p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-500/15 blur-2xl" />
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Network & Gas
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-400/25 bg-amber-500/15 text-amber-300">
              <Flame className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="tabular-nums text-2xl font-bold text-white">
            {activeNetwork.gasUnit}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">{activeNetwork.name}</span>
            <span className="tabular-nums font-medium text-amber-400">
              ~{formatUsd(activeNetwork.estGasUsd)} fee
            </span>
          </div>
        </div>
      </div>

      {/* Dual Market Split: Stocks (NYSE/NASDAQ) + Crypto Market (matching screenshot) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Stocks Market Watch */}
        <div className="obsidian-card rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                NYSE · NASDAQ · US Indices
              </div>
              <h2 className="text-lg font-bold text-white">Stocks — Market Watch</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setStockSortBy((prev) =>
                    prev === "default" ? "price" : prev === "price" ? "change" : "default"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-300 transition hover:bg-white/[0.07]"
              >
                <ArrowUpDown className="h-3 w-3 text-slate-400" />
                {stockSortBy === "default"
                  ? "Featured"
                  : stockSortBy === "price"
                  ? "Price Desc"
                  : "% Gain"}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("stocks")}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-white/[0.07]"
              >
                Full View
              </button>
            </div>
          </div>

          {/* 4 Stock Summary Tiles */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Advancing
              </div>
              <div className="mt-1 tabular-nums text-lg font-bold text-emerald-400">
                {stockStats.advancing}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Declining
              </div>
              <div className="mt-1 tabular-nums text-lg font-bold text-rose-400">
                {stockStats.declining}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Avg Move
              </div>
              <div
                className={`mt-1 tabular-nums text-lg font-bold ${
                  stockStats.avgMove >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {stockStats.avgMove >= 0 ? "+" : ""}
                {stockStats.avgMove.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Top Gainer
              </div>
              <div className="mt-1 truncate text-lg font-bold text-indigo-400">
                {stockStats.topGainer?.displaySymbol ?? "NFLX"}
              </div>
            </div>
          </div>

          {/* Stocks Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="pb-2.5 pr-2 font-medium">#</th>
                  <th className="pb-2.5 pr-3 font-medium">Symbol</th>
                  <th className="hidden pb-2.5 pr-3 font-medium sm:table-cell">Company</th>
                  <th className="pb-2.5 pr-3 text-right font-medium">Price</th>
                  <th className="pb-2.5 text-right font-medium">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {sortedStocks.slice(0, 7).map((stock, index) => {
                  const up = stock.change >= 0;
                  return (
                    <tr
                      key={stock.symbol}
                      onClick={() => setActiveSection("stocks")}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                    >
                      <td className="py-2.5 pr-2 tabular-nums text-slate-500">{index + 1}</td>
                      <td className="py-2.5 pr-3">
                        <span className="font-semibold text-white">{stock.displaySymbol}</span>
                      </td>
                      <td className="hidden max-w-[150px] truncate py-2.5 pr-3 text-slate-400 sm:table-cell">
                        {stock.name}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums font-medium text-slate-100">
                        {stock.isIndex
                          ? stock.price.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })
                          : formatUsd(stock.price)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Sparkline
                            data={stock.sparkline}
                            positive={up}
                            width={42}
                            height={15}
                            showBaseline
                          />
                          <span
                            className={`tabular-nums min-w-[54px] font-medium ${
                              up ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {up ? "+" : ""}
                            {stock.changePct.toFixed(2)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Crypto Market Live Prices (matching screenshot layout) */}
        <div className="obsidian-card rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Crypto Market
              </div>
              <h2 className="text-lg font-bold text-white">Live Prices</h2>
            </div>

            <button
              type="button"
              onClick={() =>
                setSortBy((prev) =>
                  prev === "rank" ? "price" : prev === "price" ? "change" : "rank"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-300 transition hover:bg-white/[0.07]"
            >
              <ArrowUpDown className="h-3 w-3 text-slate-400" />
              {sortBy === "rank" ? "Rank" : sortBy === "price" ? "Price Desc" : "24H Gain"}
            </button>
          </div>

          {/* 4 Market Summary Tiles */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Advancing
              </div>
              <div className="mt-1 tabular-nums text-lg font-bold text-emerald-400">
                {marketStats.advancing}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Declining
              </div>
              <div className="mt-1 tabular-nums text-lg font-bold text-rose-400">
                {marketStats.declining}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Avg Move
              </div>
              <div
                className={`mt-1 tabular-nums text-lg font-bold ${
                  marketStats.avgMove >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {marketStats.avgMove >= 0 ? "+" : ""}
                {marketStats.avgMove.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                Top Gainer
              </div>
              <div className="mt-1 text-lg font-bold text-indigo-400">
                {marketStats.topGainer?.symbol ?? "SOL"}
              </div>
            </div>
          </div>

          {/* Live Prices Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="pb-2.5 pr-2 font-medium">#</th>
                  <th className="pb-2.5 pr-3 font-medium">Symbol</th>
                  <th className="pb-2.5 pr-3 font-medium hidden sm:table-cell">Name</th>
                  <th className="pb-2.5 pr-3 text-right font-medium">Price (USD)</th>
                  <th className="pb-2.5 text-right font-medium">% Move</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {sortedMarket.slice(0, 7).map((coin, index) => {
                  const up = coin.change24h >= 0;
                  return (
                    <tr
                      key={coin.id}
                      onClick={() => {
                        setPrefillSwapPair({ from: "USDT", to: coin.symbol });
                        setActiveSection("swap");
                      }}
                      className="cursor-pointer transition hover:bg-white/[0.03]"
                    >
                      <td className="py-2.5 pr-2 tabular-nums text-slate-500">{index + 1}</td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          <CoinBadge symbol={coin.symbol} color={coin.color} size="sm" />
                          <span className="font-semibold text-white">{coin.symbol}</span>
                        </div>
                      </td>
                      <td className="hidden py-2.5 pr-3 text-slate-400 sm:table-cell">
                        {coin.name}
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums font-medium text-slate-100">
                        {formatUsd(coin.price)}
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Sparkline
                            data={coin.sparkline}
                            positive={up}
                            width={42}
                            height={15}
                          />
                          <span
                            className={`tabular-nums min-w-[54px] font-medium ${
                              up ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {up ? "+" : ""}
                            {coin.change24h.toFixed(2)}%
                          </span>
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

      {/* Main Wallet Token Holdings */}
      <div className="obsidian-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Main Wallet
            </div>
            <h2 className="text-lg font-bold text-white">Your Token Holdings</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSection("deposit")}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              Deposit
            </button>
            <button
              type="button"
              onClick={() => setActiveSection("wallet")}
              className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/[0.07]"
            >
              Manage
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {holdings.map((h) => {
            const price = getCoinPrice(h.symbol);
            const usdVal = h.balance * price;
            const coin = marketCoins.find((c) => c.symbol === h.symbol);
            const change = coin?.change24h ?? 0;
            const up = change >= 0;

            return (
              <div
                key={h.symbol}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-white/15"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CoinBadge symbol={h.symbol} color={h.color} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{h.symbol}</span>
                      <span className="rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 text-[9px] uppercase text-slate-400">
                        {NETWORKS[h.chain].shortName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="tabular-nums text-[11px] text-slate-400">
                        {formatUsd(price)}
                      </span>
                      <span
                        className={`tabular-nums text-[11px] ${
                          up ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {up ? "+" : ""}
                        {change.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <div className="tabular-nums text-sm font-semibold text-white">
                      {formatUsd(usdVal, hideBalances)}
                    </div>
                    <div className="tabular-nums text-xs text-slate-400">
                      {formatCrypto(h.balance, hideBalances)} {h.symbol}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPrefillSendSymbol(h.symbol);
                        setActiveSection("send");
                      }}
                      title={`Send ${h.symbol}`}
                      className="rounded-md border border-white/[0.07] bg-white/[0.02] p-1 text-slate-400 transition hover:border-rose-500/30 hover:text-rose-300"
                    >
                      <ArrowUpRight className="h-3 w-3" />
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
                      title={`Swap ${h.symbol}`}
                      className="rounded-md border border-white/[0.07] bg-white/[0.02] p-1 text-slate-400 transition hover:border-amber-500/30 hover:text-amber-300"
                    >
                      <ArrowLeftRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
