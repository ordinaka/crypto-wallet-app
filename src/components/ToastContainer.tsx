"use client";

import React from "react";
import { CheckCircle2, Info, ShieldAlert, X } from "lucide-react";
import { useWallet } from "@/context/WalletContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useWallet();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-xs flex-col gap-2 px-4 sm:px-0">
      {toasts.map((t) => {
        const icon =
          t.variant === "error" ? (
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          ) : t.variant === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <Info className="h-4 w-4 text-indigo-400" />
          );

        return (
          <div
            key={t.id}
            className="obsidian-card flex items-start justify-between gap-3 rounded-xl border-white/10 p-3.5 shadow-2xl"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0">{icon}</span>
              <div>
                <div className="text-xs font-semibold text-white">{t.title}</div>
                {t.description && (
                  <div className="mt-0.5 text-[11px] text-slate-400">{t.description}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-slate-500 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
