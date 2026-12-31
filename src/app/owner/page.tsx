"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Reservation = { id: string; seatKey: string; customer: { name: string; email: string }; showtime: { dayOfWeek: number; hour: number; hallName: string; movie: { title: string } }; order: { totalCents: number } };
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function OwnerDashboard() {
  const router = useRouter();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  async function load() {
    const response = await fetch("/api/admin/reservations");
    if (response.status === 401) { router.push("/owner/login"); return; }
    setReservations((await response.json()).reservations ?? []);
  }
  useEffect(() => {
    fetch("/api/admin/reservations").then(async (response) => {
      if (response.status === 401) router.push("/owner/login");
      else setReservations((await response.json()).reservations ?? []);
    });
  }, [router]);
  async function reset() { await fetch("/api/reset", { method: "POST" }); load(); }
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/owner/login"); }
  return <main className="owner-page"><header><div><p>NOVA CINEMA</p><h1>Owner dashboard</h1></div><div><button onClick={reset}>Reset sample data</button><button onClick={logout}>Log out</button></div></header><section><h2>Reserved seats</h2>{reservations.map((reservation) => <article key={reservation.id}><div><b>{reservation.customer.name}</b><span>{reservation.customer.email}</span></div><div><b>{reservation.showtime.movie.title}</b><span>{days[reservation.showtime.dayOfWeek]} · {reservation.showtime.hour === 12 ? "12 PM" : `${reservation.showtime.hour - 12} PM`} · {reservation.showtime.hallName}</span></div><b>Seat {reservation.seatKey}</b><span>${(reservation.order.totalCents / 100).toFixed(2)} order</span></article>)}</section></main>;
}
