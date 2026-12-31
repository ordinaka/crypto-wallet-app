"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface OnboardingSliderProps {
  onComplete: () => void;
}

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  bgGradient: string;
  bgImage?: string;
  accent1: string;
  accent2: string;
  illustration: React.ReactNode;
}

const SLIDES: Slide[] = [
  {
    id: 0,
    title: "Layers of Possibilities.\nOne Wallet.",
    subtitle: "Store, send, and manage your multi-chain crypto assets effortlessly.",
    bgGradient: "from-[#04141a] via-[#072630] to-[#05070c]",
    bgImage: "/slides/slide-1.jpg",
    accent1: "bg-cyan-400/10",
    accent2: "bg-teal-400/10",
    illustration: (
      <svg viewBox="0 0 220 220" className="h-44 w-44 drop-shadow-2xl" fill="none">
        <rect x="28" y="42" width="144" height="100" rx="22" fill="#0b0f19" fillOpacity="0.88" />
        <rect
          x="48"
          y="64"
          width="144"
          height="100"
          rx="22"
          fill="url(#z1)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="2"
        />
        <circle cx="92" cy="114" r="18" fill="#ffffff" fillOpacity="0.9" />
        <path
          d="M124 106h42M124 122h28"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="z1" x1="48" y1="64" x2="192" y2="164" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4f46e5" />
            <stop offset="1" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 1,
    title: "Live Crypto &\nStock Markets.",
    subtitle: "Track Bitcoin, Ethereum, Dow Jones, S&P 500, and top equities in real time.",
    bgGradient: "from-[#064e3b] via-[#0f766e] to-[#0b1120]",
    bgImage: "/slides/slide-2.jpg",
    accent1: "bg-emerald-400/20",
    accent2: "bg-cyan-400/20",
    illustration: (
      <svg viewBox="0 0 220 220" className="h-44 w-44 drop-shadow-2xl" fill="none">
        <rect x="26" y="34" width="168" height="152" rx="26" fill="#071318" fillOpacity="0.85" />
        <path
          d="M46 144 L78 112 L106 126 L142 78 L174 92"
          stroke="#34d399"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="142" cy="78" r="10" fill="#34d399" />
        <circle cx="174" cy="92" r="8" fill="#22d3ee" />
      </svg>
    ),
  },
  {
    id: 2,
    title: "Instant Swaps.\nZero Friction.",
    subtitle: "Convert tokens across Ethereum, BSC, Polygon, and Solana in seconds.",
    bgGradient: "from-[#312e81] via-[#6d28d9] to-[#0f172a]",
    bgImage: "/slides/slide-3.png",
    accent1: "bg-amber-400/20",
    accent2: "bg-fuchsia-400/20",
    illustration: (
      <svg viewBox="0 0 220 220" className="h-44 w-44 drop-shadow-2xl" fill="none">
        <circle cx="88" cy="108" r="46" fill="#f59e0b" fillOpacity="0.9" />
        <circle cx="136" cy="108" r="46" fill="#38bdf8" fillOpacity="0.85" />
        <path
          d="M92 94h38m0 0l-10-10m10 10l-10 10M128 122H90m0 0l10-10m-10 10l10 10"
          stroke="#090d16"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Protected by\n6-Digit PIN.",
    subtitle: "Lock your TrustWallet vault with a personal 6-digit security PIN.",
    bgGradient: "from-[#0f172a] via-[#1d4ed8] to-[#059669]",
    bgImage: "/slides/slide-4.jpg",
    accent1: "bg-blue-400/20",
    accent2: "bg-emerald-400/25",
    illustration: (
      <svg viewBox="0 0 220 220" className="h-44 w-44 drop-shadow-2xl" fill="none">
        <path
          d="M110 30 L48 56 V104 C48 148 76 180 110 194 C144 180 172 148 172 104 V56 L110 30Z"
          fill="#0b1120"
          stroke="#38bdf8"
          strokeWidth="5"
        />
        <rect x="86" y="96" width="48" height="40" rx="10" fill="#10b981" />
        <path
          d="M96 96 V84 C96 76 102 70 110 70 C118 70 124 76 124 84 V96"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function OnboardingSlider({ onComplete }: OnboardingSliderProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev < SLIDES.length - 1 ? prev + 1 : prev));
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <div
      className={`relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br ${current.bgGradient} px-5 py-6 text-white transition-all duration-500 sm:px-10 sm:py-8`}
    >
      {/* Smooth High-Res Gradient Canvas (never pixelates) */}
      <div
        className={`pointer-events-none absolute -left-24 top-16 h-[520px] w-[360px] -rotate-12 rounded-[64px] ${current.accent1} transition-all duration-500`}
      />
      <div
        className={`pointer-events-none absolute -right-24 bottom-12 h-[480px] w-[340px] rotate-12 rounded-[64px] ${current.accent2} transition-all duration-500`}
      />

      {/* Top Story Progress Bars + Skip */}
      <div className="relative z-10 mx-auto w-full max-w-md space-y-4">
        <div className="grid grid-cols-4 gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className="h-1.5 overflow-hidden rounded-full bg-white/30"
            >
              <div
                className={`h-full rounded-full bg-white transition-all duration-300 ${
                  i <= index ? "w-full" : "w-0"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">
            TrustWallet
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="rounded-full bg-black/25 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/40"
          >
            Skip
          </button>
        </div>
      </div>

      {/* Center Headline & Illustration */}
      <div className="relative z-10 mx-auto my-auto flex max-w-md flex-col items-center text-center">
        <h1 className="whitespace-pre-line text-3xl font-extrabold leading-tight tracking-tight text-white drop-shadow-sm sm:text-4xl">
          {current.title}
        </h1>
        <p className="mt-3 max-w-xs text-sm font-medium text-white/85">{current.subtitle}</p>

        <div className="my-8 flex w-full items-center justify-center">
          {current.bgImage ? (
            <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border border-white/15 bg-black/30 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)]">
              <img
                src={current.bgImage}
                alt={current.title}
                className="h-52 w-full object-cover object-center"
              />
            </div>
          ) : (
            current.illustration
          )}
        </div>
      </div>

      {/* Bottom Controls (No Create/Import Wallet buttons) */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-3 pb-2">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40 disabled:opacity-30"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={onComplete}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#090d16] px-6 text-sm font-bold text-white shadow-xl transition hover:bg-black"
          >
            <span>Continue to PIN</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(SLIDES.length - 1, i + 1))}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-bold text-slate-950 shadow-xl transition hover:bg-white/90"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
