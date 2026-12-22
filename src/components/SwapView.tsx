"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownUp, ArrowLeftRight, CheckCircle2, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { WalletTransaction } from "@/lib/types";
import { formatCrypto, formatUsd } from "@/lib/walletEngine";
import { CoinBadge } from "./Sparkline";

export function SwapView() {
  const {
    wallet,
    holdings,
    marketCoins,
    getCoinPrice,
    executeSwap,
    prefillSwapPair,
    setPrefillSwapPair,
    setActiveSection,
  } = useWallet();

  const [fromSymbol, setFromSymbol] = useState("USDT");
  const [toSymbol, setToSymbol] = useState("ETH");
  const [fromAmountStr, setFromAmountStr] = useState("250");
  const [slippage, setSlippage] = useState(0.5);
  const [error, setError] = useState<string | null>(null);
  const [lastSwap, setLastSwap] = useState<WalletTransaction | null>(null);

  useEffect(() => {
    if (prefillSwapPair) {
      setFromSymbol(prefillSwapPair.from);
      setToSymbol(
        prefillSwapPair.to === prefillSwapPair.from
          ? prefillSwapPair.from === "USDT"
            ? "ETH"
            : "USDT"
          : prefillSwapPair.to
      );
      setPrefillSwapPair(null);
    }
  }, [prefillSwapPair, setPrefillSwapPair]);

  const fromHolding = holdings.find((h) => h.symbol === fromSymbol);
  const fromCoin = marketCoins.find((c) => c.symbol === fromSymbol);
  const toCoin = marketCoins.find((c) => c.symbol === toSymbol);

  const fromPrice = getCoinPrice(fromSymbol) || 1;
  const toPrice = getCoinPrice(toSymbol) || 1;
  const fromAmount = parseFloat(fromAmountStr) || 0;
  const usdValue = fromAmount * fromPrice;
  const feeRate = 0.002; // 0.2% DEX aggregator fee
  const toAmount = (usdValue * (1 - feeRate)) / toPrice;
  const exchangeRate = fromPrice / toPrice;

  const flipPair = () => {
    const prevFrom = fromSymbol;
    setFromSymbol(toSymbol);
    setToSymbol(prevFrom);
    setError(null);
  };

  const handleSwap = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!wallet) {
      setError("Connect or create a wallet before swapping.");
      return;
    }
    if (wallet.isLocked) {
      setError("Unlock your vault from the sidebar first.");
      return;
    }
    if (fromSymbol === toSymbol) {
      setError("Choose two different tokens to swap.");
      return;
    }
    if (fromAmount <= 0) {
      setError("Enter a valid swap amount.");
      return;
    }
    if (!fromHolding || fromHolding.balance < fromAmount) {
      setError(`Insufficient ${fromSymbol} balance.`);
      return;
    }

    try {
      const tx = executeSwap({
        fromSymbol,
        toSymbol,
        fromAmount,
        toAmount,
        slippage,
      });
      setLastSwap(tx);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Swap failed.");
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          DEX Aggregator
        </div>
        <h1 className="text-2xl font-bold text-white">Swap Tokens</h1>
      </div>

      {lastSwap && (
        <div className="obsidian-card flex items-center justify-between gap-3 rounded-2xl border-emerald-500/30 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-white">
                Swapped {lastSwap.amount} {lastSwap.symbol} →{" "}
                {lastSwap.toAmount?.toFixed(4)} {lastSwap.toSymbol}
              </p>
              <p className="text-xs text-slate-400">Updated in Main Wallet</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection("wallet")}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-black hover:bg-amber-400"
          >
            Wallet
          </button>
        </div>
      )}

      <form onSubmit={handleSwap} className="obsidian-card space-y-4 rounded-2xl p-6">
        {/* Slippage Header */}
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
            Max Slippage
          </span>
          <div className="flex gap-1.5">
            {[0.1, 0.5, 1.0].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setSlippage(val)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                  slippage === val
                    ? "border border-amber-500/40 bg-amber-500/15 text-amber-300"
                    : "border border-white/[0.07] bg-white/[0.03] text-slate-400"
                }`}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        {/* You Pay */}
        <div className="rounded-2xl border border-white/[0.07] bg-black/40 p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>You Pay</span>
            <button
              type="button"
              onClick={() =>
                setFromAmountStr(
                  fromHolding ? Number(fromHolding.balance.toFixed(6)).toString() : "0"
                )
              }
              className="tabular-nums hover:text-white"
            >
              Balance: {formatCrypto(fromHolding?.balance ?? 0)} {fromSymbol}{" "}
              <span className="text-amber-400 font-semibold ml-1">MAX</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <input
              type="number"
              step="any"
              min="0"
              value={fromAmountStr}
              onChange={(e) => setFromAmountStr(e.target.value)}
              className="w-full bg-transparent tabular-nums text-2xl font-bold text-white focus:outline-none"
              placeholder="0.0"
            />
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#121723] px-3 py-2">
              {fromCoin && <CoinBadge symbol={fromCoin.symbol} color={fromCoin.color} size="sm" />}
              <select
                value={fromSymbol}
                onChange={(e) => setFromSymbol(e.target.value)}
                className="bg-transparent text-sm font-bold text-white focus:outline-none"
              >
                {marketCoins.map((c) => (
                  <option key={c.id} value={c.symbol} className="bg-[#0d111a]">
                    {c.symbol}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-1 tabular-nums text-xs text-slate-500">
            ≈ {formatUsd(usdValue)}
          </div>
        </div>

        {/* Flip Arrow */}
        <div className="relative flex justify-center -my-2 z-10">
          <button
            type="button"
            onClick={flipPair}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#141a28] text-amber-400 shadow-lg transition hover:rotate-180 hover:border-amber-500/40"
            aria-label="Flip swap direction"
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>
        </div>

        {/* You Receive */}
        <div className="rounded-2xl border border-white/[0.07] bg-black/40 p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span>You Receive (Estimated)</span>
            <span className="tabular-nums">
              1 {fromSymbol} = {exchangeRate.toFixed(5)} {toSymbol}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="tabular-nums text-2xl font-bold text-emerald-400">
              {toAmount > 0 ? toAmount.toFixed(6) : "0.00"}
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#121723] px-3 py-2">
              {toCoin && <CoinBadge symbol={toCoin.symbol} color={toCoin.color} size="sm" />}
              <select
                value={toSymbol}
                onChange={(e) => setToSymbol(e.target.value)}
                className="bg-transparent text-sm font-bold text-white focus:outline-none"
              >
                {marketCoins.map((c) => (
                  <option key={c.id} value={c.symbol} className="bg-[#0d111a]">
                    {c.symbol}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-1 tabular-nums text-xs text-slate-500">
            ≈ {formatUsd(toAmount * toPrice)} (0.20% route fee included)
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 text-sm font-bold text-black shadow-lg transition hover:opacity-95"
        >
          <ArrowLeftRight className="h-4 w-4" />
          Swap {fromSymbol} for {toSymbol}
        </button>
      </form>
    </div>
  );
}
