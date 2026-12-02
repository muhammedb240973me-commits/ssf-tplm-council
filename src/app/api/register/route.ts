import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "").slice(-10);
    const sector = String(body.sector || "").trim();
    const unit = String(body.unit || "").trim();
    const position = String(body.position || "").trim();

    if (!name || mobile.length !== 10 || !sector || !unit || !position) {
      return NextResponse.json(
        { error: "Please fill in Name, 10-digit Mobile Number, Sector, Unit, and Position." },
        { status: 400 }
      );
    }

    // Check if mobile number is already registered
    const existing = await prisma.councilor.findUnique({
      where: { mobile },
    });

    if (existing) {
      return NextResponse.json(
        {
          error: "This mobile number is already registered.",
          existingId: existing.id,
          existingName: existing.name,
        },
        { status: 409 }
      );
    }

    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const membershipId = `SSF-${mobile.slice(-4)}-${randomCode}`;

    const created = await prisma.councilor.create({
      data: {
        name,
        mobile,
        membershipId,
        sector,
        unit,
        position,
      },
    });

    return NextResponse.json({
      success: true,
      councilor: created,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to complete registration. Please try again." },
      { status: 500 }
    );
  }
}