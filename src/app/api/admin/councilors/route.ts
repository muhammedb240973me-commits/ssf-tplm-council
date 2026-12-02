import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

async function isAuthorized() {
  const cookieStore = await cookies();
  return cookieStore.get("ssf_admin_session")?.value === "authenticated";
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const councilors = await prisma.councilor.findMany({
      orderBy: [{ createdAt: "desc" }],
    });
    return NextResponse.json({ councilors });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch registered councilors" },
      { status: 500 }
    );
  }
}