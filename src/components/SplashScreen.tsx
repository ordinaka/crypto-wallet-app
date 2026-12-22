"use client";

import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  durationMs?: number;
  onComplete: () => void;
}

export function SplashScreen({ durationMs = 4000, onComplete }: SplashScreenProps) {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, Math.max(0, durationMs - 380));

    const doneTimer = setTimeout(() => {
      onComplete();
    }, durationMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#06080d] transition-opacity duration-400 ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-label="Loading TrustWallet"
    >
      <img
        src="/trust-shield-logo.svg"
        alt="TrustWallet Logo"
        className="h-24 w-24 object-contain drop-shadow-[0_0_28px_rgba(0,149,255,0.45)]"
      />
    </div>
  );
}
