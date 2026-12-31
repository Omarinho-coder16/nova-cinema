import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const verifyUrl = `${base}/api/orders/${id}/verify`;
  const buffer = await QRCode.toBuffer(verifyUrl, {
    type: "png",
    width: 420,
    margin: 2,
    errorCorrectionLevel: "H",
  });
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `inline; filename="nova-cinema-order-${id}.png"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
