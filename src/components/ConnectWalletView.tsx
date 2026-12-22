"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Copy,
  Download,
  KeyRound,
  Link2,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { shortenAddress } from "@/lib/walletEngine";

export function ConnectWalletView() {
  const {
    wallet,
    connectMetaMask,
    connectSimulatedWalletConnect,
    createNewWallet,
    importWalletFromSecret,
    disconnectWallet,
    setActiveSection,
    pushToast,
  } = useWallet();

  const [secretInput, setSecretInput] = useState("");
  const [walletLabel, setWalletLabel] = useState("My Trust Vault");
  const [importError, setImportError] = useState<string | null>(null);
  const [mmLoading, setMmLoading] = useState(false);
  const [mmError, setMmError] = useState<string | null>(null);
  const [wcModalProvider, setWcModalProvider] = useState<string | null>(null);
  const [createdMnemonic, setCreatedMnemonic] = useState<string | null>(null);

  const handleMetaMask = async () => {
    setMmError(null);
    setMmLoading(true);
    try {
      await connectMetaMask();
    } catch (err) {
      setMmError(err instanceof Error ? err.message : "Failed to connect browser wallet.");
    } finally {
      setMmLoading(false);
    }
  };

  const handleCreate = (empty: boolean) => {
    const w = createNewWallet(walletLabel.trim() || "Main Wallet", empty);
    if (w.mnemonic) {
      setCreatedMnemonic(w.mnemonic);
    }
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    try {
      importWalletFromSecret(secretInput, walletLabel.trim() || "Imported Wallet");
      setSecretInput("");
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Invalid recovery phrase or key.");
    }
  };

  const copyPhrase = async () => {
    if (!createdMnemonic) return;
    await navigator.clipboard.writeText(createdMnemonic);
    pushToast({
      title: "Recovery Phrase Copied",
      description: "Store it offline in a safe place.",
      variant: "info",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Web3 & Self-Custody
          </div>
          <h1 className="text-2xl font-bold text-white">Connect Wallet</h1>
        </div>

        {wallet && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              Active: <strong className="text-white">{wallet.label}</strong> (
              <span className="font-mono">{shortenAddress(wallet.address)}</span>)
            </span>
            <button
              type="button"
              onClick={disconnectWallet}
              className="ml-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] text-rose-300 hover:bg-rose-500/20"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>

      {/* Newly Created Mnemonic Banner */}
      {createdMnemonic && (
        <div className="obsidian-card rounded-2xl border-emerald-500/30 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-sm font-bold text-white">
                Your New 12-Word Secret Recovery Phrase
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyPhrase}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Phrase
              </button>
              <button
                type="button"
                onClick={() => setActiveSection("dashboard")}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Go to Dashboard →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {createdMnemonic.split(" ").map((word, idx) => (
              <div
                key={`${word}-${idx}`}
                className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-black/40 px-3 py-2 text-xs"
              >
                <span className="tabular-nums text-[10px] text-slate-500">{idx + 1}.</span>
                <span className="font-mono font-medium text-slate-100">{word}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-amber-300/90">
            Write these 12 words down offline. Anyone with this phrase can access your funds.
          </p>
        </div>
      )}

      {/* Grid of Connection Methods */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. Browser / Hardware / WalletConnect */}
        <div className="obsidian-card space-y-4 rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
              <Link2 className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">External Web3 Wallets</h2>
              <p className="text-xs text-slate-400">
                Connect an installed extension or pair mobile Trust Wallet via QR
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleMetaMask}
              disabled={mmLoading}
              className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition hover:border-amber-500/40 hover:bg-white/[0.05]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    MetaMask / Browser Extension
                  </div>
                  <div className="text-xs text-slate-400">
                    Real EIP-1193 connection & live ETH balance
                  </div>
                </div>
              </div>
              <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                {mmLoading ? "Connecting..." : "Connect"}
              </span>
            </button>

            {mmError && (
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {mmError}
              </div>
            )}

            <button
              type="button"
              onClick={() => setWcModalProvider("Trust Wallet Mobile")}
              className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition hover:border-sky-500/40 hover:bg-white/[0.05]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/30">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Trust Wallet / WalletConnect
                  </div>
                  <div className="text-xs text-slate-400">
                    Scan QR code with your mobile wallet app
                  </div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                <QrCode className="h-3 w-3" />
                Scan QR
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWcModalProvider("Coinbase / Ledger Vault")}
              className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition hover:border-indigo-500/40 hover:bg-white/[0.05]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Coinbase Wallet / Hardware Bridge
                  </div>
                  <div className="text-xs text-slate-400">
                    Quick QR bridge pairing session
                  </div>
                </div>
              </div>
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300">
                Pair
              </span>
            </button>
          </div>
        </div>

        {/* 2. Create or Import Self-Custody Trust-Style Wallet */}
        <div className="obsidian-card space-y-5 rounded-2xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <KeyRound className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                Local Multi-Chain Wallet (Trust Style)
              </h2>
              <p className="text-xs text-slate-400">
                Generate a real BIP-39 12-word phrase or import an existing seed
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Wallet Label
            </label>
            <input
              type="text"
              value={walletLabel}
              onChange={(e) => setWalletLabel(e.target.value)}
              placeholder="e.g. Main Vault"
              className="w-full rounded-xl border border-white/[0.08] bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleCreate(false)}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4" />
              Create Wallet (Starter Funds)
            </button>
            <button
              type="button"
              onClick={() => handleCreate(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
            >
              <Plus className="h-4 w-4" />
              Create Fresh ($0) Wallet
            </button>
          </div>

          <form onSubmit={handleImport} className="space-y-3 border-t border-white/[0.06] pt-4">
            <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Import 12/24-Word Seed Phrase or Private Key
            </label>
            <textarea
              rows={3}
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              placeholder="Enter 12 or 24 recovery words separated by spaces, or 0x private key..."
              className="w-full rounded-xl border border-white/[0.08] bg-black/40 px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none"
            />
            {importError && <p className="text-xs text-rose-400">{importError}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Download className="h-4 w-4" />
              Import & Activate Wallet
            </button>
          </form>
        </div>
      </div>

      {/* WalletConnect QR Modal */}
      {wcModalProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="obsidian-card w-full max-w-sm rounded-2xl p-6 text-center">
            <h3 className="text-base font-bold text-white">{wcModalProvider}</h3>
            <p className="mt-1 text-xs text-slate-400">
              Scan this pairing QR inside your mobile wallet app
            </p>
            <div className="mx-auto my-5 inline-flex rounded-2xl bg-white p-4 shadow-lg">
              <QRCodeSVG
                value={`wc:trustwallet-pair-${Date.now()}@2?relay-protocol=irn&symKey=8f9c2a`}
                size={180}
              />
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setWcModalProvider(null)}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] py-2.5 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  connectSimulatedWalletConnect(wcModalProvider);
                  setWcModalProvider(null);
                  setActiveSection("dashboard");
                }}
                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Approve Pairing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
