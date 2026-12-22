import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_HOLDINGS, DEFAULT_TRANSACTIONS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const address = req.nextUrl.searchParams.get("address");

    const wallet = address
      ? await prisma.wallet.findUnique({
          where: { address },
          include: {
            holdings: true,
            transactions: { orderBy: { timestamp: "desc" }, take: 50 },
          },
        })
      : await prisma.wallet.findFirst({
          orderBy: { updatedAt: "desc" },
          include: {
            holdings: true,
            transactions: { orderBy: { timestamp: "desc" }, take: 50 },
          },
        });

    if (!wallet) {
      return NextResponse.json({ wallet: null, holdings: [], transactions: [] });
    }

    return NextResponse.json({
      wallet: {
        id: wallet.id,
        mode: wallet.mode,
        label: wallet.label,
        address: wallet.address,
        solanaAddress: wallet.solanaAddress,
        bitcoinAddress: wallet.bitcoinAddress,
        mnemonic: wallet.mnemonic ?? undefined,
        createdAt: wallet.createdAt.toISOString(),
        isLocked: wallet.isLocked,
        selectedChain: wallet.selectedChain,
      },
      holdings: wallet.holdings,
      transactions: wallet.transactions.map((tx) => ({
        ...tx,
        timestamp: tx.timestamp.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/wallet error:", err);
    return NextResponse.json({ error: "Failed to load wallet from database" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode: string;
      label: string;
      address: string;
      solanaAddress: string;
      bitcoinAddress: string;
      mnemonic?: string;
      selectedChain?: string;
      empty?: boolean;
    };

    const existing = await prisma.wallet.findUnique({
      where: { address: body.address },
      include: {
        holdings: true,
        transactions: { orderBy: { timestamp: "desc" }, take: 50 },
      },
    });

    if (existing) {
      const updated = await prisma.wallet.update({
        where: { id: existing.id },
        data: {
          mode: body.mode,
          label: body.label,
          mnemonic: body.mnemonic ?? existing.mnemonic,
          isLocked: false,
        },
        include: {
          holdings: true,
          transactions: { orderBy: { timestamp: "desc" }, take: 50 },
        },
      });
      return NextResponse.json({
        wallet: {
          ...updated,
          mnemonic: updated.mnemonic ?? undefined,
          createdAt: updated.createdAt.toISOString(),
        },
        holdings: updated.holdings,
        transactions: updated.transactions.map((tx) => ({
          ...tx,
          timestamp: tx.timestamp.toISOString(),
        })),
      });
    }

    const seedHoldings = DEFAULT_HOLDINGS.map((h) => ({
      symbol: h.symbol,
      name: h.name,
      chain: h.chain,
      balance: body.empty ? 0 : h.balance,
      coingeckoId: h.coingeckoId,
      color: h.color,
    }));

    const seedTransactions = body.empty
      ? []
      : DEFAULT_TRANSACTIONS.map((tx) => ({
          hash: tx.hash,
          type: tx.type,
          status: tx.status,
          symbol: tx.symbol,
          amount: tx.amount,
          usdValue: tx.usdValue,
          toSymbol: tx.toSymbol ?? null,
          toAmount: tx.toAmount ?? null,
          chain: tx.chain,
          fromAddress: tx.fromAddress,
          toAddress: tx.toAddress,
          feeUsd: tx.feeUsd,
          note: tx.note ?? null,
          timestamp: new Date(tx.timestamp),
        }));

    const created = await prisma.wallet.create({
      data: {
        mode: body.mode,
        label: body.label,
        address: body.address,
        solanaAddress: body.solanaAddress,
        bitcoinAddress: body.bitcoinAddress,
        mnemonic: body.mnemonic ?? null,
        selectedChain: body.selectedChain ?? "ethereum",
        holdings: { create: seedHoldings },
        transactions: { create: seedTransactions },
      },
      include: {
        holdings: true,
        transactions: { orderBy: { timestamp: "desc" }, take: 50 },
      },
    });

    return NextResponse.json({
      wallet: {
        ...created,
        mnemonic: created.mnemonic ?? undefined,
        createdAt: created.createdAt.toISOString(),
      },
      holdings: created.holdings,
      transactions: created.transactions.map((tx) => ({
        ...tx,
        timestamp: tx.timestamp.toISOString(),
      })),
    });
  } catch (err) {
    console.error("POST /api/wallet error:", err);
    return NextResponse.json({ error: "Failed to save wallet to database" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      address: string;
      isLocked?: boolean;
      selectedChain?: string;
      label?: string;
    };

    if (!body.address) {
      return NextResponse.json({ error: "address is required" }, { status: 400 });
    }

    const updated = await prisma.wallet.update({
      where: { address: body.address },
      data: {
        ...(typeof body.isLocked === "boolean" ? { isLocked: body.isLocked } : {}),
        ...(body.selectedChain ? { selectedChain: body.selectedChain } : {}),
        ...(body.label ? { label: body.label } : {}),
      },
    });

    return NextResponse.json({
      wallet: {
        ...updated,
        mnemonic: updated.mnemonic ?? undefined,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("PATCH /api/wallet error:", err);
    return NextResponse.json({ error: "Failed to update wallet" }, { status: 500 });
  }
}
