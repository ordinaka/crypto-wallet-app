"use client";

import React, { useEffect, useState } from "react";
import { Bell, ChevronDown, Globe, Menu, Radio, ShieldCheck, Wallet } from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { NETWORKS } from "@/lib/constants";
import { ChainId } from "@/lib/types";
import { formatUsd, shortenAddress } from "@/lib/walletEngine";
import { CoinBadge, Sparkline } from "./Sparkline";

interface TopTickerBarProps {
  onOpenMobileMenu: () => void;
}

export function TopTickerBar({ onOpenMobileMenu }: TopTickerBarProps) {
  const {
    marketCoins,
    selectedChain,
    setSelectedChain,
    wallet,
    setActiveSection,
    transactions,
  } = useWallet();

  const [timeLabel, setTimeLabel] = useState<string>("");
  const [networkOpen, setNetworkOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      setTimeLabel(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    update();
    const timer = setInterval(update, 15000);
    return () => clearInterval(timer);
  }, []);

  const tickerCoins = marketCoins.slice(0, 8);
  const currentNetwork = NETWORKS[selectedChain];

  return (
    <header className="sticky top-0 z-30 flex h-12 w-full items-center justify-between border-b border-white/[0.06] bg-[#07090f]/90 px-3 backdrop-blur-xl lg:px-5">
      {/* Mobile menu toggle */}
      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] lg:hidden"
        aria-label="Open navigation menu"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Scrolling Crypto Price Ticker */}
      <div className="relative flex-1 overflow-hidden mask-fade-edges pr-4">
        <div className="animate-ticker flex items-center gap-6">
          {[...tickerCoins, ...tickerCoins].map((coin, idx) => {
            const up = coin.change24h >= 0;
            return (
              <button
                key={`${coin.id}-${idx}`}
                type="button"
                onClick={() => setActiveSection("market")}
                className="group flex shrink-0 items-center gap-2 rounded-md px-1.5 py-0.5 text-xs transition hover:bg-white/[0.04]"
              >
                <CoinBadge symbol={coin.symbol} color={coin.color} size="xs" />
                <span className="font-semibold text-slate-200 group-hover:text-white">
                  {coin.symbol}
                </span>
                <span className="tabular-nums text-slate-300">{formatUsd(coin.price)}</span>
                <span
                  className={`tabular-nums text-[11px] font-medium ${
                    up ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {up ? "+" : ""}
                  {coin.change24h.toFixed(2)}%
                </span>
                <Sparkline
                  data={coin.sparkline}
                  positive={up}
                  width={34}
                  height={13}
                  className="opacity-85"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Utility Controls */}
      <div className="flex shrink-0 items-center gap-2">
        {/* Live Time Pill */}
        <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-2.5 py-1 text-[11px] text-slate-400 sm:flex">
          <Radio className="h-3 w-3 text-emerald-400" />
          <span className="tabular-nums">{timeLabel || "LIVE"}</span>
        </div>

        {/* Network Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNetworkOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#0f131c] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-white/20"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: currentNetwork.color }}
            />
            <span className="hidden md:inline">{currentNetwork.name}</span>
            <span className="md:hidden">{currentNetwork.shortName}</span>
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>

          {networkOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-[#0d111a] p-1.5 shadow-2xl">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Active Network
              </div>
              {(Object.keys(NETWORKS) as ChainId[]).map((chainKey) => {
                const net = NETWORKS[chainKey];
                const active = selectedChain === chainKey;
                return (
                  <button
                    key={chainKey}
                    type="button"
                    onClick={() => {
                      setSelectedChain(chainKey);
                      setNetworkOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                      active
                        ? "bg-indigo-500/15 text-white"
                        : "text-slate-300 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: net.color }}
                      />
                      {net.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{net.shortName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setNetworkOpen(false);
            }}
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#0f131c] text-slate-300 transition hover:border-white/20 hover:text-white"
            aria-label="Recent activity notifications"
          >
            <Bell className="h-3.5 w-3.5" />
            {transactions.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-white/10 bg-[#0d111a] p-2.5 shadow-2xl">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-white">Recent Activity</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection("transactions");
                    setNotifOpen(false);
                  }}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300"
                >
                  View all
                </button>
              </div>
              {transactions.slice(0, 3).length === 0 ? (
                <p className="px-1 py-3 text-xs text-slate-500">No recent wallet activity.</p>
              ) : (
                <div className="space-y-1.5">
                  {transactions.slice(0, 3).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between rounded-lg bg-white/[0.03] px-2.5 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium capitalize text-slate-200">
                          {tx.type} {tx.symbol}
                        </p>
                        <p className="text-[10px] text-slate-500">{tx.note}</p>
                      </div>
                      <span className="tabular-nums font-medium text-emerald-400">
                        {tx.amount} {tx.symbol}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Wallet Status Button */}
        <button
          type="button"
          onClick={() => setActiveSection("connect")}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
            wallet
              ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15"
              : "border-indigo-500/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25"
          }`}
        >
          {wallet ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <ShieldCheck className="hidden h-3.5 w-3.5 sm:inline" />
              <span className="font-mono text-[11px]">{shortenAddress(wallet.address, 5, 4)}</span>
            </>
          ) : (
            <>
              <Wallet className="h-3.5 w-3.5" />
              <span>Connect</span>
            </>
          )}
        </button>

        {/* Global Chain Icon */}
        <span className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.02] text-slate-400 xl:inline-flex">
          <Globe className="h-3.5 w-3.5" />
        </span>
      </div>
    </header>
  );
}
