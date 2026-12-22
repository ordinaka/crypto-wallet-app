"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, Flame, ShieldAlert, Wallet } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { ChainId, WalletTransaction } from "@/lib/types";
import {
  formatCrypto,
  formatUsd,
  isValidAddressForChain,
  shortenAddress,
} from "@/lib/walletEngine";
import { CoinBadge } from "./Sparkline";

const SAMPLE_RECIPIENTS: Record<ChainId, string> = {
  ethereum: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  bsc: "0x8894E0a0c962CB723c1976a4421c95949bE2D4E3",
  polygon: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
  solana: "HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH",
  bitcoin: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
};

export function SendView() {
  const {
    wallet,
    holdings,
    getCoinPrice,
    executeSend,
    prefillSendSymbol,
    setPrefillSendSymbol,
    setActiveSection,
  } = useWallet();

  const [selectedSymbol, setSelectedSymbol] = useState<string>(holdings[0]?.symbol ?? "ETH");
  const [recipient, setRecipient] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<WalletTransaction | null>(null);

  useEffect(() => {
    if (prefillSendSymbol) {
      setSelectedSymbol(prefillSendSymbol);
      setPrefillSendSymbol(null);
    }
  }, [prefillSendSymbol, setPrefillSendSymbol]);

  const activeHolding = holdings.find((h) => h.symbol === selectedSymbol) ?? holdings[0];
  const chain: ChainId = activeHolding?.chain ?? "ethereum";
  const network = NETWORKS[chain];
  const price = getCoinPrice(activeHolding?.symbol ?? "ETH");
  const parsedAmount = parseFloat(amountStr) || 0;
  const usdValue = parsedAmount * price;

  const setPercent = (pct: number) => {
    if (!activeHolding) return;
    const val = activeHolding.balance * pct;
    setAmountStr(val > 0 ? Number(val.toFixed(6)).toString() : "0");
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!wallet) {
      setError("Please connect or create a wallet first.");
      return;
    }
    if (wallet.isLocked) {
      setError("Your vault is locked. Unlock it from the sidebar first.");
      return;
    }
    if (!isValidAddressForChain(recipient, chain)) {
      setError(`Invalid ${network.name} recipient address.`);
      return;
    }
    if (parsedAmount <= 0) {
      setError("Enter an amount greater than 0.");
      return;
    }
    if (!activeHolding || parsedAmount > activeHolding.balance) {
      setError(`Insufficient ${activeHolding?.symbol} balance.`);
      return;
    }

    setSubmitting(true);
    try {
      const tx = await executeSend({
        symbol: activeHolding.symbol,
        toAddress: recipient.trim(),
        amount: parsedAmount,
        chain,
        note: note.trim() || undefined,
      });
      setReceipt(tx);
      setAmountStr("");
      setRecipient("");
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Outgoing Transfer
        </div>
        <h1 className="text-2xl font-bold text-white">Send / Transfer Crypto</h1>
      </div>

      {receipt && (
        <div className="obsidian-card rounded-2xl border-emerald-500/30 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              <div>
                <h2 className="text-sm font-bold text-white">
                  Transfer Confirmed: {receipt.amount} {receipt.symbol}
                </h2>
                <p className="text-xs text-slate-400">
                  Sent to <span className="font-mono">{shortenAddress(receipt.toAddress, 8, 6)}</span>{" "}
                  · Hash <span className="font-mono">{shortenAddress(receipt.hash, 8, 6)}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection("transactions")}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.08]"
            >
              View History
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSend} className="obsidian-card space-y-5 rounded-2xl p-6">
        {/* Asset Picker */}
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Select Asset
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {holdings.map((h) => {
              const selected = h.symbol === activeHolding?.symbol;
              return (
                <button
                  key={h.symbol}
                  type="button"
                  onClick={() => {
                    setSelectedSymbol(h.symbol);
                    setError(null);
                  }}
                  className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    selected
                      ? "border-indigo-500/50 bg-indigo-500/15"
                      : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}
                >
                  <CoinBadge symbol={h.symbol} color={h.color} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white">{h.symbol}</div>
                    <div className="truncate tabular-nums text-[10px] text-slate-400">
                      {formatCrypto(h.balance)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipient Address */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Recipient Address ({network.name})
            </label>
            <button
              type="button"
              onClick={() => setRecipient(SAMPLE_RECIPIENTS[chain])}
              className="text-[11px] text-indigo-400 hover:text-indigo-300"
            >
              Paste sample {network.shortName} address
            </button>
          </div>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder={
              chain === "solana"
                ? "Solana Base58 address..."
                : chain === "bitcoin"
                ? "bc1q... Bitcoin address"
                : "0x... EVM address"
            }
            className="w-full rounded-xl border border-white/[0.08] bg-black/45 px-3.5 py-3 font-mono text-xs text-white placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none"
          />
        </div>

        {/* Amount */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Amount ({activeHolding?.symbol})
            </label>
            <span className="tabular-nums text-xs text-slate-400">
              Available:{" "}
              <strong className="text-slate-200">
                {formatCrypto(activeHolding?.balance ?? 0)} {activeHolding?.symbol}
              </strong>
            </span>
          </div>

          <div className="relative">
            <input
              type="number"
              step="any"
              min="0"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-xl border border-white/[0.08] bg-black/45 px-3.5 py-3 pr-24 tabular-nums text-lg font-bold text-white placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
            <span className="absolute right-3.5 top-3.5 tabular-nums text-xs text-slate-400">
              ≈ {formatUsd(usdValue)}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2">
            {[0.25, 0.5, 0.75, 1].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setPercent(pct)}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-white/[0.08]"
              >
                {pct === 1 ? "MAX" : `${pct * 100}%`}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Memo */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Memo / Note (Optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Hardware cold wallet transfer"
            className="w-full rounded-xl border border-white/[0.08] bg-black/45 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none"
          />
        </div>

        {/* Network Fee Preview */}
        <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs">
          <span className="flex items-center gap-2 text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            Estimated Network Fee ({network.name})
          </span>
          <span className="tabular-nums font-semibold text-slate-200">
            {network.gasUnit} (~{formatUsd(network.estGasUsd)})
          </span>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!wallet ? (
          <button
            type="button"
            onClick={() => setActiveSection("connect")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Wallet className="h-4 w-4" />
            Connect Wallet to Send
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50"
          >
            <ArrowUpRight className="h-4 w-4" />
            {submitting
              ? "Broadcasting Transaction..."
              : `Send ${parsedAmount > 0 ? parsedAmount : ""} ${activeHolding?.symbol ?? ""}`}
          </button>
        )}
      </form>
    </div>
  );
}
