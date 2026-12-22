"use client";

import React, { useState } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, Lock, ShieldCheck, Unlock } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { shortenAddress } from "@/lib/walletEngine";

export function SecurityView() {
  const { wallet, toggleLockWallet, setActiveSection, pushToast } = useWallet();
  const [revealSeed, setRevealSeed] = useState(false);
  const [copied, setCopied] = useState(false);

  const copySeed = async () => {
    if (!wallet?.mnemonic) return;
    await navigator.clipboard.writeText(wallet.mnemonic);
    setCopied(true);
    pushToast({
      title: "Recovery Phrase Copied",
      description: "Never share your seed phrase with anyone.",
      variant: "info",
    });
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Self-Custody Protection
        </div>
        <h1 className="text-2xl font-bold text-white">Security & Recovery Keys</h1>
      </div>

      {!wallet ? (
        <div className="obsidian-card rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-300">No wallet is currently active.</p>
          <button
            type="button"
            onClick={() => setActiveSection("connect")}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Connect or Create Wallet
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Vault Lock Status */}
          <div className="obsidian-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-white">
                  {wallet.label} ({shortenAddress(wallet.address)})
                </div>
                <div className="text-xs text-slate-400">
                  Mode: {wallet.mode === "metamask" ? "External Browser Wallet" : "Local Self-Custody"} ·{" "}
                  Status: {wallet.isLocked ? "Locked" : "Unlocked"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleLockWallet}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                wallet.isLocked
                  ? "bg-amber-500 text-black hover:bg-amber-400"
                  : "border border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]"
              }`}
            >
              {wallet.isLocked ? (
                <>
                  <Unlock className="h-3.5 w-3.5" /> Unlock Vault
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" /> Lock Vault
                </>
              )}
            </button>
          </div>

          {/* 12-Word Secret Recovery Phrase */}
          <div className="obsidian-card rounded-2xl p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-bold text-white">Secret Recovery Phrase</h2>
              </div>

              {wallet.mnemonic && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRevealSeed((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.08]"
                  >
                    {revealSeed ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Reveal
                      </>
                    )}
                  </button>
                  {revealSeed && (
                    <button
                      type="button"
                      onClick={copySeed}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200 hover:bg-white/[0.08]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy
                    </button>
                  )}
                </div>
              )}
            </div>

            {!wallet.mnemonic ? (
              <p className="text-xs text-slate-400">
                This wallet is connected externally ({wallet.label}) or imported via private key, so
                its recovery phrase is managed outside TrustWallet.
              </p>
            ) : revealSeed ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {wallet.mnemonic.split(" ").map((word, idx) => (
                  <div
                    key={`${word}-${idx}`}
                    className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/40 px-3 py-2 text-xs"
                  >
                    <span className="tabular-nums text-[10px] text-slate-500">{idx + 1}.</span>
                    <span className="font-mono font-medium text-slate-100">{word}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/15 bg-black/30 p-6 text-center text-xs text-slate-400">
                Your 12-word phrase is hidden for privacy. Click <strong>Reveal</strong> when nobody
                is viewing your screen.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
