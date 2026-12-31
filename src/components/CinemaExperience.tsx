"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Movie = { id: string; title: string; genre: string; rating: string; durationMin: number; description: string; posterUrl: string; priceCents: number; showtimes: Showtime[] };
type Showtime = { id: string; movieId: string; dayOfWeek: number; hour: number; hallName: string };
type Cart = { showtimeId: string; movieTitle: string; dayOfWeek: number; hour: number; hallName: string; seats: string[]; ticketPriceCents: number };

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hours = [12, 13, 14, 15, 16, 17];

function formatHour(hour: number) {
  return hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
}

export default function CinemaExperience() {
  const router = useRouter();
  const [day, setDay] = useState(0);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [contactStatus, setContactStatus] = useState("");

  useEffect(() => {
    fetch(`/api/movies?day=${day}`).then((r) => r.json()).then((data) => setMovies(data.movies ?? []));
  }, [day]);
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((data) => setUser(data.user));
    const saved = localStorage.getItem("nova-cart");
    const timer = setTimeout(() => { if (saved) setCart(JSON.parse(saved)); }, 0);
    return () => clearTimeout(timer);
  }, []);

  function goCheckout() {
    if (!cart) return;
    window.location.href = user ? "/checkout" : "/login?next=/checkout";
  }

  async function sendContact(event: React.FormEvent) {
    event.preventDefault();
    setContactStatus("Sending…");
    const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(contact) });
    setContactStatus(response.ok ? "Message received. Thank you!" : "Please complete every field.");
  }

  return (
    <main>
      <header className="nova-header">
        <a className="logo" href="#">NOVA <b>CINEMA</b></a>
        <nav><a href="#movies">Movies</a><a href="#contact">Contact</a>{user ? <span>Hi, {user.name}</span> : <a href="/login">Log in / Sign up</a>}</nav>
      </header>
      <section className="nova-hero">
        <div><p className="nova-kicker">The new way to watch</p><h1>Every seat.<br /><em>Every story.</em></h1><p>Choose a day, pick your movie and reserve the exact seat you want.</p><a href="#movies">Explore showtimes <span>↓</span></a></div>
        <div className="hero-orbit"><span>N</span><small>NOW SHOWING</small></div>
      </section>
      <section id="movies" className="schedule">
        <div className="section-title"><p>THIS WEEK</p><h2>Choose your day</h2></div>
        <div className="day-tabs">{days.map((name, index) => <button className={day === index ? "active" : ""} onClick={() => setDay(index)} key={name}><span>{name.slice(0, 3)}</span><b>{index === 0 ? "SUN" : index === 1 ? "MON" : index === 2 ? "TUE" : index === 3 ? "WED" : index === 4 ? "THU" : index === 5 ? "FRI" : "SAT"}</b></button>)}</div>
        <div className="movie-grid">{movies.map((movie) => <article className="movie-card" key={movie.id}>
          <div className="poster"><img src={movie.posterUrl} alt={movie.title} /><span>{movie.rating}</span></div>
          <div className="movie-info"><p>{movie.genre}</p><h3>{movie.title}</h3><small>{movie.durationMin} min · ${(movie.priceCents / 100).toFixed(2)}</small><p>{movie.description}</p><div className="showtime-row">{hours.map((hour) => {
            const showtime = movie.showtimes.find((item) => item.hour === hour);
            return showtime ? <button onClick={() => router.push(`/showtimes/${showtime.id}`)} key={hour}>{formatHour(hour)}</button> : null;
          })}</div></div>
        </article>)}</div>
      </section>
      {cart && <aside className="floating-cart"><div><small>YOUR CART</small><b>{cart.movieTitle}</b><span>{days[cart.dayOfWeek]} · {formatHour(cart.hour)} · {cart.hallName}</span><span>{cart.seats.join(", ")}</span></div><button onClick={goCheckout}>Go to checkout · ${(cart.seats.length * cart.ticketPriceCents / 100).toFixed(2)}</button></aside>}
      <section id="contact" className="contact"><div><p>NOVA CARES</p><h2>Contact us</h2><p>Questions about a screening, accessibility or a group booking? Send us a message.</p></div><form onSubmit={sendContact}><input placeholder="Your name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /><input type="email" placeholder="Email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /><textarea placeholder="How can we help?" value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} /><button>Send message</button><small>{contactStatus}</small></form></section>
      <footer><div><a className="logo" href="#">NOVA <b>CINEMA</b></a><p>Fictional cinema · Portfolio demo</p></div><p>Designed and programmed by Omar Mohamed</p></footer>
    </main>
  );
}
