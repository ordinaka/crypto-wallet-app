"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, CreditCard, Droplets, PlusCircle } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { WalletTransaction } from "@/lib/types";
import { formatUsd } from "@/lib/walletEngine";
import { CoinBadge } from "./Sparkline";

const DEPOSIT_ASSETS = [
  { symbol: "USDT", name: "Tether", chain: "ethereum" as const, color: "#26A17B" },
  { symbol: "ETH", name: "Ethereum", chain: "ethereum" as const, color: "#627EEA" },
  { symbol: "BTC", name: "Bitcoin", chain: "bitcoin" as const, color: "#F7931A" },
  { symbol: "SOL", name: "Solana", chain: "solana" as const, color: "#14F195" },
  { symbol: "BNB", name: "BNB", chain: "bsc" as const, color: "#F3BA2F" },
  { symbol: "USDC", name: "USD Coin", chain: "polygon" as const, color: "#2775CA" },
];

export function DepositView() {
  const { wallet, getCoinPrice, executeDeposit, setActiveSection } = useWallet();

  const [assetSymbol, setAssetSymbol] = useState("USDT");
  const [usdInput, setUsdInput] = useState("500");
  const [method, setMethod] = useState<"card" | "bank" | "faucet">("card");
  const [lastTx, setLastTx] = useState<WalletTransaction | null>(null);

  const asset = DEPOSIT_ASSETS.find((a) => a.symbol === assetSymbol) ?? DEPOSIT_ASSETS[0];
  const price = getCoinPrice(asset.symbol) || 1;
  const usdNum = parseFloat(usdInput) || 0;
  const tokenAmount = usdNum / price;

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet) {
      setActiveSection("connect");
      return;
    }
    if (usdNum <= 0) return;

    const methodLabel =
      method === "card"
        ? "Card Instant Buy (Visa/Mastercard)"
        : method === "bank"
        ? "ACH / SEPA Bank Deposit"
        : "Testnet / Demo Faucet Top-Up";

    const tx = executeDeposit({
      symbol: asset.symbol,
      amount: Number(tokenAmount.toFixed(6)),
      chain: asset.chain,
      method: methodLabel,
    });
    setLastTx(tx);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Fund Your Wallet
        </div>
        <h1 className="text-2xl font-bold text-white">Deposit & Buy Assets</h1>
      </div>

      {lastTx && (
        <div className="obsidian-card flex items-center justify-between gap-3 rounded-2xl border-emerald-500/30 p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-white">
                +{lastTx.amount} {lastTx.symbol} Credited
              </p>
              <p className="text-xs text-slate-400">{lastTx.note}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection("wallet")}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            View Balance
          </button>
        </div>
      )}

      <form onSubmit={handleDeposit} className="obsidian-card space-y-5 rounded-2xl p-6">
        {/* Payment / Funding Method */}
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Funding Method
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                method === "card"
                  ? "border-emerald-500/50 bg-emerald-500/15 text-white"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              }`}
            >
              <CreditCard className="h-4 w-4 text-emerald-400" />
              <div>
                <div className="text-xs font-semibold">Card / Apple Pay</div>
                <div className="text-[10px] text-slate-400">Instant</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod("bank")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                method === "bank"
                  ? "border-indigo-500/50 bg-indigo-500/15 text-white"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              }`}
            >
              <Building2 className="h-4 w-4 text-indigo-400" />
              <div>
                <div className="text-xs font-semibold">Bank Transfer</div>
                <div className="text-[10px] text-slate-400">0% fee</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod("faucet")}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition ${
                method === "faucet"
                  ? "border-cyan-500/50 bg-cyan-500/15 text-white"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              }`}
            >
              <Droplets className="h-4 w-4 text-cyan-400" />
              <div>
                <div className="text-xs font-semibold">Demo Faucet</div>
                <div className="text-[10px] text-slate-400">Free test funds</div>
              </div>
            </button>
          </div>
        </div>

        {/* Asset Selection */}
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Asset to Receive
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {DEPOSIT_ASSETS.map((a) => (
              <button
                key={a.symbol}
                type="button"
                onClick={() => setAssetSymbol(a.symbol)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  assetSymbol === a.symbol
                    ? "border-emerald-500/50 bg-emerald-500/15"
                    : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05]"
                }`}
              >
                <CoinBadge symbol={a.symbol} color={a.color} size="sm" />
                <div>
                  <div className="text-xs font-bold text-white">{a.symbol}</div>
                  <div className="text-[10px] text-slate-400">
                    {NETWORKS[a.chain].shortName}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* USD Amount */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Deposit Amount (USD)
            </label>
            <span className="tabular-nums text-xs text-slate-400">
              1 {asset.symbol} = {formatUsd(price)}
            </span>
          </div>

          <input
            type="number"
            min="1"
            step="any"
            value={usdInput}
            onChange={(e) => setUsdInput(e.target.value)}
            className="w-full rounded-xl border border-white/[0.08] bg-black/45 px-4 py-3 tabular-nums text-xl font-bold text-white focus:border-emerald-500/50 focus:outline-none"
          />

          <div className="mt-2 flex flex-wrap gap-2">
            {["100", "250", "500", "1000", "2500"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setUsdInput(preset)}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
              >
                ${preset}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">You Receive (Est.)</span>
            <span className="tabular-nums font-bold text-emerald-400">
              +{tokenAmount.toFixed(6)} {asset.symbol}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Destination Network</span>
            <span className="text-slate-200">{NETWORKS[asset.chain].name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Provider Fee</span>
            <span className="tabular-nums text-slate-200">
              {method === "card" ? formatUsd(usdNum * 0.005) : "$0.00 (Free)"}
            </span>
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
        >
          <PlusCircle className="h-4 w-4" />
          {wallet
            ? `Deposit ${formatUsd(usdNum)} in ${asset.symbol}`
            : "Connect Wallet to Deposit"}
        </button>
      </form>
    </div>
  );
}
