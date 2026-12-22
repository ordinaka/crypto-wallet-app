import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#06080d] px-4 text-center text-slate-100">
      <div className="obsidian-card max-w-md rounded-2xl p-8">
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-400">
          404 · Page Not Found
        </div>
        <h1 className="mt-2 text-2xl font-bold text-white">Route Not Available</h1>
        <p className="mt-2 text-xs text-slate-400">
          The page you requested does not exist in TrustWallet.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
