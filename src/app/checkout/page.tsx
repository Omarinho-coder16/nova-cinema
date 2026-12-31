"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Cart = { showtimeId: string; movieTitle: string; dayOfWeek: number; hour: number; hallName: string; seats: string[]; ticketPriceCents: number };
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const addOns = [{ id: "popcorn", name: "Cinema popcorn", price: 650 }, { id: "drink", name: "Fountain drink", price: 450 }];

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({ popcorn: 0, drink: 0 });
  const [status, setStatus] = useState("");
  const [confirmation, setConfirmation] = useState<{ orderId: string; qrUrl: string; seats: string[]; movie: string; hall: string } | null>(null);
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((data) => { if (!data.user) router.push("/login?next=/checkout"); });
    const saved = localStorage.getItem("nova-cart");
    const timer = setTimeout(() => { if (saved) setCart(JSON.parse(saved)); }, 0);
    return () => clearTimeout(timer);
  }, [router]);
  const addOnTotal = addOns.reduce((sum, item) => sum + item.price * (quantities[item.id] ?? 0), 0);
  const ticketTotal = cart ? cart.seats.length * cart.ticketPriceCents : 0;
  async function checkout() {
    if (!cart) return;
    setStatus("Processing demo checkout…");
    const addOnsPayload = addOns.filter((item) => quantities[item.id] > 0).map((item) => ({ id: item.id, quantity: quantities[item.id] }));
    const response = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ showtimeId: cart.showtimeId, seats: cart.seats, addOns: addOnsPayload }) });
    const data = await response.json();
    if (!response.ok) setStatus(data.error ?? "Checkout failed");
    else { setConfirmation(data); localStorage.removeItem("nova-cart"); }
  }
  if (confirmation) return <main className="confirmation-page"><div><span>✓</span><p>NOVA CINEMA</p><h1>Reservation confirmed.</h1><h2>{confirmation.movie} · {confirmation.hall}</h2><p>Seats: {confirmation.seats.join(", ")}</p><small>Order {confirmation.orderId}</small><div className="qr-ticket"><img src={confirmation.qrUrl} alt={`QR code for order ${confirmation.orderId}`} /><p>Scan this unique QR code at the cinema entrance.</p><a href={confirmation.qrUrl} download={`nova-cinema-${confirmation.orderId}.png`}>Download QR code</a></div><Link href="/">Back to Nova Cinema</Link></div></main>;
  return <main className="checkout-page"><header><Link className="logo" href="/">NOVA <b>CINEMA</b></Link><span>DEMO CHECKOUT</span></header>{cart ? <div className="checkout-grid"><section><p className="nova-kicker">YOUR RESERVATION</p><h1>{cart.movieTitle}</h1><h2>{days[cart.dayOfWeek]} · {cart.hour === 12 ? "12 PM" : `${cart.hour - 12} PM`} · {cart.hallName}</h2><div className="checkout-seats">{cart.seats.map((seat) => <b key={seat}>{seat}</b>)}</div><h2>Enhance your visit</h2><div className="addons">{addOns.map((item) => <div key={item.id}><b>{item.name}</b><span>${(item.price / 100).toFixed(2)}</span><div><button onClick={() => setQuantities({ ...quantities, [item.id]: Math.max(0, (quantities[item.id] ?? 0) - 1) })}>−</button><b>{quantities[item.id] ?? 0}</b><button onClick={() => setQuantities({ ...quantities, [item.id]: (quantities[item.id] ?? 0) + 1 })}>+</button></div></div>)}</div></section><aside><h2>Order summary</h2><p>Tickets · {cart.seats.length} × ${(cart.ticketPriceCents / 100).toFixed(2)} <b>${(ticketTotal / 100).toFixed(2)}</b></p><p>Add-ons <b>${(addOnTotal / 100).toFixed(2)}</b></p><hr /><p>Total <b>${((ticketTotal + addOnTotal) / 100).toFixed(2)}</b></p><button onClick={checkout}>Complete demo checkout</button><small>{status}</small><small>No real payment is collected.</small></aside></div> : <div className="empty-cart"><h1>Your cart is empty.</h1><Link href="/#movies">Choose a movie</Link></div>}</main>;
}
