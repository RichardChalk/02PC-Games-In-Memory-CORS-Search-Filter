# PC-spel – CRUD och CORS

## Starta övningen

1. Installera Node.js (LTS) och tillägget Live Server i VS Code.
2. Öppna mappen PC-Games i VS Code. Öppna en ny terminal i den mappen.
3. Kör följande kommandon i tur och ordning.

   ```sh
   cd backend
   npm install
   npm start
   ```

4. Låt terminalen vara igång. Högerklicka på frontend/index.html och välj **Open with Live Server** på port 5500.
5. Öppna F12 → Network → Fetch/XHR. Ladda om sidan och prova att lägga till, ändra och ta bort ett spel. Klicka på ett anrop för att se vad webbläsaren skickar och vad API:et svarar.

Starta om API:et med Ctrl+C och sedan `npm start` för att återställa de tio spelen. Ladda om webbsidan. Spelen lagras bara i minnet.

## Följ ett anrop

Klienten i frontend/app.js använder fetch. Servern i backend/index.js tar emot anropen på http://localhost:3000 och använder paketen express och cors.

| Metod | Sökväg | Uppgift | Status vid lyckat anrop |
| --- | --- | --- | --- |
| GET | /api/categories | Hämta de fem fasta kategorierna | 200 |
| GET | /api/games | Hämta alla spel | 200 |
| GET | /api/games/1 | Hämta spelet med id 1 | 200 |
| POST | /api/games | Skapa ett spel | 201 |
| PUT | /api/games/1 | Ändra spelet med id 1 | 200 |
| DELETE | /api/games/1 | Ta bort spelet med id 1 | 204 |

Prova POST eller PUT i Postman. Välj **Body → raw → JSON** och skicka båda fälten.

```json
{ "title": "Portal", "category": "Pussel" }
```

## Testa CORS

Webbsidan körs på port 5500 och API:et på port 3000. De har därför olika ursprung. API:et tillåter webbläsaren att läsa svar från API:et när sidan öppnats via localhost eller 127.0.0.1 på port 5500.

Kommentera bort raden `app.use(cors({ origin: origins }));` i backend/index.js. Starta om API:et och ladda om webbsidan med cache avstängd i Network. Läs felet under Console. Prova samma GET i Postman, där webbläsarens CORS-regler inte gäller. Återställ raden och starta om API:et.

Om Live Server använder en annan port behöver du ändra porten i origins och starta om servern.
