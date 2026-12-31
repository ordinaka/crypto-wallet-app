"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Delete, Lock, ShieldAlert } from "lucide-react";
import { APP_BRAND } from "@/lib/constants";

const PIN_STORAGE_KEY = "trustwallet_pin_v1";

interface PinLockScreenProps {
  onUnlock: () => void;
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [savedPin, setSavedPin] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [step, setStep] = useState<"create" | "confirm" | "unlock">("unlock");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(PIN_STORAGE_KEY);
      if (existing && /^\d{6}$/.test(existing)) {
        setSavedPin(existing);
        setStep("unlock");
      } else {
        setStep("create");
      }
    } catch {
      setStep("create");
    }
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      setError(null);
      if (step === "confirm") {
        if (confirmPin.length >= 6) return;
        const next = confirmPin + digit;
        setConfirmPin(next);
        if (next.length === 6) {
          if (next === pin) {
            try {
              localStorage.setItem(PIN_STORAGE_KEY, next);
            } catch {
              // ignore storage errors
            }
            onUnlock();
          } else {
            setError("PINs do not match. Please try again.");
            setConfirmPin("");
          }
        }
        return;
      }

      if (pin.length >= 6) return;
      const next = pin + digit;
      setPin(next);

      if (next.length === 6) {
        if (step === "create") {
          setStep("confirm");
        } else if (step === "unlock") {
          if (next === savedPin) {
            onUnlock();
          } else {
            setError("Incorrect 6-digit PIN.");
            setPin("");
          }
        }
      }
    },
    [step, pin, confirmPin, savedPin, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    setError(null);
    if (step === "confirm") {
      setConfirmPin((p) => p.slice(0, -1));
    } else {
      setPin((p) => p.slice(0, -1));
    }
  }, [step]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDigit, handleBackspace]);

  const activeValue = step === "confirm" ? confirmPin : pin;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#06080d] px-4 py-8 text-slate-100">
      <img
        src="/slides/slide-4.jpg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/80" />

      <div className="relative z-10 w-full max-w-sm bg-transparent p-6 text-center sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center">
          <img
            src="/trust-shield-logo.svg"
            alt="TrustWallet Logo"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400">
          {APP_BRAND.name}
        </div>
        <h1 className="mt-1.5 text-xl font-bold text-white">
          {step === "create"
            ? "Create 6-Digit PIN"
            : step === "confirm"
            ? "Confirm Your PIN"
            : "Enter 6-Digit PIN"}
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          {step === "create"
            ? "Set a 6-digit PIN to protect your wallet."
            : step === "confirm"
            ? "Re-enter your 6-digit PIN to confirm."
            : "Unlock your TrustWallet dashboard."}
        </p>

        {/* 6-Dot Indicator */}
        <div className="my-6 flex items-center justify-center gap-3">
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < activeValue.length;
            return (
              <span
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border transition-all ${
                  filled
                    ? "scale-110 border-cyan-400 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                    : "border-white/20 bg-white/[0.04]"
                }`}
              />
            );
          })}
        </div>

        {error && (
          <div className="mb-4 flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="flex h-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-lg font-semibold text-white transition hover:bg-white/[0.08] active:scale-95"
            >
              {d}
            </button>
          ))}

          <div className="flex h-14 items-center justify-center text-slate-600">
            <Lock className="h-4 w-4" />
          </div>

          <button
            type="button"
            onClick={() => handleDigit("0")}
            className="flex h-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-lg font-semibold text-white transition hover:bg-white/[0.08] active:scale-95"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            className="flex h-14 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-300 transition hover:bg-white/[0.08] active:scale-95"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        {step === "confirm" && (
          <button
            type="button"
            onClick={() => {
              setStep("create");
              setPin("");
              setConfirmPin("");
              setError(null);
            }}
            className="mt-4 text-xs text-slate-400 hover:text-white"
          >
            Start over
          </button>
        )}
      </div>
    </div>
  );
}
