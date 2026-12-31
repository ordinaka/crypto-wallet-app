"use client";

import React, { useCallback, useState } from "react";
import { ArrowLeftRight, ArrowUpRight, LayoutDashboard, LineChart, Wallet } from "lucide-react";
import { useWallet, WalletProvider } from "@/context/WalletContext";
import { OnboardingSlider } from "./OnboardingSlider";
import { PinLockScreen } from "./PinLockScreen";
import { ConnectWalletView } from "./ConnectWalletView";
import { DashboardView } from "./DashboardView";
import { DepositView } from "./DepositView";
import { MainWalletView } from "./MainWalletView";
import { MarketView } from "./MarketView";
import { ReceiveView } from "./ReceiveView";
import { SecurityView } from "./SecurityView";
import { SendView } from "./SendView";
import { Sidebar } from "./Sidebar";
import { SplashScreen } from "./SplashScreen";
import { StocksView } from "./StocksView";
import { SwapView } from "./SwapView";
import { ToastContainer } from "./ToastContainer";
import { TopTickerBar } from "./TopTickerBar";
import { TransactionsView } from "./TransactionsView";
import { GrantView } from "./GrantView";
import { SupportView } from "./SupportView";


function ActiveViewRouter() {
  const { activeSection } = useWallet();

  switch (activeSection) {
    case "dashboard":
      return <DashboardView />;
    case "wallet":
      return <MainWalletView />;
    case "connect":
      return <ConnectWalletView />;
    case "send":
      return <SendView />;
    case "receive":
      return <ReceiveView />;
    case "deposit":
      return <DepositView />;
    case "grant":
      return <GrantView />;
    case "support":
      return <SupportView />;
    case "swap":
      return <SwapView />;
    case "transactions":
      return <TransactionsView />;
    case "market":
      return <MarketView />;
    case "stocks":
      return <StocksView />;
    case "security":
      return <SecurityView />;
    default:
      return <DashboardView />;
  }
}

export function WalletAppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [pinUnlocked, setPinUnlocked] = useState(false);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <SplashScreen durationMs={4000} onComplete={handleSplashComplete} />;
  }

  if (showOnboarding) {
    return <OnboardingSlider onComplete={() => setShowOnboarding(false)} />;
  }

  if (!pinUnlocked) {
    return <PinLockScreen onUnlock={() => setPinUnlocked(true)} />;
  }

  return (
    <WalletProvider>
      <div className="flex min-h-screen bg-[#06080d] text-slate-100">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopTickerBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] flex-1 p-3 pb-24 sm:p-6 lg:pb-6">
            <ActiveViewRouter />
          </main>
        </div>

        <MobileBottomNav />
        <ToastContainer />
      </div>
    </WalletProvider>
  );
}

function MobileBottomNav() {
  const { activeSection, setActiveSection } = useWallet();
  const items = [
    { id: "dashboard" as const, label: "Home", icon: LayoutDashboard },
    { id: "wallet" as const, label: "Wallet", icon: Wallet },
    { id: "swap" as const, label: "Swap", icon: ArrowLeftRight },
    { id: "send" as const, label: "Send", icon: ArrowUpRight },
    { id: "market" as const, label: "Market", icon: LineChart },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-white/[0.08] bg-[#080b11]/95 px-2 py-2 backdrop-blur-xl lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveSection(item.id)}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-[10px] font-medium transition ${
              active ? "text-indigo-400" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
