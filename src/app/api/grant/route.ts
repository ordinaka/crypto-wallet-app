import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { country, purpose, availableFunds, phone } = body;

        if (!["US", "UK", "CA"].includes(country)) {
            return NextResponse.json({ error: "Ineligible country" }, { status: 400 });
        }
        if (!purpose || typeof availableFunds !== "number" || availableFunds <= 0) {
            return NextResponse.json({ error: "Invalid application data" }, { status: 400 });
        }
        if (!phone || typeof phone !== "string" || phone.trim().length < 7) {
            return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
        }

        // TODO: save to your database here later
        console.log("Grant application received:", {
            country,
            purpose,
            availableFunds,
            phone: phone.trim(),
        });

        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
}