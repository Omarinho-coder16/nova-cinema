# Nova Cinema

Interactive portfolio cinema reservation demo for a fictional Nova Cinema. Uses real movie titles and a weekly schedule with exact halls and seats.

Live production: https://nova-cinema-one.vercel.app  
GitHub repository: https://github.com/Omarinho-coder16/nova-cinema

## Features

- Seven day tabs with every real movie available each day
- 12 PM–5 PM showtimes
- Exact hall shown for every movie/day/time
- 8-row × 12-seat hall map with screen
- Reserved seats remain unavailable for every visitor
- Seat/couple selection added to cart
- Login-required checkout
- Email/password signup and login
- Google sign-in with OAuth credentials
- Popcorn and drink add-ons
- Demo checkout with no real payment
- Unique QR code for every completed order
- Printable ticket page opened by scanning the QR code
- Contact form to `mindgames765@gmail.com`
- Owner login/dashboard for reserved seats
- Sample data reset
- Responsive desktop/mobile layout

## Stack

- Next.js App Router, React, TypeScript
- Prisma 7 with SQLite locally and PostgreSQL on Vercel
- bcrypt password hashing
- signed HTTP-only customer/owner sessions
- Google OAuth 2.0
- Nodemailer Gmail SMTP
- Zod validation

## Local setup

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Keep `DATABASE_PROVIDER="sqlite"`.
5. Run `npm run dev`.
6. Open `http://localhost:3000`.

`npm run dev` generates SQLite, pushes the schema, resets/seeds the cinema, and starts Next.js.

## Demo credentials

- Owner: `owner@demo.test` / `demo-owner`
- Owner login: `http://localhost:3000/owner/login`
- Customer: create an account on `/login`, or use Google after credentials are added.

## Google OAuth

Create a Google OAuth Web application and add:

- JavaScript origin: `http://localhost:3000`
- Redirect URI: `http://localhost:3000/api/auth/google/callback`
- Production origin: `https://YOUR-VERCEL-DOMAIN.vercel.app`
- Production redirect: `https://YOUR-VERCEL-DOMAIN.vercel.app/api/auth/google/callback`

Set:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `NEXT_PUBLIC_APP_URL`

For public Google sign-in, publish the OAuth consent screen. Google may require verification.

## Contact email

The contact form sends to `mindgames765@gmail.com`.

1. Enable 2-Step Verification on that Gmail account.
2. Google Account → Security → App passwords.
3. Create an app password named `Nova Cinema`.
4. Set `GMAIL_APP_PASSWORD` to the 16-character app password.
5. Set `GMAIL_USER=mindgames765@gmail.com`.

Without `GMAIL_APP_PASSWORD`, contact submissions are logged to the server console as demo messages.

## Seat concurrency

`SeatReservation` has a unique constraint on `(showtimeId, seatKey)`. Checkout runs in a database transaction and checks for conflicts before creating the order/reservations. Two simultaneous requests for the same seat result in one `201` success and one `409` conflict.

## Order QR codes

Every completed checkout receives a unique order ID. The confirmation page displays and allows downloading a QR code for that order. The QR encodes `/ticket/<orderId>`. Scanning it opens a printable ticket page that validates the order against the database and shows the film, exact date/year/month/day, hour, hall, seats, price, customer, order ID and status.

## Commands

- `npm run dev` — local SQLite reset/seed + dev server
- `npm run db:local` — local reset/seed
- `npm run lint` — ESLint
- `npm run build` — PostgreSQL client + production build
- `npm run db:push:postgres` — push PostgreSQL schema
- `npm run db:seed:postgres` — reset/seed PostgreSQL

## Vercel deployment

1. Create a Neon PostgreSQL database.
2. Import this GitHub repository into Vercel.
3. Set environment variables:
   - `DATABASE_URL`
   - `DATABASE_PROVIDER=postgres`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL=https://YOUR-VERCEL-DOMAIN.vercel.app`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GMAIL_USER=mindgames765@gmail.com`
   - `GMAIL_APP_PASSWORD`
4. Run `npm run db:push:postgres` and `npm run db:seed:postgres` with production `DATABASE_URL`.
5. Deploy.

The public reset endpoint is for portfolio demo use. Protect/remove it for a real cinema.
