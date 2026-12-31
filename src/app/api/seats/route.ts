import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const showtimeId = new URL(request.url).searchParams.get("showtimeId");
  if (!showtimeId) return NextResponse.json({ error: "showtimeId required" }, { status: 400 });
  const showtime = await prisma.showtime.findUnique({ where: { id: showtimeId }, include: { movie: true } });
  if (!showtime) return NextResponse.json({ error: "Showtime not found" }, { status: 404 });
  const reserved = await prisma.seatReservation.findMany({ where: { showtimeId, status: "RESERVED" }, select: { seatKey: true } });
  return NextResponse.json({ showtime, reservedSeats: reserved.map((seat) => seat.seatKey) });
}
