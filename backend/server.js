const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Tillåt båda adresserna som Live Server brukar använda.
const origins = ["http://127.0.0.1:5500", "http://localhost:5500"];
app.use(cors({ origin: origins }));
app.use(express.json());

// All data finns i minnet och återställs när API:et startas om.
const categories = ["Action", "Rollspel", "Strategi", "Racing", "Pussel"];
const games = [
  { id: 1, title: "DOOM Eternal", category: "Action" },
  { id: 2, title: "Hades", category: "Action" },
  { id: 3, title: "Baldur's Gate 3", category: "Rollspel" },
  { id: 4, title: "The Witcher 3", category: "Rollspel" },
  { id: 5, title: "Civilization VI", category: "Strategi" },
  { id: 6, title: "Age of Empires IV", category: "Strategi" },
  { id: 7, title: "Forza Horizon 5", category: "Racing" },
  { id: 8, title: "DiRT Rally 2.0", category: "Racing" },
  { id: 9, title: "Portal 2", category: "Pussel" },
  { id: 10, title: "The Witness", category: "Pussel" },
];
let nextId = 11;

// POST och PUT har samma krav på indata.
function validateGame(req, res, next) {
  const { title, category } = req.body || {};
  if (typeof title !== "string" || !title.trim() || title.trim().length > 100) {
    return res.status(400).json({ message: "Ange en titel med 1–100 tecken." });
  }
  if (!categories.includes(category)) {
    return res.status(400).json({ message: "Välj en kategori från listan." });
  }
  next();
}

// READ – hämta kategorier, alla spel eller ett spel.
app.get("/api/categories", (req, res) => {
  res.json(categories);
});

// GAMMAL!
// app.get("/api/games", (req, res) => {
//   res.json(games);
// });

// Nu inkluderas Sortering och filtrering!
app.get("/api/games", (req, res) => {
  const title = String(req.query.title ?? "")
    .trim()
    .toLowerCase();
  const sort = req.query.sort;

  const result = games.filter((game) =>
    game.title.toLowerCase().includes(title),
  );

  if (sort === "asc") {
    result.sort((a, b) => a.title.localeCompare(b.title, "sv"));
  } else if (sort === "desc") {
    result.sort((a, b) => b.title.localeCompare(a.title, "sv"));
  }

  res.json(result);
});

app.get("/api/games/:id", (req, res) => {
  const game = games.find((game) => game.id === Number(req.params.id));
  if (!game) return res.status(404).json({ message: "Spelet hittades inte." });
  res.json(game);
});

// CREATE – servern skapar ett nytt id.
app.post("/api/games", validateGame, (req, res) => {
  const game = {
    id: nextId++,
    title: req.body.title.trim(),
    category: req.body.category,
  };
  games.push(game);
  res.status(201).json(game);
});

// UPDATE – behåll spelets id och ersätt övriga värden.
app.put("/api/games/:id", validateGame, (req, res) => {
  const game = games.find((game) => game.id === Number(req.params.id));
  if (!game) return res.status(404).json({ message: "Spelet hittades inte." });
  game.title = req.body.title.trim();
  game.category = req.body.category;
  res.json(game);
});

// DELETE – ta bort ett spel och skicka ett tomt svar.
app.delete("/api/games/:id", (req, res) => {
  const index = games.findIndex((game) => game.id === Number(req.params.id));
  if (index === -1)
    return res.status(404).json({ message: "Spelet hittades inte." });
  games.splice(index, 1);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log("API kör på http://localhost:3000/api/games");
});
