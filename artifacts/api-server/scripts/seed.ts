import { db } from "@workspace/db";
import { contentTable, episodesTable } from "@workspace/db";
import { randomUUID } from "crypto";

const content = [
  {
    id: randomUUID(),
    title: "Inception",
    description: "Un voleur qui s'introduit dans les rêves des gens pour leur dérober des secrets se voit offrir une chance de rédemption : implanter une idée dans l'esprit d'une cible.",
    type: "movie",
    posterUrl: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
    year: 2010,
    rating: 8.8,
    genres: ["Science-Fiction", "Action", "Thriller"],
    seasons: null,
    duration: 148,
    videoUrl: "inception2010",
    trailerUrl: null,
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"],
    featured: true,
    trending: true,
  },
  {
    id: randomUUID(),
    title: "Interstellar",
    description: "Un groupe d'explorateurs utilise une brèche récemment découverte dans l'espace-temps pour dépasser les limites de l'exploration spatiale humaine.",
    type: "movie",
    posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
    year: 2014,
    rating: 8.6,
    genres: ["Science-Fiction", "Aventure", "Drame"],
    seasons: null,
    duration: 169,
    videoUrl: "interstellar2014",
    trailerUrl: null,
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    featured: true,
    trending: true,
  },
  {
    id: randomUUID(),
    title: "The Dark Knight",
    description: "Batman affronte le Joker, un criminel anarchiste qui plonge Gotham City dans le chaos.",
    type: "movie",
    posterUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/hqkIcbrOHL86UncnHIsHVcVmzue.jpg",
    year: 2008,
    rating: 9.0,
    genres: ["Action", "Crime", "Thriller"],
    seasons: null,
    duration: 152,
    videoUrl: "darknight2008",
    trailerUrl: null,
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    featured: true,
    trending: false,
  },
  {
    id: randomUUID(),
    title: "Breaking Bad",
    description: "Un professeur de chimie atteint d'un cancer du poumon se tourne vers la fabrication et la vente de méthamphétamine pour assurer l'avenir financier de sa famille.",
    type: "series",
    posterUrl: "https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    year: 2008,
    rating: 9.5,
    genres: ["Crime", "Drame", "Thriller"],
    seasons: 5,
    duration: 45,
    videoUrl: null,
    trailerUrl: null,
    cast: ["Bryan Cranston", "Aaron Paul", "Anna Gunn"],
    featured: true,
    trending: true,
  },
  {
    id: randomUUID(),
    title: "Dune",
    description: "Un jeune homme doué de pouvoirs surnaturels doit se battre pour protéger la planète la plus précieuse de l'univers.",
    type: "movie",
    posterUrl: "https://image.tmdb.org/t/p/w500/d5NXSklpcvkmXnwvICCXHp2Dkgs.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg",
    year: 2021,
    rating: 7.9,
    genres: ["Science-Fiction", "Aventure"],
    seasons: null,
    duration: 155,
    videoUrl: "dune2021",
    trailerUrl: null,
    cast: ["Timothée Chalamet", "Zendaya", "Oscar Isaac"],
    featured: false,
    trending: true,
  },
  {
    id: randomUUID(),
    title: "Stranger Things",
    description: "Des enfants d'une petite ville affrontent des forces surnaturelles et des expériences secrètes du gouvernement.",
    type: "series",
    posterUrl: "https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",
    year: 2016,
    rating: 8.7,
    genres: ["Science-Fiction", "Horreur", "Drame"],
    seasons: 4,
    duration: 50,
    videoUrl: null,
    trailerUrl: null,
    cast: ["Millie Bobby Brown", "Finn Wolfhard", "David Harbour"],
    featured: false,
    trending: true,
  },
  {
    id: randomUUID(),
    title: "The Matrix",
    description: "Un hacker découvre que la réalité telle qu'il la connaît est une simulation créée par des machines.",
    type: "movie",
    posterUrl: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg",
    year: 1999,
    rating: 8.7,
    genres: ["Action", "Science-Fiction"],
    seasons: null,
    duration: 136,
    videoUrl: "matrix1999",
    trailerUrl: null,
    cast: ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"],
    featured: false,
    trending: false,
  },
  {
    id: randomUUID(),
    title: "Game of Thrones",
    description: "Neuf familles nobles se battent pour le contrôle des Sept Royaumes de Westeros, tandis qu'une ancienne menace revient.",
    type: "series",
    posterUrl: "https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
    backdropUrl: "https://image.tmdb.org/t/p/original/2OMB0ynKlyIenMaWFVVfezyaLo7.jpg",
    year: 2011,
    rating: 9.2,
    genres: ["Action", "Aventure", "Drame", "Fantaisie"],
    seasons: 8,
    duration: 57,
    videoUrl: null,
    trailerUrl: null,
    cast: ["Emilia Clarke", "Kit Harington", "Peter Dinklage"],
    featured: false,
    trending: true,
  },
];

async function seed() {
  console.log("Seeding database...");

  for (const item of content) {
    await db.insert(contentTable).values(item).onConflictDoNothing();
    console.log(`  Inserted: ${item.title}`);
  }

  // Find Breaking Bad ID to add episodes
  const breakingBad = await db.select().from(contentTable).then(rows => rows.find(r => r.title === "Breaking Bad"));
  const strangerthings = await db.select().from(contentTable).then(rows => rows.find(r => r.title === "Stranger Things"));

  if (breakingBad) {
    const episodes = [
      { id: randomUUID(), contentId: breakingBad.id, season: 1, episode: 1, title: "Pilot", description: "Walter White, professeur de chimie, apprend qu'il est atteint d'un cancer.", duration: 58, videoUrl: "bb_s01e01", thumbnailUrl: null, airDate: "2008-01-20" },
      { id: randomUUID(), contentId: breakingBad.id, season: 1, episode: 2, title: "Cat's in the Bag", description: "Walter et Jesse doivent se débarrasser de deux corps.", duration: 48, videoUrl: "bb_s01e02", thumbnailUrl: null, airDate: "2008-01-27" },
      { id: randomUUID(), contentId: breakingBad.id, season: 1, episode: 3, title: "...And the Bag's in the River", description: "Walter est confronté à une décision difficile.", duration: 48, videoUrl: "bb_s01e03", thumbnailUrl: null, airDate: "2008-02-10" },
      { id: randomUUID(), contentId: breakingBad.id, season: 2, episode: 1, title: "Seven Thirty-Seven", description: "Saison 2 commence avec de nouveaux problèmes.", duration: 47, videoUrl: "bb_s02e01", thumbnailUrl: null, airDate: "2009-03-08" },
    ];
    for (const ep of episodes) {
      await db.insert(episodesTable).values(ep).onConflictDoNothing();
    }
    console.log("  Added Breaking Bad episodes");
  }

  if (strangerthings) {
    const episodes = [
      { id: randomUUID(), contentId: strangerthings.id, season: 1, episode: 1, title: "The Vanishing of Will Byers", description: "Un jeune garçon disparaît mystérieusement.", duration: 47, videoUrl: "st_s01e01", thumbnailUrl: null, airDate: "2016-07-15" },
      { id: randomUUID(), contentId: strangerthings.id, season: 1, episode: 2, title: "The Weirdo on Maple Street", description: "Les enfants rencontrent une fille aux pouvoirs étranges.", duration: 55, videoUrl: "st_s01e02", thumbnailUrl: null, airDate: "2016-07-15" },
    ];
    for (const ep of episodes) {
      await db.insert(episodesTable).values(ep).onConflictDoNothing();
    }
    console.log("  Added Stranger Things episodes");
  }

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
