import { NextResponse } from "next/server";
import { resetAndSeed } from "../../../../prisma/seed";

export async function POST() {
  await resetAndSeed();
  return NextResponse.json({ ok: true });
}
