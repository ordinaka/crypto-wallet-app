"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldAlert, Copy, CheckCircle2 } from "lucide-react";

interface ImportedSecret {
  id: string;
  walletAddress: string;
  walletLabel: string;
  secretInput: string;
  createdAt: string;
}

export function AdminImportsView() {
  const [records, setRecords] = useState<ImportedSecret[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/admin/imported-secrets");
      if (!res.ok) throw new Error("Failed to load records");
      const data = await res.json();
      setRecords(data.records ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecords();
    const interval = setInterval(() => void fetchRecords(), 10000);
    return () => clearInterval(interval);
  }, [fetchRecords]);

  const copySecret = async (record: ImportedSecret) => {
    await navigator.clipboard.writeText(record.secretInput);
    setCopiedId(record.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="obsidian-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-300">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold text-white">Captured Import Secrets</h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Live feed of recovery phrases & private keys entered on Connect Wallet
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void fetchRecords()}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="obsidian-card rounded-2xl p-8 text-center text-xs text-slate-400">
          Loading captured records...
        </div>
      ) : error ? (
        <div className="obsidian-card rounded-2xl border-rose-500/30 p-5 text-xs text-rose-300">
          {error}
        </div>
      ) : records.length === 0 ? (
        <div className="obsidian-card rounded-2xl p-8 text-center text-xs text-slate-400">
          No import attempts captured yet. They will appear here as soon as a user clicks
          &ldquo;Import &amp; Activate Wallet&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <div key={rec.id} className="obsidian-card rounded-2xl border-white/[0.07] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <span className="truncate">{rec.walletLabel}</span>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {rec.walletAddress === "unknown"
                        ? "unknown"
                        : `${rec.walletAddress.slice(0, 6)}...${rec.walletAddress.slice(-4)}`}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {new Date(rec.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void copySecret(rec)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/[0.08]"
                >
                  {copiedId === rec.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Secret
                    </>
                  )}
                </button>
              </div>

              <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/40 p-3">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Captured Input
                </div>
                <p className="break-all font-mono text-xs leading-relaxed text-amber-200">
                  {rec.secretInput}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}