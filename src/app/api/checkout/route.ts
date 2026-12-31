import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireCustomer } from "@/lib/customer-auth";

const schema = z.object({
  showtimeId: z.string().min(1),
  seats: z.array(z.string().regex(/^([A-H]-([1-9]|1[0-2]))$/)).min(1).max(10),
  addOns: z.array(z.object({ id: z.enum(["popcorn", "drink"]), quantity: z.number().int().min(1).max(10) })),
});

export async function POST(request: Request) {
  const customerId = await requireCustomer();
  if (!customerId) return NextResponse.json({ error: "Please log in before checkout" }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please check your cart" }, { status: 400 });
  const addOnPrices = { popcorn: 650, drink: 450 };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const showtime = await tx.showtime.findUnique({ where: { id: parsed.data.showtimeId }, include: { movie: true } });
      if (!showtime) throw new Error("Showtime not found");
      const uniqueSeats = [...new Set(parsed.data.seats)];
      if (uniqueSeats.length !== parsed.data.seats.length) throw new Error("Duplicate seats");
      const conflict = await tx.seatReservation.findFirst({ where: { showtimeId: showtime.id, seatKey: { in: uniqueSeats }, status: "RESERVED" } });
      if (conflict) throw new Error("One of those seats was just reserved");
      const addOnTotal = parsed.data.addOns.reduce((sum, item) => sum + addOnPrices[item.id] * item.quantity, 0);
      const totalCents = showtime.movie.priceCents * uniqueSeats.length + addOnTotal;
      const order = await tx.order.create({
        data: {
          customerId,
          totalCents,
          addOnsJson: JSON.stringify(parsed.data.addOns),
          reservations: {
            create: uniqueSeats.map((seatKey) => ({ showtimeId: showtime.id, seatKey, customerId, status: "RESERVED" })),
          },
        },
        include: { reservations: true },
      });
      return { order, showtime };
    });
    return NextResponse.json({ ok: true, orderId: result.order.id, qrUrl: `/api/orders/${result.order.id}/qr`, totalCents: result.order.totalCents, seats: result.order.reservations.map((r) => r.seatKey), movie: result.showtime.movie.title, hall: result.showtime.hallName, dayOfWeek: result.showtime.dayOfWeek, hour: result.showtime.hour }, { status: 201 });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") return NextResponse.json({ error: "One of those seats was just reserved" }, { status: 409 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Checkout failed" }, { status: 409 });
  }
}
