"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(params.get("error") === "google_not_configured" ? "Google sign-in is waiting for OAuth credentials." : "");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const endpoint = mode === "login" ? "/api/customer-auth/login" : "/api/auth/signup";
    const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (response.ok) router.push(next);
    else setError((await response.json()).error ?? "Unable to continue");
  }

  return <main className="auth-page"><form onSubmit={submit}><Link className="logo" href="/">NOVA <b>CINEMA</b></Link><p className="nova-kicker">WELCOME TO NOVA</p><h1>{mode === "login" ? "Welcome back." : "Create your account."}</h1><p>{mode === "login" ? "Log in to reserve seats and checkout." : "Sign up for fast, secure seat reservations."}</p>{mode === "signup" && <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}<input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />{error && <small className="error">{error}</small>}<button className="auth-primary">{mode === "login" ? "Log in" : "Sign up"}</button><button type="button" className="google" onClick={() => router.push("/api/auth/google")}><b>G</b> Continue with Google</button><button type="button" className="mode-toggle" onClick={() => setMode(mode === "login" ? "signup" : "login")}>{mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}</button></form></main>;
}

export default function LoginPage() {
  return <Suspense fallback={<main className="auth-page"><p>Loading…</p></main>}><LoginContent /></Suspense>;
}
