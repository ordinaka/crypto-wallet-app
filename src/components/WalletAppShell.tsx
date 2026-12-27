"use client";

import React, { useCallback, useState } from "react";
import { useWallet, WalletProvider } from "@/context/WalletContext";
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

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <WalletProvider>
      {showSplash && <SplashScreen durationMs={4000} onComplete={handleSplashComplete} />}
      <div className="flex min-h-screen bg-[#06080d] text-slate-100">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopTickerBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
            <ActiveViewRouter />
          </main>
        </div>

        <ToastContainer />
      </div>
    </WalletProvider>
  );
}
