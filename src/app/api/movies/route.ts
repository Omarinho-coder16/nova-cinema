import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const day = Number(new URL(request.url).searchParams.get("day") ?? "0");
  const movies = await prisma.movie.findMany({
    where: { active: true },
    include: { showtimes: { where: { dayOfWeek: day }, orderBy: { hour: "asc" } } },
    orderBy: { title: "asc" },
  });
  return NextResponse.json({ movies });
}
