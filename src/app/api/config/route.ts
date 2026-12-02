import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const config = await prisma.portalConfig.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default", mode: "PRE_REGISTRATION" },
    });
    return NextResponse.json({ mode: config.mode });
  } catch {
    return NextResponse.json({ mode: "PRE_REGISTRATION" });
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get("ssf_admin_session")?.value !== "authenticated") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { mode } = await request.json();
    if (mode !== "PRE_REGISTRATION" && mode !== "EVENT_DAY") {
      return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
    }

    const updated = await prisma.portalConfig.upsert({
      where: { id: "default" },
      update: { mode },
      create: { id: "default", mode },
    });

    return NextResponse.json({ success: true, mode: updated.mode });
  } catch {
    return NextResponse.json(
      { error: "Failed to update portal mode" },
      { status: 500 }
    );
  }
}