import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const walletAddress = searchParams.get("walletAddress")?.trim();
    const isAdmin = searchParams.get("admin") === "true";

    if (isAdmin) {
      const allMessages = await prisma.supportMessage.findMany({
        orderBy: { createdAt: "asc" },
      });

      const grouped = new Map<string, typeof allMessages>();
      for (const msg of allMessages) {
        const list = grouped.get(msg.walletAddress) ?? [];
        list.push(msg);
        grouped.set(msg.walletAddress, list);
      }

      const conversations = Array.from(grouped.entries())
        .map(([address, messages]) => ({
          walletAddress: address,
          messages,
          lastMessageAt: messages[messages.length - 1]?.createdAt ?? null,
        }))
        .sort((a, b) => {
          const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
          const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
          return timeB - timeA;
        });

      return NextResponse.json({ conversations });
    }

    if (!walletAddress) {
      return NextResponse.json(
        { error: "walletAddress is required" },
        { status: 400 }
      );
    }

    const messages = await prisma.supportMessage.findMany({
      where: { walletAddress },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET /api/support error:", error);
    return NextResponse.json(
      { error: "Failed to load support messages" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const walletAddress =
      typeof body.walletAddress === "string" ? body.walletAddress.trim() : "";
    const sender = body.sender === "admin" ? "admin" : "user";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!walletAddress || !message) {
      return NextResponse.json(
        { error: "walletAddress and message are required" },
        { status: 400 }
      );
    }

    const created = await prisma.supportMessage.create({
      data: {
        walletAddress,
        sender,
        message,
      },
    });

    return NextResponse.json({ message: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/support error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
