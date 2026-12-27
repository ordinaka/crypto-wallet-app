"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  HelpCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";

interface SupportMsg {
  id: string;
  walletAddress: string;
  sender: "user" | "admin";
  message: string;
  createdAt: string;
}

const QUICK_TOPICS = [
  "I need help importing my wallet",
  "Question about my grant application",
  "My transaction is pending",
  "Security & account question",
];

const FAQS = [
  {
    q: "How do I import my decentralized wallet?",
    a: "Go to Connect Wallet in the sidebar, enter your 12- or 24-word recovery phrase (or private key), and click Import & Activate Wallet.",
  },
  {
    q: "How long does grant approval take?",
    a: "Once you submit your grant application, status updates are shown immediately. Connect your eligible wallet to proceed.",
  },
  {
    q: "Why is my transfer pending?",
    a: "Network congestion or low gas fees can delay confirmation. Check your Transactions tab for live status.",
  },
  {
    q: "Is my account protected?",
    a: "Yes. You can lock your wallet anytime from the sidebar or Security & Keys page.",
  },
];

export function SupportView() {
  const { wallet } = useWallet();
  const walletAddress = wallet?.address || "guest";

  const [messages, setMessages] = useState<SupportMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(
        `/api/support?walletAddress=${encodeURIComponent(walletAddress)}`
      );
      if (!res.ok) throw new Error("Failed to load messages");
      const data = await res.json();
      setMessages(data.messages ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load chat.");
    } finally {
      setLoading(false);
    }
  }, [walletAddress]);

  useEffect(() => {
    void fetchMessages();
    const interval = setInterval(() => {
      void fetchMessages();
    }, 8000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          sender: "user",
          message: trimmed,
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
      }
      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send.");
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      {/* Top Banner */}
      <div className="obsidian-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
            <Headphones className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold text-white">
                Customer Care Center
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              24/7 dedicated support • Typical response time under 2 minutes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Encrypted Support</span>
          </div>
          <button
            type="button"
            onClick={() => void fetchMessages()}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left: Help Center / FAQs */}
        <div className="space-y-4 lg:col-span-1">
          <div className="obsidian-card rounded-2xl p-5">
            <div className="mb-3 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-white">
                Quick Help & FAQs
              </h2>
            </div>
            <div className="space-y-2">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-2 p-3 text-left text-xs font-medium text-slate-200 hover:text-white"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="border-t border-white/[0.05] px-3 py-2.5 text-xs leading-relaxed text-slate-400">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="obsidian-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Clock className="h-4 w-4 text-emerald-400" />
              <span>Support Hours</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Our specialists are available 24/7 for wallet recovery, grant
              verification, and transaction assistance.
            </p>
          </div>
        </div>

        {/* Right: Live Chat Window */}
        <div className="obsidian-card flex h-[560px] flex-col rounded-2xl lg:col-span-2">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                SC
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#0b0f19] bg-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Live Support Desk
                </p>
                <p className="text-[11px] text-slate-400">
                  Connected as{" "}
                  <span className="font-mono text-slate-300">
                    {walletAddress === "guest"
                      ? "Guest"
                      : `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`}
                  </span>
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Verified Channel
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
            {/* Automated Welcome */}
            <div className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-[10px] font-bold text-indigo-300">
                SC
              </div>
              <div className="max-w-[80%] rounded-2xl rounded-tl-sm border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs leading-relaxed text-slate-200">
                <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                  <Sparkles className="h-3 w-3" /> Support Team
                </p>
                Welcome to Customer Care! How can we help you today? You can
                choose a topic below or type your question.
              </div>
            </div>

            {loading ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Loading conversation...
              </p>
            ) : messages.length === 0 ? (
              <div className="pt-2">
                <p className="mb-2 text-[11px] font-medium text-slate-400">
                  Suggested topics:
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => void sendMessage(topic)}
                      className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!isUser && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-[10px] font-bold text-indigo-300">
                        SC
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                        isUser
                          ? "rounded-br-sm bg-indigo-600 text-white"
                          : "rounded-bl-sm border border-white/10 bg-white/[0.06] text-slate-100"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-xs leading-relaxed sm:text-sm">
                        {msg.message}
                      </p>
                      <p className="mt-1 text-right text-[10px] opacity-60">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {error && (
            <p className="px-5 pb-1 text-xs text-rose-400">{error}</p>
          )}

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/[0.06] p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a message to Customer Care..."
              className="flex-1 rounded-xl border border-white/[0.08] bg-black/40 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
