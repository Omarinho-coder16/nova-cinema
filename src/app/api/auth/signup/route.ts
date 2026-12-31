import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, setCustomerSession } from "@/lib/customer-auth";

const schema = z.object({ name: z.string().min(2).max(80), email: z.string().email(), password: z.string().min(8).max(100) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid name, email and 8+ character password" }, { status: 400 });
  const email = parsed.data.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });
  const user = await prisma.user.create({ data: { name: parsed.data.name, email, passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  await setCustomerSession(await createCustomerSession(user.id));
  return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
}
