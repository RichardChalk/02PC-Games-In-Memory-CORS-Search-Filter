const apiUrl = "http://localhost:3000/api";
const form = document.querySelector("form");
const titleInput = document.querySelector("#title");
const categorySelect = document.querySelector("#category");
const saveButton = document.querySelector("#save");
const cancelButton = document.querySelector("#cancel");
const statusText = document.querySelector("#status");
const tableBody = document.querySelector("tbody");

// Nya variable till Sök och filter
const filterForm = document.querySelector("#filterForm");
const filterTitle = document.querySelector("#filterTitle");
const clearFilter = document.querySelector("#clearFilter");
const sortTitle = document.querySelector("#sortTitle");
const count = document.querySelector("#count");

let searchText = "";
let sortOrder = "";

let editingId = null;

// Alla anrop kontrollerar statuskoden innan vi använder svaret.
async function request(path, options) {
  const response = await fetch(apiUrl + path, options);
  if (response.status === 204) return; // DELETE saknar svarskropp.
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

function showError(error) {
  console.error(error);
  statusText.textContent =
    error instanceof TypeError
      ? "Kunde inte nå API:et. Kontrollera servern, portarna och CORS."
      : error.message;
}

// GET – fyll rullistan med kategorier från API:et.
async function loadCategories() {
  const categories = await request("/categories");
  for (const category of categories) {
    categorySelect.add(new Option(category, category));
  }
}

// GET – skapa en tabellrad för varje spel.
async function loadGames() {
  // Gammal
  // const games = await request("/games");

  // Ny
  // Inklduera parametrar till Sök och Filter
  const params = new URLSearchParams();
  params.set("title", searchText);
  params.set("sort", sortOrder);

  const games = await request("/games?" + params.toString());
  count.textContent = "Antal spel: " + games.length;

  tableBody.replaceChildren();

  for (const game of games) {
    const row = tableBody.insertRow();
    row.insertCell().textContent = game.id;
    row.insertCell().textContent = game.title;
    row.insertCell().textContent = game.category;

    const editButton = document.createElement("button");
    editButton.textContent = "Ändra";
    editButton.onclick = () => editGame(game);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Ta bort";
    deleteButton.onclick = () => deleteGame(game);

    row.insertCell().append(editButton, deleteButton);
  }
}

function editGame(game) {
  editingId = game.id;
  titleInput.value = game.title;
  categorySelect.value = game.category;
  saveButton.textContent = "Spara ändringar";
  cancelButton.hidden = false;
  statusText.textContent = "Redigerar spel med ID " + editingId;
  titleInput.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  saveButton.textContent = "Lägg till";
  cancelButton.hidden = true;
  statusText.textContent = "";
}

cancelButton.onclick = resetForm;

// POST skapar ett nytt spel. PUT uppdaterar det valda spelet.
form.onsubmit = async (event) => {
  event.preventDefault();
  const game = { title: titleInput.value, category: categorySelect.value };
  const isNew = editingId === null;
  const path = isNew ? "/games" : "/games/" + editingId;

  try {
    await request(path, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(game),
    });
    resetForm();
    await loadGames();
    statusText.textContent = isNew
      ? "Spelet lades till."
      : "Spelet uppdaterades.";
  } catch (error) {
    showError(error);
  }
};

// DELETE – be om bekräftelse innan vi skickar anropet.
async function deleteGame(game) {
  if (!confirm("Vill du ta bort " + game.title + "?")) return;
  try {
    await request("/games/" + game.id, { method: "DELETE" });
    if (editingId === game.id) resetForm();
    await loadGames();
    statusText.textContent = "Spelet togs bort.";
  } catch (error) {
    showError(error);
  }
}

// Koden hämtar söktexten, filtrerar spelen via API:et
// och uppdaterar tabellen utan att ladda om sidan.
filterForm.onsubmit = (event) => {
  event.preventDefault();
  searchText = filterTitle.value.trim();
  loadGames().catch(showError);
};

// Lyssnar efter en sortering i HTML
sortTitle.onclick = () => {
  if (sortOrder === "asc") {
    sortOrder = "desc";
    sortTitle.textContent = "Titel ↓";
    sortTitle.parentElement.setAttribute("aria-sort", "descending");
  } else {
    sortOrder = "asc";
    sortTitle.textContent = "Titel ↑";
    sortTitle.parentElement.setAttribute("aria-sort", "ascending");
  }
  loadGames().catch(showError);
};

// Lyssnar efter en filtrering i HTML
clearFilter.onclick = () => {
  filterTitle.value = "";
  searchText = "";
  sortOrder = "";
  sortTitle.textContent = "Titel ↕";
  sortTitle.parentElement.setAttribute("aria-sort", "none");
  loadGames().catch(showError);
};

loadCategories().catch(showError);
loadGames().catch(showError);
