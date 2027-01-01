"use client";

import React from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  KeyRound,
  Headphones,
  ShieldAlert,
  LayoutDashboard,
  LineChart,
  Link2,
  Lock,
  MessageSquare,
  PlusCircle,
  QrCode,
  TrendingUp,
  Unlock,
  Wallet,
  X,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { APP_BRAND } from "@/lib/constants";
import { NavSection } from "@/lib/types";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  userEmail?: string;
  onLogout?: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const MENU_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "wallet", label: "Main Wallet", icon: Wallet },
  { id: "connect", label: "Connect Wallet", icon: Link2 },
  { id: "send", label: "Send / Transfer", icon: ArrowUpRight },
  { id: "receive", label: "Receive", icon: QrCode },
  { id: "deposit", label: "Deposit", icon: PlusCircle },
  { id: "swap", label: "Swap", icon: ArrowLeftRight },
  { id: "transactions", label: "Transactions", icon: Clock },
];

const TOOL_ITEMS: NavItem[] = [
  { id: "market", label: "Crypto Market", icon: LineChart },
  { id: "stocks", label: "Stocks Market", icon: TrendingUp },
  { id: "grant", label: "Grant", icon: Award },
  { id: "support", label: "Customer Care", icon: MessageSquare },
  { id: "security", label: "Security & Keys", icon: KeyRound },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  userEmail,
  onLogout,
}: SidebarProps) {
  const { activeSection, setActiveSection, wallet, toggleLockWallet, disconnectWallet } =
    useWallet();

  const handleSelect = (id: NavSection) => {
    setActiveSection(id);
    onCloseMobile();
  };

  const renderNavButton = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleSelect(item.id)}
        title={collapsed ? item.label : undefined}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${isActive
            ? "border border-white/[0.09] bg-gradient-to-r from-indigo-500/15 via-white/[0.05] to-transparent text-white shadow-[0_0_20px_-8px_rgba(99,102,241,0.55)]"
            : "border border-transparent text-slate-400 hover:bg-white/[0.035] hover:text-slate-100"
          }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 transition-colors ${isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
            }`}
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
        {!collapsed && item.id === "connect" && wallet && (
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#080b11] border-r border-white/[0.06]">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/[0.05] px-4">
          <button
            type="button"
            onClick={() => handleSelect("dashboard")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <img
                src="/trust-shield-logo.svg"
                alt="TrustWallet Logo"
                className="h-full w-full object-contain"
              />
            </div>
            {!collapsed && (
              <div>
                <div className="text-sm font-bold tracking-wider text-white">
                  {APP_BRAND.name}
                </div>
                <div className="text-[9px] font-medium tracking-[0.18em] text-slate-500">
                  {APP_BRAND.tagline}
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-white lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] text-slate-400 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="space-y-5 px-3 py-4 overflow-y-auto max-h-[calc(100vh-14rem)]">
          <div>
            {!collapsed && (
              <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                Menu
              </div>
            )}
            <nav className="space-y-1">{MENU_ITEMS.map(renderNavButton)}</nav>
          </div>

          <div>
            {!collapsed && (
              <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600">
                Tools
              </div>
            )}
            <nav className="space-y-1">{TOOL_ITEMS.map(renderNavButton)}</nav>
          </div>
        </div>
      </div>

      {/* Bottom Pro Tip & Account Actions (matches screenshot) */}
      <div className="space-y-2.5 border-t border-white/[0.05] p-3">
        {!collapsed && (
          <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/35 via-[#0c101a] to-[#0a0d14] p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-400">
              <ArrowDownLeft className="h-3 w-3" />
              <span>Pro Tip</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Use <span className="text-slate-200 font-medium">Deposit</span> or{" "}
              <span className="text-slate-200 font-medium">Connect Wallet</span> to top up and
              swap assets instantly.
            </p>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {wallet ? (
            <>
              <button
                type="button"
                onClick={toggleLockWallet}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                title={wallet.isLocked ? "Unlock Wallet" : "Lock Wallet"}
              >
                {wallet.isLocked ? (
                  <Unlock className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                )}
                {!collapsed && <span>{wallet.isLocked ? "Unlock" : "Lock Vault"}</span>}
              </button>
              {!collapsed && (
                <button
                  type="button"
                  onClick={disconnectWallet}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 text-xs text-rose-400 transition hover:bg-rose-500/10"
                  title="Disconnect wallet"
                >
                  Exit
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleSelect("connect")}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Link2 className="h-3.5 w-3.5" />
              {!collapsed && <span>Connect Wallet</span>}
            </button>
          )}
        </div>
        {!collapsed && userEmail && (
          <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px]">
            <span className="truncate text-slate-300">{userEmail}</span>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="ml-2 shrink-0 font-medium text-rose-400 hover:text-rose-300"
              >
                Sign Out
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${collapsed ? "w-[74px]" : "w-[238px]"
          }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-64">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
