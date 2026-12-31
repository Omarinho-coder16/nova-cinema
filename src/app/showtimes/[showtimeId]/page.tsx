"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Showtime = { id: string; dayOfWeek: number; hour: number; hallName: string; movie: { title: string; priceCents: number } };
type Cart = { showtimeId: string; movieTitle: string; dayOfWeek: number; hour: number; hallName: string; seats: string[]; ticketPriceCents: number };
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
const seatNumbers = Array.from({ length: 12 }, (_, index) => index + 1);

function formatHour(hour: number) {
  return hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
}

function ShowtimeSeatsContent() {
  const params = useParams();
  const router = useRouter();
  const showtimeId = params.showtimeId as string;
  const [showtime, setShowtime] = useState<Showtime | null>(null);
  const [reservedSeats, setReservedSeats] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/seats?showtimeId=${showtimeId}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Showtime not found");
      else {
        setShowtime(data.showtime);
        setReservedSeats(data.reservedSeats ?? []);
      }

    });
    fetch("/api/auth/me").then((r) => r.json()).then((data) => setUser(data.user));
    const saved = localStorage.getItem("nova-cart");
    const timer = setTimeout(() => { if (saved) setCart(JSON.parse(saved)); }, 0);
    return () => clearTimeout(timer);
  }, [showtimeId]);

  function toggleSeat(seat: string) {
    if (reservedSeats.includes(seat)) return;
    setSelectedSeats((current) => current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat]);
  }

  function addToCart() {
    if (!showtime || selectedSeats.length === 0) return;
    const nextCart: Cart = {
      showtimeId: showtime.id,
      movieTitle: showtime.movie.title,
      dayOfWeek: showtime.dayOfWeek,
      hour: showtime.hour,
      hallName: showtime.hallName,
      seats: selectedSeats,
      ticketPriceCents: showtime.movie.priceCents,
    };
    setCart(nextCart);
    localStorage.setItem("nova-cart", JSON.stringify(nextCart));
  }

  function goCheckout() {
    router.push(user ? "/checkout" : "/login?next=/checkout");
  }

  if (error) return <main className="seat-page-error"><h1>Showtime unavailable</h1><p>{error}</p><Link href="/">Back to Nova Cinema</Link></main>;
  if (!showtime) return <main className="seat-page-loading"><p>Loading exact hall…</p></main>;
  return <main className="seat-page">
    <header><Link className="logo" href="/">NOVA <b>CINEMA</b></Link><Link href="/#movies">← Change movie or time</Link></header>
    <section className="seat-section">
      <div className="seat-heading"><div><p>EXACT SHOWTIME</p><h1>{showtime.movie.title}</h1><span>{days[showtime.dayOfWeek]} · {formatHour(showtime.hour)} · {showtime.hallName}</span></div></div>
      <div className="screen">SCREEN</div>
      <div className="seat-map">{rows.map((row) => <div className="seat-row" key={row}><b>{row}</b>{seatNumbers.map((number) => {
        const key = `${row}-${number}`;
        const reserved = reservedSeats.includes(key);
        const chosen = selectedSeats.includes(key);
        return <button aria-label={`Seat ${key}`} disabled={reserved} className={`${reserved ? "reserved" : ""} ${chosen ? "chosen" : ""}`} onClick={() => toggleSeat(key)} key={key}>{number}</button>;
      })}<b>{row}</b></div>)}</div>
      <div className="seat-legend"><span><i className="available" />Available</span><span><i className="chosen" />Selected</span><span><i className="reserved" />Reserved</span></div>
      <div className="seat-cart"><div><b>{selectedSeats.length} seat{selectedSeats.length === 1 ? "" : "s"} selected</b><span>{selectedSeats.join(", ") || "Choose seats above"}</span></div><button disabled={selectedSeats.length === 0} onClick={addToCart}>Add to cart · ${(selectedSeats.length * showtime.movie.priceCents / 100).toFixed(2)}</button></div>
    </section>
    {cart && <aside className="floating-cart"><div><small>YOUR CART</small><b>{cart.movieTitle}</b><span>{days[cart.dayOfWeek]} · {formatHour(cart.hour)} · {cart.hallName}</span><span>{cart.seats.join(", ")}</span></div><button onClick={goCheckout}>Go to checkout · ${(cart.seats.length * cart.ticketPriceCents / 100).toFixed(2)}</button></aside>}
  </main>;
}

export default function ShowtimeSeatsPage() {
  return <Suspense fallback={<main className="seat-page-loading"><p>Loading exact hall…</p></main>}><ShowtimeSeatsContent /></Suspense>;
}
