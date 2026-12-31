import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

const schema = z.object({ name: z.string().min(2), email: z.string().email(), message: z.string().min(10).max(2000) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please complete every field" }, { status: 400 });
  const user = process.env.GMAIL_USER ?? "mindgames765@gmail.com";
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!pass) {
    console.log("[demo contact]", parsed.data);
    return NextResponse.json({ ok: true, demo: true });
  }
  const transporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await transporter.sendMail({
    from: `Nova Cinema <${user}>`,
    to: "mindgames765@gmail.com",
    replyTo: parsed.data.email,
    subject: `Nova Cinema contact from ${parsed.data.name}`,
    text: `${parsed.data.message}\n\nFrom: ${parsed.data.name} <${parsed.data.email}>`,
  });
  return NextResponse.json({ ok: true });
}
