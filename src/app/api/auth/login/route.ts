import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionCookie } from "@/lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid login" }, { status: 400 });
  const owner = await prisma.owner.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!owner || !(await bcrypt.compare(parsed.data.password, owner.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  await setSessionCookie(await createSession(owner.id));
  return NextResponse.json({ ok: true });
}
