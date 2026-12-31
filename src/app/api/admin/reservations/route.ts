import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwner } from "@/lib/auth";

export async function GET() {
  if (!(await requireOwner())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const reservations = await prisma.seatReservation.findMany({
    include: { customer: { select: { name: true, email: true } }, showtime: { include: { movie: true } }, order: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reservations });
}
