"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ArrowDownLeft, Check, Copy, ShieldCheck, Sparkles } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { ChainId } from "@/lib/types";

export function ReceiveView() {
  const { wallet, getAddressForChain, executeDeposit, setActiveSection, pushToast } =
    useWallet();
  const [chain, setChain] = useState<ChainId>("ethereum");
  const [copied, setCopied] = useState(false);

  const network = NETWORKS[chain];
  const address = getAddressForChain(chain);

  const handleCopy = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
    pushToast({
      title: `${network.shortName} Address Copied`,
      description: address,
      variant: "info",
    });
    setTimeout(() => setCopied(false), 1800);
  };

  const simulateIncoming = () => {
    const symbol = network.symbol === "POL" ? "USDC" : network.symbol;
    const amt = symbol === "BTC" ? 0.015 : symbol === "ETH" ? 0.25 : symbol === "SOL" ? 2.5 : 1.0;
    executeDeposit({
      symbol,
      amount: amt,
      chain,
      method: "Incoming Wallet Transfer",
    });
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Multi-Chain Deposit Address
        </div>
        <h1 className="text-2xl font-bold text-white">Receive Crypto</h1>
      </div>

      {/* Chain Switcher */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(NETWORKS) as ChainId[]).map((key) => {
          const net = NETWORKS[key];
          const active = chain === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setChain(key)}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? "border-cyan-500/40 bg-cyan-500/15 text-white"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: net.color }} />
              {net.name}
            </button>
          );
        })}
      </div>

      {!wallet ? (
        <div className="obsidian-card rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-300">
            Connect or create a wallet to generate your multi-chain receive QR code.
          </p>
          <button
            type="button"
            onClick={() => setActiveSection("connect")}
            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Connect Wallet
          </button>
        </div>
      ) : (
        <div className="obsidian-card rounded-2xl p-6 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-300">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: network.color }} />
            Send only <strong>{network.name}</strong> compatible assets to this address
          </div>

          <div className="mx-auto my-6 inline-flex rounded-2xl bg-white p-4 shadow-[0_0_40px_-10px_rgba(34,211,238,0.45)]">
            <QRCodeSVG value={address} size={200} />
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/45 p-3.5">
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Your {network.shortName} Address
            </div>
            <div className="break-all font-mono text-xs text-slate-100">{address}</div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleCopy}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-600 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-500"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Address Copied!" : "Copy Address"}
            </button>

            <button
              type="button"
              onClick={simulateIncoming}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4" />
              Simulate Incoming Transfer
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Self-custody address verified locally</span>
            <ArrowDownLeft className="h-3.5 w-3.5 text-cyan-400" />
          </div>
        </div>
      )}
    </div>
  );
}
