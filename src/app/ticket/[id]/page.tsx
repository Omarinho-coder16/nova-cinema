"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Ticket = {
  valid: boolean;
  orderId: string;
  createdAt: string;
  status: string;
  customer: string;
  movie: string;
  hall: string;
  dayOfWeek: number;
  hour: number;
  seats: string[];
  totalCents: number;
};

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function exactDate(createdAt: string, dayOfWeek: number) {
  const base = new Date(createdAt);
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const distance = (dayOfWeek - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + distance);
  return date;
}

function formatHour(hour: number) {
  return hour === 12 ? "12:00 PM" : hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`;
}

function TicketContent() {
  const params = useParams();
  const id = params.id as string;
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/orders/${id}/verify`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Ticket not found");
      else setTicket(data);
    });
  }, [id]);

  if (error) return <main className="ticket-error"><h1>Ticket unavailable</h1><p>{error}</p><Link href="/">Back to Nova Cinema</Link></main>;
  if (!ticket) return <main className="ticket-loading"><p>Loading your ticket…</p></main>;
  const date = exactDate(ticket.createdAt, ticket.dayOfWeek);
  const dateText = `${days[ticket.dayOfWeek]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  return <main className="ticket-page">
    <div className="ticket-actions"><button onClick={() => window.print()}>Print ticket</button><Link href="/">Nova Cinema home</Link></div>
    <article className="print-ticket">
      <header><div><p>NOVA CINEMA</p><h1>{ticket.movie}</h1></div><span>{ticket.status}</span></header>
      <div className="ticket-rule" />
      <section className="ticket-main">
        <div><small>DATE</small><b>{dateText}</b></div>
        <div><small>TIME</small><b>{formatHour(ticket.hour)}</b></div>
        <div><small>HALL</small><b>{ticket.hall}</b></div>
        <div><small>SEATS</small><b>{ticket.seats.join(", ")}</b></div>
      </section>
      <section className="ticket-details">
        <div><small>CUSTOMER</small><b>{ticket.customer}</b></div>
        <div><small>ORDER ID</small><b>{ticket.orderId}</b></div>
        <div><small>TICKET PRICE</small><b>${(ticket.totalCents / 100).toFixed(2)}</b></div>
      </section>
      <footer><p>Present this ticket at the cinema entrance.</p><small>Nova Cinema · Portfolio demo · Valid for the displayed screening</small></footer>
    </article>
  </main>;
}

export default function TicketPage() {
  return <Suspense fallback={<main className="ticket-loading"><p>Loading your ticket…</p></main>}><TicketContent /></Suspense>;
}
