"use client";

import React, { useState } from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Copy,
  PlusCircle,
  Search,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { TransactionType } from "@/lib/types";
import { formatUsd, shortenAddress } from "@/lib/walletEngine";

export function TransactionsView() {
  const { transactions, hideBalances, pushToast } = useWallet();
  const [filter, setFilter] = useState<"all" | TransactionType>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = transactions.filter((tx) => {
    const matchesType = filter === "all" || tx.type === filter;
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      tx.symbol.toLowerCase().includes(q) ||
      (tx.toSymbol?.toLowerCase().includes(q) ?? false) ||
      tx.hash.toLowerCase().includes(q) ||
      (tx.note?.toLowerCase().includes(q) ?? false);
    return matchesType && matchesQuery;
  });

  const copyHash = async (id: string, hash: string) => {
    await navigator.clipboard.writeText(hash);
    setCopiedId(id);
    pushToast({ title: "Tx Hash Copied", description: shortenAddress(hash, 10, 8), variant: "info" });
    setTimeout(() => setCopiedId(null), 1500);
  };

  const renderIcon = (type: TransactionType) => {
    if (type === "send") {
      return (
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/15 text-rose-400">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      );
    }
    if (type === "receive") {
      return (
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
          <ArrowDownLeft className="h-4 w-4" />
        </span>
      );
    }
    if (type === "swap") {
      return (
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-500/25 bg-amber-500/15 text-amber-400">
          <ArrowLeftRight className="h-4 w-4" />
        </span>
      );
    }
    return (
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
        <PlusCircle className="h-4 w-4" />
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Activity Ledger
        </div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
      </div>

      <div className="obsidian-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["all", "send", "receive", "swap", "deposit"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                  filter === t
                    ? "border border-indigo-500/40 bg-indigo-500/15 text-white"
                    : "border border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-slate-200"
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
              placeholder="Search coin or tx hash..."
              className="w-full rounded-xl border border-white/[0.08] bg-black/40 py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500/40 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No transactions match this filter yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3">
                  {renderIcon(tx.type)}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold capitalize text-white">
                        {tx.type === "swap"
                          ? `Swap ${tx.symbol} → ${tx.toSymbol}`
                          : `${tx.type} ${tx.symbol}`}
                      </span>
                      <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] capitalize text-emerald-300">
                        {tx.status}
                      </span>
                      <span className="rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-slate-400">
                        {NETWORKS[tx.chain].shortName}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{new Date(tx.timestamp).toLocaleString()}</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => copyHash(tx.id, tx.hash)}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 hover:text-white"
                      >
                        {shortenAddress(tx.hash, 8, 6)}
                        {copiedId === tx.id ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                      {tx.note && (
                        <>
                          <span>·</span>
                          <span className="text-slate-400">{tx.note}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`tabular-nums text-sm font-bold ${
                      tx.type === "send"
                        ? "text-rose-400"
                        : tx.type === "swap"
                        ? "text-amber-300"
                        : "text-emerald-400"
                    }`}
                  >
                    {tx.type === "send" ? "-" : tx.type === "swap" ? "" : "+"}
                    {hideBalances ? "••••" : tx.amount} {tx.symbol}
                    {tx.type === "swap" && tx.toAmount
                      ? ` → +${tx.toAmount.toFixed(4)} ${tx.toSymbol}`
                      : ""}
                  </div>
                  <div className="tabular-nums text-xs text-slate-500">
                    {formatUsd(tx.usdValue, hideBalances)} · Fee {formatUsd(tx.feeUsd)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
