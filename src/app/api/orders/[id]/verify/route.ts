import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: { select: { name: true, email: true } },
      reservations: {
        include: { showtime: { include: { movie: true } } },
      },
    },
  });
  if (!order) return NextResponse.json({ valid: false, error: "Order not found" }, { status: 404 });
  const reservation = order.reservations[0];
  return NextResponse.json({
    valid: true,
    orderId: order.id,
    createdAt: order.createdAt.toISOString(),
    status: order.status,
    customer: order.customer.name,
    movie: reservation?.showtime.movie.title ?? "Nova Cinema",
    hall: reservation?.showtime.hallName ?? "",
    dayOfWeek: reservation?.showtime.dayOfWeek ?? 0,
    hour: reservation?.showtime.hour ?? 0,
    seats: order.reservations.map((item) => item.seatKey),
    totalCents: order.totalCents,
  });
}
