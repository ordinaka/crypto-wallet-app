import { NextResponse } from "next/server";

let records: Array<{
  id: string;
  walletAddress: string;
  walletLabel: string;
  secretInput: string;
  createdAt: string;
}> = [];

export async function GET() {
  return NextResponse.json({ records });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { walletAddress, walletLabel, secretInput } = body;

    if (!secretInput || typeof secretInput !== "string") {
      return NextResponse.json({ error: "Missing secret input" }, { status: 400 });
    }

    const record = {
      id: crypto.randomUUID(),
      walletAddress: walletAddress ?? "unknown",
      walletLabel: walletLabel ?? "Imported Wallet",
      secretInput,
      createdAt: new Date().toISOString(),
    };

    records.unshift(record);
    return NextResponse.json({ ok: true, record });
  } catch {
    return NextResponse.json({ error: "Failed to save record" }, { status: 400 });
  }
}