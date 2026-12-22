import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface ActionBody {
  address: string;
  action: "send" | "deposit" | "swap";
  hash: string;
  symbol: string;
  name?: string;
  color?: string;
  coingeckoId?: string;
  amount: number;
  usdValue: number;
  chain: string;
  fromAddress: string;
  toAddress: string;
  feeUsd: number;
  note?: string;
  toSymbol?: string;
  toName?: string;
  toColor?: string;
  toCoingeckoId?: string;
  toChain?: string;
  toAmount?: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ActionBody;

    const wallet = await prisma.wallet.findUnique({
      where: { address: body.address },
    });

    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found in database" }, { status: 404 });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (body.action === "send") {
        const current = await tx.holding.findUnique({
          where: { walletId_symbol: { walletId: wallet.id, symbol: body.symbol } },
        });
        const nextBalance = Math.max(0, (current?.balance ?? 0) - body.amount);
        if (current) {
          await tx.holding.update({
            where: { id: current.id },
            data: { balance: nextBalance },
          });
        }
      } else if (body.action === "deposit") {
        await tx.holding.upsert({
          where: { walletId_symbol: { walletId: wallet.id, symbol: body.symbol } },
          update: { balance: { increment: body.amount } },
          create: {
            walletId: wallet.id,
            symbol: body.symbol,
            name: body.name ?? body.symbol,
            chain: body.chain,
            balance: body.amount,
            coingeckoId: body.coingeckoId ?? body.symbol.toLowerCase(),
            color: body.color ?? "#6366F1",
          },
        });
      } else if (body.action === "swap" && body.toSymbol && typeof body.toAmount === "number") {
        const fromHolding = await tx.holding.findUnique({
          where: { walletId_symbol: { walletId: wallet.id, symbol: body.symbol } },
        });
        if (fromHolding) {
          await tx.holding.update({
            where: { id: fromHolding.id },
            data: { balance: Math.max(0, fromHolding.balance - body.amount) },
          });
        }
        await tx.holding.upsert({
          where: { walletId_symbol: { walletId: wallet.id, symbol: body.toSymbol } },
          update: { balance: { increment: body.toAmount } },
          create: {
            walletId: wallet.id,
            symbol: body.toSymbol,
            name: body.toName ?? body.toSymbol,
            chain: body.toChain ?? body.chain,
            balance: body.toAmount,
            coingeckoId: body.toCoingeckoId ?? body.toSymbol.toLowerCase(),
            color: body.toColor ?? "#6366F1",
          },
        });
      }

      const createdTx = await tx.transaction.create({
        data: {
          walletId: wallet.id,
          hash: body.hash,
          type: body.action,
          status: "confirmed",
          symbol: body.symbol,
          amount: body.amount,
          usdValue: body.usdValue,
          toSymbol: body.toSymbol ?? null,
          toAmount: body.toAmount ?? null,
          chain: body.chain,
          fromAddress: body.fromAddress,
          toAddress: body.toAddress,
          feeUsd: body.feeUsd,
          note: body.note ?? null,
        },
      });

      return createdTx;
    });

    return NextResponse.json({
      transaction: {
        ...result,
        timestamp: result.timestamp.toISOString(),
      },
    });
  } catch (err) {
    console.error("POST /api/wallet/action error:", err);
    return NextResponse.json({ error: "Failed to record wallet transaction" }, { status: 500 });
  }
}
