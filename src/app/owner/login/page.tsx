"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OwnerLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("owner@demo.test");
  const [password, setPassword] = useState("demo-owner");
  const [error, setError] = useState("");
  async function login(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (response.ok) router.push("/owner");
    else setError((await response.json()).error ?? "Login failed");
  }
  return <main className="login-page"><form onSubmit={login}><p className="eyebrow">Owner access</p><h1>Welcome back.</h1><label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>{error && <p className="error">{error}</p>}<button className="primary">Log in</button><p>Demo: owner@demo.test / demo-owner</p></form></main>;
}
