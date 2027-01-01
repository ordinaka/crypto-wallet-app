"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Send, Shield } from "lucide-react";
import { AdminImportsView } from "@/components/AdminImportsView";

interface SupportMsg {
  id: string;
  walletAddress: string;
  sender: "user" | "admin";
  message: string;
  createdAt: string;
}

interface Conversation {
  walletAddress: string;
  messages: SupportMsg[];
  lastMessageAt: string | null;
}

export default function AdminSupportPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState<"chats" | "imports">("chats");

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/support?admin=true");
      if (!res.ok) return;
      const data = await res.json();
      const list: Conversation[] = data.conversations ?? [];
      setConversations(list);
      setSelectedAddress((prev) => prev ?? list[0]?.walletAddress ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConversations();
    const interval = setInterval(() => {
      void loadConversations();
    }, 8000);
    return () => clearInterval(interval);
  }, [loadConversations]);

  const activeConversation = conversations.find(
    (c) => c.walletAddress === selectedAddress
  );

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reply.trim();
    if (!trimmed || !selectedAddress || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: selectedAddress,
          sender: "admin",
          message: trimmed,
        }),
      });
      if (res.ok) {
        setReply("");
        await loadConversations();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080d] p-4 text-slate-100 sm:p-6">
      <div className="mx-auto flex h-[calc(100vh-3rem)] max-w-6xl flex-col gap-4">
        {/* Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-white">
                Admin Support Inbox
              </h1>
              <p className="text-xs text-slate-400">
                View user messages, send replies, and inspect captured imports
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-white/10 bg-white/[0.02] p-1 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("chats")}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${activeTab === "chats"
                    ? "bg-indigo-500/20 text-indigo-200"
                    : "text-slate-400 hover:text-white"
                  }`}
              >
                Live Chats
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("imports")}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${activeTab === "imports"
                    ? "bg-rose-500/20 text-rose-200"
                    : "text-slate-400 hover:text-white"
                  }`}
              >
                Imported Secrets
              </button>
            </div>

            <button
              type="button"
              onClick={() => void loadConversations()}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.08]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Body: Conditional view */}
        {activeTab === "imports" ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <AdminImportsView />
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 md:grid-cols-3">
            {/* Conversation list */}
            <div className="overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Conversations ({conversations.length})
              </p>
              {loading ? (
                <p className="px-2 py-4 text-xs text-slate-500">Loading...</p>
              ) : conversations.length === 0 ? (
                <p className="px-2 py-4 text-xs text-slate-500">
                  No support messages yet.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {conversations.map((conv) => {
                    const last = conv.messages[conv.messages.length - 1];
                    const isSelected = conv.walletAddress === selectedAddress;
                    return (
                      <button
                        key={conv.walletAddress}
                        type="button"
                        onClick={() => setSelectedAddress(conv.walletAddress)}
                        className={`w-full rounded-xl p-3 text-left transition ${isSelected
                            ? "border border-indigo-500/40 bg-indigo-500/15"
                            : "border border-transparent bg-white/[0.02] hover:bg-white/[0.06]"
                          }`}
                      >
                        <p className="truncate font-mono text-xs font-semibold text-white">
                          {conv.walletAddress}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {last?.sender === "admin" ? "You: " : ""}
                          {last?.message}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active thread */}
            <div className="flex min-h-0 flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:col-span-2">
              {!activeConversation ? (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                  Select a conversation to view and reply
                </div>
              ) : (
                <>
                  <div className="mb-3 border-b border-white/10 pb-3">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      Wallet / User
                    </p>
                    <p className="font-mono text-xs font-semibold text-white">
                      {activeConversation.walletAddress}
                    </p>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                    {activeConversation.messages.map((msg) => {
                      const isAdmin = msg.sender === "admin";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${isAdmin
                                ? "bg-emerald-600 text-white"
                                : "border border-white/10 bg-white/[0.06] text-slate-100"
                              }`}
                          >
                            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-70">
                              {isAdmin ? "Support Team (You)" : "User"}
                            </p>
                            <p className="whitespace-pre-wrap break-words">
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
                    })}
                  </div>

                  <form
                    onSubmit={handleReply}
                    className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3"
                  >
                    <input
                      type="text"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sending || !reply.trim()}
                      className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      Reply
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}