"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_HOLDINGS,
  DEFAULT_TRANSACTIONS,
  FALLBACK_MARKET_COINS,
  NETWORKS,
} from "@/lib/constants";
import { applyLiveMicroTick } from "@/lib/market";
import { applyStockMicroTick, FALLBACK_STOCK_QUOTES } from "@/lib/stocks";
import {
  ActiveWallet,
  ChainId,
  MarketCoin,
  NavSection,
  StockQuote,
  WalletHolding,
  WalletTransaction,
} from "@/lib/types";
import {
  connectBrowserEvmWallet,
  createLocalMnemonicWallet,
  generateTxHash,
  importLocalWallet,
  shortenAddress,
} from "@/lib/walletEngine";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error";
}

interface WalletContextValue {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  selectedChain: ChainId;
  setSelectedChain: (chain: ChainId) => void;
  wallet: ActiveWallet | null;
  holdings: WalletHolding[];
  transactions: WalletTransaction[];
  marketCoins: MarketCoin[];
  marketSource: string;
  stockQuotes: StockQuote[];
  stockSource: string;
  hideBalances: boolean;
  setHideBalances: (hide: boolean) => void;
  totalPortfolioUsd: number;
  portfolio24hChangePct: number;
  portfolio24hChangeUsd: number;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  // Actions
  createNewWallet: (label?: string, empty?: boolean) => ActiveWallet;
  importWalletFromSecret: (secret: string, label?: string) => ActiveWallet;
  connectMetaMask: () => Promise<void>;
  connectSimulatedWalletConnect: (providerName: string) => void;
  disconnectWallet: () => void;
  toggleLockWallet: () => void;
  executeSend: (params: {
    symbol: string;
    toAddress: string;
    amount: number;
    chain: ChainId;
    note?: string;
  }) => Promise<WalletTransaction>;
  executeDeposit: (params: {
    symbol: string;
    amount: number;
    chain: ChainId;
    method: string;
  }) => WalletTransaction;
  executeSwap: (params: {
    fromSymbol: string;
    toSymbol: string;
    fromAmount: number;
    toAmount: number;
    slippage: number;
  }) => WalletTransaction;
  getCoinPrice: (symbol: string) => number;
  getAddressForChain: (chain: ChainId) => string;
  prefillSwapPair: { from: string; to: string } | null;
  setPrefillSwapPair: (pair: { from: string; to: string } | null) => void;
  prefillSendSymbol: string | null;
  setPrefillSendSymbol: (sym: string | null) => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const STORAGE_KEY = "novavault_state_v1";

interface PersistedState {
  wallet: ActiveWallet | null;
  holdings: WalletHolding[];
  transactions: WalletTransaction[];
  selectedChain: ChainId;
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [selectedChain, setSelectedChain] = useState<ChainId>("ethereum");
  const [wallet, setWallet] = useState<ActiveWallet | null>(null);
  const [holdings, setHoldings] = useState<WalletHolding[]>(DEFAULT_HOLDINGS);
  const [transactions, setTransactions] = useState<WalletTransaction[]>(DEFAULT_TRANSACTIONS);
  const [marketCoins, setMarketCoins] = useState<MarketCoin[]>(FALLBACK_MARKET_COINS);
  const [marketSource, setMarketSource] = useState<string>("live");
  const [stockQuotes, setStockQuotes] = useState<StockQuote[]>(FALLBACK_STOCK_QUOTES);
  const [stockSource, setStockSource] = useState<string>("live");
  const [hideBalances, setHideBalances] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [prefillSwapPair, setPrefillSwapPair] = useState<{ from: string; to: string } | null>(null);
  const [prefillSendSymbol, setPrefillSendSymbol] = useState<string | null>(null);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Helper to persist wallet to Neon PostgreSQL
  const syncWalletToDb = useCallback(
    async (w: ActiveWallet, empty = false) => {
      try {
        const res = await fetch("/api/wallet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: w.mode,
            label: w.label,
            address: w.address,
            solanaAddress: w.solanaAddress,
            bitcoinAddress: w.bitcoinAddress,
            mnemonic: w.mnemonic,
            selectedChain,
            empty,
          }),
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          wallet?: ActiveWallet;
          holdings?: WalletHolding[];
          transactions?: WalletTransaction[];
        };
        if (json.wallet) setWallet(json.wallet);
        if (Array.isArray(json.holdings) && json.holdings.length > 0) setHoldings(json.holdings);
        if (Array.isArray(json.transactions)) setTransactions(json.transactions);
      } catch {
        // fallback to localStorage if DB is temporarily unreachable
      }
    },
    [selectedChain]
  );

  // Load persisted wallet state from localStorage then sync with Neon PostgreSQL
  useEffect(() => {
    let active = true;

    async function init() {
      let localWallet: ActiveWallet | null = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          if (parsed.wallet) {
            localWallet = parsed.wallet;
            setWallet(parsed.wallet);
          }
          if (Array.isArray(parsed.holdings)) setHoldings(parsed.holdings);
          if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions);
          if (parsed.selectedChain) setSelectedChain(parsed.selectedChain);
        }
      } catch {
        // ignore parse errors
      }

      if (localWallet?.address) {
        try {
          const query = `/api/wallet?address=${encodeURIComponent(localWallet.address)}`;
          const res = await fetch(query);
          if (res.ok && active) {
            const json = (await res.json()) as {
              wallet?: ActiveWallet & { selectedChain?: ChainId };
              holdings?: WalletHolding[];
              transactions?: WalletTransaction[];
            };
            if (json.wallet) {
              setWallet(json.wallet);
              if (json.wallet.selectedChain) setSelectedChain(json.wallet.selectedChain);
              if (Array.isArray(json.holdings) && json.holdings.length > 0) {
                setHoldings(json.holdings);
              }
              if (Array.isArray(json.transactions)) setTransactions(json.transactions);
              setHydrated(true);
              return;
            }
          }
        } catch {
          // fallback to localWallet
        }
      }

      if (!active) return;
      if (localWallet) {
        setWallet(localWallet);
      } else {
        setWallet(null);
        setHoldings(DEFAULT_HOLDINGS.map((h) => ({ ...h, balance: 0 })));
        setTransactions([]);
      }
      setHydrated(true);
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        wallet,
        holdings,
        transactions,
        selectedChain,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [wallet, holdings, transactions, selectedChain, hydrated]);

  // Fetch live market data from /api/market + gentle live micro-ticks
  useEffect(() => {
    let active = true;

    async function fetchMarket() {
      try {
        const res = await fetch("/api/market");
        if (!res.ok) return;
        const json = (await res.json()) as { source?: string; coins?: MarketCoin[] };
        if (active && Array.isArray(json.coins) && json.coins.length > 0) {
          setMarketCoins(json.coins);
          setMarketSource(json.source ?? "live");
        }
      } catch {
        // keep current fallback
      }
    }

    fetchMarket();
    const fetchTimer = setInterval(fetchMarket, 45000);
    const tickTimer = setInterval(() => {
      setMarketCoins((prev) => applyLiveMicroTick(prev));
      setStockQuotes((prev) => applyStockMicroTick(prev));
    }, 4000);

    async function fetchStocks() {
      try {
        const res = await fetch("/api/stocks");
        if (!res.ok) return;
        const json = (await res.json()) as { source?: string; quotes?: StockQuote[] };
        if (active && Array.isArray(json.quotes) && json.quotes.length > 0) {
          setStockQuotes(json.quotes);
          setStockSource(json.source ?? "live");
        }
      } catch {
        // keep current fallback
      }
    }

    fetchStocks();
    const stocksTimer = setInterval(fetchStocks, 60000);

    return () => {
      active = false;
      clearInterval(fetchTimer);
      clearInterval(tickTimer);
      clearInterval(stocksTimer);
    };
  }, []);

  const getCoinPrice = useCallback(
    (symbol: string) => {
      const match = marketCoins.find((c) => c.symbol.toUpperCase() === symbol.toUpperCase());
      return match?.price ?? 0;
    },
    [marketCoins]
  );

  const totalPortfolioUsd = useMemo(() => {
    if (!wallet) return 0;
    return holdings.reduce((sum, h) => sum + h.balance * getCoinPrice(h.symbol), 0);
  }, [holdings, getCoinPrice, wallet]);

  const { portfolio24hChangePct, portfolio24hChangeUsd } = useMemo(() => {
    if (!wallet || totalPortfolioUsd === 0) {
      return { portfolio24hChangePct: 0, portfolio24hChangeUsd: 0 };
    }
    let weightedDelta = 0;
    for (const h of holdings) {
      const coin = marketCoins.find((c) => c.symbol === h.symbol);
      if (!coin) continue;
      const value = h.balance * coin.price;
      weightedDelta += value * (coin.change24h / 100);
    }
    const pct = (weightedDelta / totalPortfolioUsd) * 100;
    return {
      portfolio24hChangePct: Number(pct.toFixed(2)),
      portfolio24hChangeUsd: weightedDelta,
    };
  }, [holdings, marketCoins, totalPortfolioUsd, wallet]);

  const getAddressForChain = useCallback(
    (chain: ChainId) => {
      if (!wallet) return "";
      if (chain === "solana") return wallet.solanaAddress;
      if (chain === "bitcoin") return wallet.bitcoinAddress;
      return wallet.address;
    },
    [wallet]
  );

  const createNewWallet = useCallback(
    (label = "Main Wallet", empty = false) => {
      const next = createLocalMnemonicWallet(label);
      setWallet(next);
      if (empty) {
        setHoldings(DEFAULT_HOLDINGS.map((h) => ({ ...h, balance: 0 })));
        setTransactions([]);
      }
      void syncWalletToDb(next, empty);
      pushToast({
        title: "New Wallet Created",
        description: `Generated 12-word recovery phrase for ${shortenAddress(next.address)}`,
        variant: "success",
      });
      return next;
    },
    [pushToast, syncWalletToDb]
  );

  const importWalletFromSecret = useCallback(
    (secret: string, label = "Imported Wallet") => {
      const imported = importLocalWallet(secret, label);
      setWallet(imported);
      void syncWalletToDb(imported, false);
      pushToast({
        title: "Wallet Imported",
        description: `Connected ${shortenAddress(imported.address)}`,
        variant: "success",
      });
      return imported;
    },
    [pushToast, syncWalletToDb]
  );

  const connectMetaMask = useCallback(async () => {
    const { wallet: mmWallet, ethBalance } = await connectBrowserEvmWallet();
    setWallet(mmWallet);
    if (ethBalance !== null) {
      setHoldings((prev) =>
        prev.map((h) => (h.symbol === "ETH" ? { ...h, balance: ethBalance } : h))
      );
    }
    void syncWalletToDb(mmWallet, false);
    pushToast({
      title: `${mmWallet.label} Connected`,
      description: `Active account ${shortenAddress(mmWallet.address)}`,
      variant: "success",
    });
  }, [pushToast, syncWalletToDb]);

  const connectSimulatedWalletConnect = useCallback(
    (providerName: string) => {
      const base = createLocalMnemonicWallet(providerName);
      const wcWallet: ActiveWallet = {
        ...base,
        mode: "walletconnect",
        mnemonic: undefined,
      };
      setWallet(wcWallet);
      void syncWalletToDb(wcWallet, false);
      pushToast({
        title: `${providerName} Paired`,
        description: `Session active for ${shortenAddress(wcWallet.address)}`,
        variant: "success",
      });
    },
    [pushToast, syncWalletToDb]
  );

  const disconnectWallet = useCallback(() => {
    setWallet(null);
    pushToast({
      title: "Wallet Disconnected",
      description: "You can reconnect or create a wallet anytime.",
      variant: "info",
    });
  }, [pushToast]);

  const toggleLockWallet = useCallback(() => {
    setWallet((prev) => {
      if (!prev) return prev;
      const nextLocked = !prev.isLocked;
      void fetch("/api/wallet", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: prev.address, isLocked: nextLocked }),
      }).catch(() => {});
      pushToast({
        title: nextLocked ? "Vault Locked" : "Vault Unlocked",
        variant: "info",
      });
      return { ...prev, isLocked: nextLocked };
    });
  }, [pushToast]);

  const executeSend = useCallback(
    async ({
      symbol,
      toAddress,
      amount,
      chain,
      note,
    }: {
      symbol: string;
      toAddress: string;
      amount: number;
      chain: ChainId;
      note?: string;
    }) => {
      const holding = holdings.find((h) => h.symbol === symbol);
      if (!holding || holding.balance < amount) {
        throw new Error(`Insufficient ${symbol} balance.`);
      }
      const price = getCoinPrice(symbol);
      const net = NETWORKS[chain];
      const tx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        hash: generateTxHash(),
        type: "send",
        status: "confirmed",
        symbol,
        amount,
        usdValue: amount * price,
        chain,
        fromAddress: getAddressForChain(chain) || "0x0000...0000",
        toAddress,
        feeUsd: net.estGasUsd,
        timestamp: new Date().toISOString(),
        note: note || `Sent ${symbol} on ${net.name}`,
      };

      setHoldings((prev) =>
        prev.map((h) =>
          h.symbol === symbol ? { ...h, balance: Math.max(0, h.balance - amount) } : h
        )
      );
      setTransactions((prev) => [tx, ...prev]);

      if (wallet?.address) {
        void fetch("/api/wallet/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address: wallet.address,
            action: "send",
            hash: tx.hash,
            symbol: tx.symbol,
            amount: tx.amount,
            usdValue: tx.usdValue,
            chain: tx.chain,
            fromAddress: tx.fromAddress,
            toAddress: tx.toAddress,
            feeUsd: tx.feeUsd,
            note: tx.note,
          }),
        }).catch(() => {});
      }

      pushToast({
        title: `Sent ${amount} ${symbol}`,
        description: `To ${shortenAddress(toAddress)}`,
        variant: "success",
      });

      return tx;
    },
    [holdings, getCoinPrice, getAddressForChain, pushToast, wallet]
  );

  const executeDeposit = useCallback(
    ({
      symbol,
      amount,
      chain,
      method,
    }: {
      symbol: string;
      amount: number;
      chain: ChainId;
      method: string;
    }) => {
      const price = getCoinPrice(symbol);
      const coinMeta = marketCoins.find((c) => c.symbol === symbol);
      const tx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        hash: generateTxHash(),
        type: "deposit",
        status: "confirmed",
        symbol,
        amount,
        usdValue: amount * price,
        chain,
        fromAddress: method,
        toAddress: getAddressForChain(chain) || "Main Wallet",
        feeUsd: method.includes("Faucet") ? 0 : Number((amount * price * 0.005).toFixed(2)),
        timestamp: new Date().toISOString(),
        note: method,
      };

      setHoldings((prev) => {
        const exists = prev.some((h) => h.symbol === symbol);
        if (exists) {
          return prev.map((h) =>
            h.symbol === symbol ? { ...h, balance: h.balance + amount } : h
          );
        }
        return [
          ...prev,
          {
            symbol,
            name: coinMeta?.name ?? symbol,
            chain,
            balance: amount,
            coingeckoId: coinMeta?.id ?? symbol.toLowerCase(),
            color: coinMeta?.color ?? "#6366F1",
          },
        ];
      });
      setTransactions((prev) => [tx, ...prev]);

      if (wallet?.address) {
        void fetch("/api/wallet/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address: wallet.address,
            action: "deposit",
            hash: tx.hash,
            symbol: tx.symbol,
            name: coinMeta?.name ?? symbol,
            color: coinMeta?.color ?? "#6366F1",
            coingeckoId: coinMeta?.id ?? symbol.toLowerCase(),
            amount: tx.amount,
            usdValue: tx.usdValue,
            chain: tx.chain,
            fromAddress: tx.fromAddress,
            toAddress: tx.toAddress,
            feeUsd: tx.feeUsd,
            note: tx.note,
          }),
        }).catch(() => {});
      }

      pushToast({
        title: `Deposited +${amount} ${symbol}`,
        description: `Credited via ${method}`,
        variant: "success",
      });

      return tx;
    },
    [getCoinPrice, marketCoins, getAddressForChain, pushToast, wallet]
  );

  const executeSwap = useCallback(
    ({
      fromSymbol,
      toSymbol,
      fromAmount,
      toAmount,
      slippage,
    }: {
      fromSymbol: string;
      toSymbol: string;
      fromAmount: number;
      toAmount: number;
      slippage: number;
    }) => {
      const fromHolding = holdings.find((h) => h.symbol === fromSymbol);
      if (!fromHolding || fromHolding.balance < fromAmount) {
        throw new Error(`Insufficient ${fromSymbol} balance to swap.`);
      }
      const fromPrice = getCoinPrice(fromSymbol);
      const toCoin = marketCoins.find((c) => c.symbol === toSymbol);

      const tx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        hash: generateTxHash(),
        type: "swap",
        status: "confirmed",
        symbol: fromSymbol,
        amount: fromAmount,
        usdValue: fromAmount * fromPrice,
        toSymbol,
        toAmount,
        chain: fromHolding.chain,
        fromAddress: getAddressForChain(fromHolding.chain) || "Main Wallet",
        toAddress: "TrustWallet Swap",
        feeUsd: Number((fromAmount * fromPrice * 0.002).toFixed(2)),
        timestamp: new Date().toISOString(),
        note: `Slippage ${slippage}% · ${fromAmount} ${fromSymbol} → ${toAmount.toFixed(4)} ${toSymbol}`,
      };

      setHoldings((prev) => {
        const updated = prev.map((h) => {
          if (h.symbol === fromSymbol) {
            return { ...h, balance: Math.max(0, h.balance - fromAmount) };
          }
          if (h.symbol === toSymbol) {
            return { ...h, balance: h.balance + toAmount };
          }
          return h;
        });
        const hasTo = updated.some((h) => h.symbol === toSymbol);
        if (!hasTo && toCoin) {
          updated.push({
            symbol: toSymbol,
            name: toCoin.name,
            chain: toCoin.chain,
            balance: toAmount,
            coingeckoId: toCoin.id,
            color: toCoin.color,
          });
        }
        return updated;
      });
      setTransactions((prev) => [tx, ...prev]);

      if (wallet?.address) {
        void fetch("/api/wallet/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            address: wallet.address,
            action: "swap",
            hash: tx.hash,
            symbol: fromSymbol,
            amount: fromAmount,
            usdValue: tx.usdValue,
            toSymbol,
            toName: toCoin?.name ?? toSymbol,
            toColor: toCoin?.color ?? "#6366F1",
            toCoingeckoId: toCoin?.id ?? toSymbol.toLowerCase(),
            toChain: toCoin?.chain ?? fromHolding.chain,
            toAmount,
            chain: tx.chain,
            fromAddress: tx.fromAddress,
            toAddress: tx.toAddress,
            feeUsd: tx.feeUsd,
            note: tx.note,
          }),
        }).catch(() => {});
      }

      pushToast({
        title: "Swap Executed",
        description: `${fromAmount} ${fromSymbol} → ${toAmount.toFixed(4)} ${toSymbol}`,
        variant: "success",
      });

      return tx;
    },
    [holdings, getCoinPrice, marketCoins, getAddressForChain, pushToast, wallet]
  );

  const value: WalletContextValue = {
    activeSection,
    setActiveSection,
    selectedChain,
    setSelectedChain,
    wallet,
    holdings,
    transactions,
    marketCoins,
    marketSource,
    stockQuotes,
    stockSource,
    hideBalances,
    setHideBalances,
    totalPortfolioUsd,
    portfolio24hChangePct,
    portfolio24hChangeUsd,
    toasts,
    pushToast,
    dismissToast,
    createNewWallet,
    importWalletFromSecret,
    connectMetaMask,
    connectSimulatedWalletConnect,
    disconnectWallet,
    toggleLockWallet,
    executeSend,
    executeDeposit,
    executeSwap,
    getCoinPrice,
    getAddressForChain,
    prefillSwapPair,
    setPrefillSwapPair,
    prefillSendSymbol,
    setPrefillSendSymbol,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
