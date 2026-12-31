import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, setCustomerSession } from "@/lib/customer-auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (!code) return NextResponse.redirect(new URL("/login?error=google_cancelled", base));
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return NextResponse.redirect(new URL("/login?error=google_not_configured", base));
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${base}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenResponse.ok) return NextResponse.redirect(new URL("/login?error=google_failed", base));
  const token = await tokenResponse.json();
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } });
  if (!profileResponse.ok) return NextResponse.redirect(new URL("/login?error=google_failed", base));
  const profile = await profileResponse.json();
  if (!profile.email || !profile.sub) return NextResponse.redirect(new URL("/login?error=google_failed", base));
  let user = await prisma.user.findUnique({ where: { email: profile.email.toLowerCase() } });
  if (user) {
    if (!user.googleId) user = await prisma.user.update({ where: { id: user.id }, data: { googleId: profile.sub } });
  } else {
    user = await prisma.user.create({ data: { email: profile.email.toLowerCase(), name: profile.name ?? profile.email.split("@")[0], googleId: profile.sub } });
  }
  await setCustomerSession(await createCustomerSession(user.id));
  return NextResponse.redirect(new URL("/", base));
}
