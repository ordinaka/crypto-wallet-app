"use client";

import React from "react";

interface SparklineProps {
  data: number[];
  positive?: boolean;
  width?: number;
  height?: number;
  showBaseline?: boolean;
  className?: string;
}

export function Sparkline({
  data,
  positive = true,
  width = 56,
  height = 18,
  showBaseline = false,
  className = "",
}: SparklineProps) {
  if (!data || data.length < 2) {
    return <span className={`inline-block ${className}`} style={{ width, height }} />;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 2;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * (width - pad * 2) + pad;
      const y = height - pad - ((val - min) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const baselineY =
    height - pad - ((data[0] - min) / range) * (height - pad * 2);
  const stroke = positive ? "#10b981" : "#f43f5e";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      {showBaseline && (
        <line
          x1={pad}
          y1={baselineY}
          x2={width - pad}
          y2={baselineY}
          stroke={stroke}
          strokeOpacity="0.38"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      )}
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

const COIN_ICON_URLS: Record<string, string> = {
  BTC: "https://assets.coincap.io/assets/icons/btc@2x.png",
  ETH: "https://assets.coincap.io/assets/icons/eth@2x.png",
  USDT: "https://assets.coincap.io/assets/icons/usdt@2x.png",
  USDC: "https://assets.coincap.io/assets/icons/usdc@2x.png",
  BNB: "https://assets.coincap.io/assets/icons/bnb@2x.png",
  XRP: "https://assets.coincap.io/assets/icons/xrp@2x.png",
  SOL: "https://assets.coincap.io/assets/icons/sol@2x.png",
  DOGE: "https://assets.coincap.io/assets/icons/doge@2x.png",
  ADA: "https://assets.coincap.io/assets/icons/ada@2x.png",
  LTC: "https://assets.coincap.io/assets/icons/ltc@2x.png",
};

interface CoinBadgeProps {
  symbol: string;
  color: string;
  size?: "xs" | "sm" | "md" | "lg";
}

export function CoinBadge({ symbol, color, size = "md" }: CoinBadgeProps) {
  const [imgError, setImgError] = React.useState(false);

  const sizeClass =
    size === "xs"
      ? "h-4 w-4 text-[8px]"
      : size === "sm"
      ? "h-6 w-6 text-[10px]"
      : size === "lg"
      ? "h-10 w-10 text-xs"
      : "h-8 w-8 text-[11px]";

  const iconUrl = COIN_ICON_URLS[symbol.toUpperCase()];

  if (iconUrl && !imgError) {
    return (
      <img
        src={iconUrl}
        alt={symbol}
        onError={() => setImgError(true)}
        className={`shrink-0 rounded-full object-cover ring-1 ring-white/15 ${sizeClass}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold tracking-tight text-white shadow-sm ring-1 ring-white/15 ${sizeClass}`}
      style={{
        background: `radial-gradient(circle at 30% 30%, ${color}dd, ${color}55)`,
      }}
    >
      {symbol.slice(0, 3)}
    </span>
  );
}
