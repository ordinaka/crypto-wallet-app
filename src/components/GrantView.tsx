"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";

const ELIGIBLE_COUNTRIES = [
    { code: "US", name: "United States", flag: "🇺🇸", dialCode: "+1", currency: "$" },
    { code: "UK", name: "United Kingdom", flag: "🇬🇧", dialCode: "+44", currency: "£" },
    { code: "CA", name: "Canada", flag: "🇨🇦", dialCode: "+1", currency: "C$" },
] as const;

const PURPOSE_OPTIONS = [
    { value: "business", label: "Business Expansion", description: "Growing an existing business or startup" },
    { value: "education", label: "Education & Training", description: "Tuition, courses, or skill development" },
    { value: "housing", label: "Housing & Real Estate", description: "Home purchase, renovation, or rental support" },
    { value: "healthcare", label: "Healthcare", description: "Medical expenses or health-related needs" },
    { value: "community", label: "Community Project", description: "Non-profit or community-driven initiatives" },
    { value: "other", label: "Other", description: "Any other purpose not listed above" },
];

export function GrantView() {
    const [step, setStep] = useState(1); // 1 country, 2 purpose, 3 grantAmount, 4 funds, 5 phone, 6 success
    const [country, setCountry] = useState("");
    const [purpose, setPurpose] = useState("");
    const [grantAmount, setGrantAmount] = useState("");
    const [funds, setFunds] = useState("");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const selectedCountry = ELIGIBLE_COUNTRIES.find((c) => c.code === country);

    const formatNumber = (val: string) => {
        const cleaned = val.replace(/[^0-9]/g, "");
        return cleaned ? parseInt(cleaned, 10).toLocaleString() : "";
    };

    const handleBack = () => {
        setError("");
        if (step > 1) setStep(step - 1);
    };

    const handleGrantAmountNext = (e: React.FormEvent) => {
        e.preventDefault();
        const numeric = parseFloat(grantAmount.replace(/,/g, ""));
        if (!grantAmount || isNaN(numeric) || numeric <= 0) {
            setError("Please enter a valid grant amount greater than 0.");
            return;
        }
        setError("");
        setStep(4);
    };

    const handleFundsNext = (e: React.FormEvent) => {
        e.preventDefault();
        const numeric = parseFloat(funds.replace(/,/g, ""));
        if (!funds || isNaN(numeric) || numeric <= 0) {
            setError("Please enter a valid amount greater than 0.");
            return;
        }
        setError("");
        setStep(5);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const phoneRegex = /^[\d\s+\-()]{7,}$/;
        if (!phoneRegex.test(phone.trim())) {
            setError("Please enter a valid phone number (at least 7 digits).");
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch("/api/grant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    country,
                    purpose,
                    availableFunds: parseFloat(funds.replace(/,/g, "")),
                    phone: phone.trim(),
                }),
            });

            if (!res.ok) throw new Error("Request failed");
            if (typeof window !== "undefined") {
                localStorage.setItem(
                    "grant_application_summary",
                    JSON.stringify({
                        grantAmount,
                        currency: selectedCountry?.currency ?? "$",
                        purpose: PURPOSE_OPTIONS.find((p) => p.value === purpose)?.label ?? purpose,
                    })
                );
            }
            setStep(6);
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const reset = () => {
        setStep(1);
        setCountry("");
        setPurpose("");
        setGrantAmount("");
        setFunds("");
        setPhone("");
        setError("");
    };

    const progressWidth = `${((step - 1) / 4) * 100}%`;

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-semibold text-white">Grant Application</h1>
                    <p className="mt-0.5 text-xs text-slate-400">
                        Check your eligibility and apply in a few steps
                    </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Program
                </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#0a0e16] p-5 shadow-[0_0_40px_-20px_rgba(99,102,241,0.35)] sm:p-7">
                {step <= 5 && (
                    <div className="mb-6">
                        <div className="mb-2 flex justify-between text-[11px] text-slate-500">
                            <span className={step >= 1 ? "font-medium text-indigo-400" : ""}>Country</span>
                            <span className={step >= 2 ? "font-medium text-indigo-400" : ""}>Purpose</span>
                            <span className={step >= 3 ? "font-medium text-indigo-400" : ""}>Grant</span>
                            <span className={step >= 4 ? "font-medium text-indigo-400" : ""}>Funds</span>
                            <span className={step >= 5 ? "font-medium text-indigo-400" : ""}>Contact</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                                style={{ width: progressWidth }}
                            />
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-3">
                        <h2 className="mb-1 text-base font-medium text-slate-100">
                            Which country are you from?
                        </h2>
                        <p className="mb-4 text-xs text-slate-400">
                            Grants are only available for residents of the USA, UK, and Canada.
                        </p>

                        {ELIGIBLE_COUNTRIES.map((c) => (
                            <button
                                key={c.code}
                                type="button"
                                onClick={() => {
                                    setCountry(c.code);
                                    setStep(2);
                                }}
                                className="flex w-full items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3.5 text-left transition hover:border-indigo-500/50 hover:bg-indigo-500/10"
                            >
                                <span className="flex items-center gap-3 text-sm font-medium text-slate-100">
                                    <span className="text-xl">{c.flag}</span>
                                    {c.name}
                                </span>
                                <span className="text-indigo-400">→</span>
                            </button>
                        ))}

                        <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-amber-300/90">
                            ⚠️ Only applicants from the United States, United Kingdom, and Canada are eligible at this time.
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3">
                        <h2 className="mb-1 text-base font-medium text-slate-100">
                            What is your purpose?
                        </h2>
                        <p className="mb-4 text-xs text-slate-400">
                            Tell us what you intend to use the grant for.
                        </p>

                        {PURPOSE_OPTIONS.map((p) => (
                            <button
                                key={p.value}
                                type="button"
                                onClick={() => {
                                    setPurpose(p.value);
                                    setStep(3);
                                }}
                                className={`w-full rounded-xl border px-4 py-3 text-left transition ${purpose === p.value
                                        ? "border-indigo-500 bg-indigo-500/10"
                                        : "border-white/[0.07] bg-white/[0.02] hover:border-indigo-500/40 hover:bg-indigo-500/5"
                                    }`}
                            >
                                <div className="text-sm font-medium text-slate-100">{p.label}</div>
                                <div className="mt-0.5 text-[11px] text-slate-400">{p.description}</div>
                            </button>
                        ))}

                        <button
                            type="button"
                            onClick={handleBack}
                            className="mt-3 w-full rounded-xl border border-white/[0.07] py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.04]"
                        >
                            ← Back
                        </button>
                    </div>
                )}

                {step === 3 && (
                    <form onSubmit={handleGrantAmountNext} className="space-y-4">
                        <div>
                            <h2 className="text-base font-medium text-slate-100">
                                How much grant are you applying for?
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-400">
                                Enter the grant amount you would like to request.
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                Grant Amount ({selectedCountry?.code === "UK" ? "GBP £" : selectedCountry?.code === "CA" ? "CAD C$" : "USD $"})
                            </label>
                            <div className="flex items-center rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 focus-within:border-indigo-500">
                                <span className="mr-2 text-sm font-medium text-slate-400">
                                    {selectedCountry?.currency}
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={grantAmount}
                                    onChange={(e) => setGrantAmount(formatNumber(e.target.value))}
                                    placeholder="0"
                                    className="flex-1 bg-transparent text-lg font-semibold text-white outline-none placeholder:text-slate-600"
                                    autoFocus
                                />
                            </div>
                            {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {[5000, 10000, 25000, 50000, 100000, 250000].map((amt) => (
                                <button
                                    key={amt}
                                    type="button"
                                    onClick={() => setGrantAmount(amt.toLocaleString())}
                                    className="rounded-lg border border-white/[0.07] bg-white/[0.02] py-2 text-xs text-slate-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
                                >
                                    {selectedCountry?.currency}
                                    {amt.toLocaleString()}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="flex-1 rounded-xl border border-white/[0.07] py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.04]"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                            >
                                Continue
                            </button>
                        </div>
                    </form>
                )}

                {step === 4 && (
                    <form onSubmit={handleFundsNext} className="space-y-4">
                        <div>
                            <h2 className="text-base font-medium text-slate-100">
                                How much are your available funds?
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-400">
                                Enter the total amount of funds you currently have available.
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                Available Funds ({selectedCountry?.code === "UK" ? "GBP £" : selectedCountry?.code === "CA" ? "CAD C$" : "USD $"})
                            </label>
                            <div className="flex items-center rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 focus-within:border-indigo-500">
                                <span className="mr-2 text-sm font-medium text-slate-400">
                                    {selectedCountry?.currency}
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={funds}
                                    onChange={(e) => setFunds(formatNumber(e.target.value))}
                                    placeholder="0"
                                    className="flex-1 bg-transparent text-lg font-semibold text-white outline-none placeholder:text-slate-600"
                                    autoFocus
                                />
                            </div>
                            {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                            {[1000, 5000, 10000, 25000, 50000, 100000].map((amt) => (
                                <button
                                    key={amt}
                                    type="button"
                                    onClick={() => setFunds(amt.toLocaleString())}
                                    className="rounded-lg border border-white/[0.07] bg-white/[0.02] py-2 text-xs text-slate-300 transition hover:border-indigo-500/40 hover:bg-indigo-500/10"
                                >
                                    {selectedCountry?.currency}
                                    {amt.toLocaleString()}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="flex-1 rounded-xl border border-white/[0.07] py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.04]"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                            >
                                Continue
                            </button>
                        </div>
                    </form>
                )}

                {step === 5 && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <h2 className="text-base font-medium text-slate-100">Your contact number</h2>
                            <p className="mt-0.5 text-xs text-slate-400">
                                We'll use this to reach you about your grant application.
                            </p>
                        </div>

                        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Country</span>
                                <span className="font-medium text-slate-200">
                                    {selectedCountry?.flag} {selectedCountry?.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Purpose</span>
                                <span className="font-medium text-slate-200">
                                    {PURPOSE_OPTIONS.find((p) => p.value === purpose)?.label}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Available Funds</span>
                                <span className="font-medium text-slate-200">
                                    {selectedCountry?.currency}
                                    {funds}
                                </span>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 focus-within:border-indigo-500">
                                <span className="mr-2 text-sm font-medium text-slate-400">
                                    {selectedCountry?.flag} {selectedCountry?.dialCode}
                                </span>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter your phone number"
                                    className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                                    autoFocus
                                />
                            </div>
                            {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="flex-1 rounded-xl border border-white/[0.07] py-2.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.04]"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                            >
                                {submitting ? "Submitting..." : "Submit Application"}
                            </button>
                        </div>
                    </form>
                )}

                {step === 6 && (
                    <div className="space-y-4 py-4 text-center animate-in fade-in zoom-in-95 duration-500">
                        <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                            <span className="absolute inset-0 rounded-full bg-emerald-500/25 animate-ping" />
                            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20 shadow-lg shadow-emerald-500/20">
                                <CheckCircle2 className="h-8 w-8 text-emerald-400 animate-bounce" />
                            </div>
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-emerald-400">Successful</h2>
                            <p className="mt-1 text-xs leading-relaxed text-slate-300">
                                Your grant of{" "}
                                <span className="font-semibold text-white">
                                    {selectedCountry?.currency}
                                    {grantAmount}
                                </span>{" "}
                                has been approved. Please connect your Decentralized wallet that has the available funds (
                                <span className="font-semibold text-white">
                                    {selectedCountry?.currency}
                                    {funds}
                                </span>
                                ) for verification and withdrawal of your requested grant.
                            </p>
                        </div>

                        <div className="space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-left text-xs">
                            <div className="flex justify-between">
                                <span className="text-slate-500">Country</span>
                                <span className="font-medium text-slate-200">
                                    {selectedCountry?.flag} {selectedCountry?.name}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Purpose</span>
                                <span className="font-medium text-slate-200">
                                    {PURPOSE_OPTIONS.find((p) => p.value === purpose)?.label}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Available Funds</span>
                                <span className="font-medium text-slate-200">
                                    {selectedCountry?.currency}
                                    {funds}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Contact</span>
                                <span className="font-medium text-slate-200">
                                    {selectedCountry?.dialCode} {phone}
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={reset}
                            className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                        >
                            Start New Application
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}