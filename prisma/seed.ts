import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter =
  process.env.DATABASE_PROVIDER === "sqlite"
    ? new PrismaBetterSqlite3({ url: "file:./dev.db" })
    : new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export async function resetAndSeed() {
  await prisma.seatReservation.deleteMany();
  await prisma.order.deleteMany();
  await prisma.showtime.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.user.deleteMany();
  await prisma.owner.deleteMany();
  const passwordHash = await bcrypt.hash("demo-owner", 10);
  await prisma.owner.create({
    data: { email: "owner@demo.test", passwordHash },
  });
  await prisma.movie.createMany({
    data: [
      { id: "movie-dune", title: "Dune: Part Two", genre: "Sci-Fi · Adventure", rating: "PG-13", durationMin: 166, description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.", posterUrl: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg", priceCents: 1400 },
      { id: "movie-oppenheimer", title: "Oppenheimer", genre: "Drama · History", rating: "R", durationMin: 180, description: "The story of physicist J. Robert Oppenheimer and the development of the atomic bomb.", posterUrl: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg", priceCents: 1400 },
      { id: "movie-batman", title: "The Batman", genre: "Crime · Drama", rating: "PG-13", durationMin: 176, description: "Batman uncovers corruption in Gotham while facing a serial killer known as the Riddler.", posterUrl: "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg", priceCents: 1200 },
      { id: "movie-interstellar", title: "Interstellar", genre: "Sci-Fi · Drama", rating: "PG-13", durationMin: 169, description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", priceCents: 1200 },
      { id: "movie-inception", title: "Inception", genre: "Sci-Fi · Thriller", rating: "PG-13", durationMin: 148, description: "A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.", posterUrl: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", priceCents: 1100 },
      { id: "movie-grand-budapest", title: "The Grand Budapest Hotel", genre: "Comedy · Drama", rating: "R", durationMin: 99, description: "A legendary concierge and his lobby boy become involved in a stolen painting and a family fortune.", posterUrl: "https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg", priceCents: 1000 },
      { id: "movie-parasite", title: "Parasite", genre: "Drama · Thriller", rating: "R", durationMin: 132, description: "A poor family schemes to become employed by a wealthy family by infiltrating their household.", posterUrl: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg", priceCents: 1000 },
      { id: "movie-top-gun", title: "Top Gun: Maverick", genre: "Action · Drama", rating: "PG-13", durationMin: 130, description: "Maverick trains a detachment of graduates for a specialized mission while confronting his past.", posterUrl: "https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg", priceCents: 1300 },
      { id: "movie-dark-knight", title: "The Dark Knight", genre: "Action · Crime", rating: "PG-13", durationMin: 152, description: "Batman, Gordon and Harvey Dent face the Joker's reign of chaos in Gotham.", posterUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", priceCents: 1100 },
      { id: "movie-spider-man", title: "Spider-Man: No Way Home", genre: "Action · Adventure", rating: "PG-13", durationMin: 148, description: "Peter Parker asks Doctor Strange for help after his identity is revealed, opening the multiverse.", posterUrl: "https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg", priceCents: 1200 },
    ],
  });
  const movieIds = ["movie-dune","movie-oppenheimer","movie-batman","movie-interstellar","movie-inception","movie-grand-budapest","movie-parasite","movie-top-gun","movie-dark-knight","movie-spider-man"];
  const showtimes = [];
  for (let day = 0; day < 7; day++) {
    for (let movieIndex = 0; movieIndex < movieIds.length; movieIndex++) {
      for (let hour = 12; hour <= 17; hour++) {
        showtimes.push({ movieId: movieIds[movieIndex], dayOfWeek: day, hour, hallName: `Hall ${((day + hour + movieIndex) % 4) + 1}` });
      }
    }
  }
  await prisma.showtime.createMany({ data: showtimes });
}

