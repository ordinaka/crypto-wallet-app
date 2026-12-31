"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { APP_BRAND } from "@/lib/constants";

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
}

interface AuthViewProps {
  onSuccess: (user: AuthUser) => void;
}

export function AuthView({ onSuccess }: AuthViewProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "bg-slate-700" };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
    if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
    if (score === 3) return { score: 3, label: "Strong", color: "bg-cyan-400" };
    return { score: 4, label: "Pro", color: "bg-emerald-400" };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(mode === "register" ? { name } : {}),
        }),
      });
      const json = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !json.user) {
        setError(json.error ?? "Authentication failed.");
        return;
      }
      onSuccess(json.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen bg-[#05070c] text-slate-100 overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-blue-600/15 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[120px]" />

      {/* Left Showcase Panel (Desktop) */}
      <div className="relative hidden w-1/2 flex-col justify-between border-r border-white/[0.06] bg-gradient-to-br from-[#090d16] via-[#06080e] to-[#05070c] p-12 lg:flex">
        {/* Subtle Grid Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Top Brand */}
        <div className="relative flex items-center gap-3">
          <img
            src="/trust-shield-logo.svg"
            alt="TrustWallet Logo"
            className="h-10 w-10 object-contain"
          />
          <div>
            <div className="text-base font-bold tracking-[0.2em] text-white">
              {APP_BRAND.name}
            </div>
            <div className="text-[10px] font-medium tracking-[0.22em] text-slate-500">
              {APP_BRAND.tagline}
            </div>
          </div>
        </div>

        {/* Center Hero Copy & Feature Cards */}
        <div className="relative my-auto max-w-lg space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Institutional-Grade Web3 & Market Terminal
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Manage crypto, stocks, and{" "}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              multi-chain assets
            </span>{" "}
            in one place.
          </h2>

          <div className="space-y-3.5">
            <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 backdrop-blur-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/15 text-blue-400">
                <Globe className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-white">Multi-Chain Wallet Hub</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Ethereum, BNB Smart Chain, Polygon, Solana & Bitcoin with MetaMask & QR pairing.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 backdrop-blur-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                <Activity className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-white">Live Crypto & Stock Feeds</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Real-time CoinGecko prices, Dow Jones, S&P 500, and instant token swaps.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 backdrop-blur-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-semibold text-white">Protected Account Sessions</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Salted scrypt password hashing with signed HTTP-only session cookies.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="relative flex items-center gap-8 border-t border-white/[0.06] pt-6 text-xs text-slate-400">
          <div>
            <div className="text-base font-bold text-white">5+ Chains</div>
            <div>EVM · SOL · BTC</div>
          </div>
          <div>
            <div className="text-base font-bold text-white">Live Feeds</div>
            <div>Crypto & Equities</div>
          </div>
          <div>
            <div className="text-base font-bold text-emerald-400">Encrypted</div>
            <div>HTTP-Only Sessions</div>
          </div>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <img
              src="/trust-shield-logo.svg"
              alt="TrustWallet Logo"
              className="mb-3 h-14 w-14 object-contain"
            />
            <h1 className="text-xl font-bold tracking-[0.2em] text-white">
              {APP_BRAND.name}
            </h1>
            <p className="mt-1 text-[11px] tracking-[0.2em] text-slate-500">
              {APP_BRAND.tagline}
            </p>
          </div>

          <div className="obsidian-card relative overflow-hidden rounded-3xl border border-white/[0.08] p-6 shadow-2xl sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {mode === "login"
                  ? "Enter your credentials to unlock your portfolio."
                  : "Set up your account to access TrustWallet."}
              </p>
            </div>

            {/* Segmented Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-black/50 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`rounded-lg py-2.5 transition-all ${
                  mode === "login"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className={`rounded-lg py-2.5 transition-all ${
                  mode === "register"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Full Name <span className="text-slate-600">(Optional)</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full rounded-xl border border-white/[0.08] bg-black/50 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-600 transition focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/[0.08] bg-black/50 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-600 transition focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/15"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Password
                  </label>
                  {mode === "register" && password.length > 0 && (
                    <span className="text-[11px] font-medium text-slate-400">
                      Strength: <strong className="text-white">{passwordStrength.label}</strong>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-white/[0.08] bg-black/50 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-600 transition focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-500/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {mode === "register" && password.length > 0 && (
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className={`h-1 rounded-full transition-colors ${
                          passwordStrength.score >= idx ? passwordStrength.color : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(37,99,235,0.65)] transition hover:opacity-95 disabled:opacity-50"
              >
                <span>
                  {loading
                    ? mode === "login"
                      ? "Signing In..."
                      : "Creating Account..."
                    : mode === "login"
                    ? "Sign In to Dashboard"
                    : "Create Account"}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/[0.06] pt-4 text-[11px] text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>Protected by scrypt hashing & Neon PostgreSQL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
