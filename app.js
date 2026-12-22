const PREFS_KEY = "buget_mancare_prefs_v1";

let appData = null;
let ingById = {};
let cuisineById = {};
let lastShoppingText = "";

function normalizeText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatLei(val) {
  return `${(Math.round(val * 100) / 100).toFixed(2).replace(".", ",")} lei`;
}

function formatQty(qty, unit) {
  const rounded = Math.round(qty * 10) / 10;
  return `${rounded} ${unit}`;
}

function showError(msg) {
  const box = document.getElementById("errorBox");
  box.textContent = msg;
  box.hidden = false;
}

function hideError() {
  const box = document.getElementById("errorBox");
  box.hidden = true;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignoră dacă browserul blochează stocarea locală
  }
}

function parseExclusions(text) {
  return text
    .split(/[,;\n]+/)
    .map(normalizeText)
    .filter(Boolean);
}

function ingredientMatchesExclusion(ing, exclusions) {
  const haystack = [ing.id, ing.name, ...(ing.tags || [])].map(normalizeText);
  return exclusions.some((term) => haystack.some((h) => h.includes(term)));
}

function computeRecipeStats(recipe, priority) {
  let protein = 0;
  let fiber = 0;
  for (const item of recipe.ingredients) {
    const ing = ingById[item.id];
    if (!ing) continue;
    const factor = ing.unit === "buc" ? item.qty : item.qty / 100;
    protein += (ing.protein || 0) * factor;
    fiber += (ing.fiber || 0) * factor;
  }
  const servings = recipe.servings || 1;
  const proteinPerServing = protein / servings;
  const fiberPerServing = fiber / servings;

  let score = 0;
  if (priority === "proteine") {
    score = proteinPerServing * 1.5 + fiberPerServing * 0.2;
  } else if (priority === "fibre") {
    score = fiberPerServing * 3.0 + proteinPerServing * 0.2;
  } else {
    score = proteinPerServing * 1.0 + fiberPerServing * 1.5;
  }

  return {
    protein,
    fiber,
    proteinPerServing,
    fiberPerServing,
    score
  };
}

function calcBasket(extraRecipes, baseCounts, storeId) {
  const counts = { ...baseCounts };
  for (const r of extraRecipes) {
    for (const item of r.ingredients) {
      counts[item.id] = (counts[item.id] || 0) + item.qty;
    }
  }
  let totalCost = 0;
  for (const [id, qty] of Object.entries(counts)) {
    const ing = ingById[id];
    if (!ing) continue;
    const packs = Math.ceil(qty / ing.packSize);
    const price = ing.prices?.[storeId] ?? 0;
    totalCost += packs * price;
  }
  return { counts, totalCost };
}

function runPlanner(prefs) {
  const budget = Number(prefs.budget);
  if (!Number.isFinite(budget) || budget <= 0) {
    return { error: "Introdu un buget valid în lei (mai mare decât 0)." };
  }
  if (!prefs.cuisines.length) {
    return { error: "Bifează cel puțin un tip de bucătărie." };
  }

  const exclusions = parseExclusions(prefs.exclusions);
  const candidates = appData.recipes
    .filter((r) => prefs.cuisines.includes(r.cuisine))
    .filter((r) =>
      r.ingredients.every((item) => {
        const ing = ingById[item.id];
        return ing && !ingredientMatchesExclusion(ing, exclusions);
      })
    )
    .map((r) => ({
      ...r,
      stats: computeRecipeStats(r, prefs.priority)
    }));

  if (!candidates.length) {
    return {
      emptyReason:
        "Nicio rețetă nu rămâne disponibilă după filtre. Încearcă să bifezi mai multe bucătării sau să scurtezi lista de excluderi."
    };
  }

  let currentCounts = {};
  let currentCost = 0;
  const selected = [];
  const remaining = [...candidates];

  while (remaining.length > 0) {
    let bestIdx = -1;
    let bestValue = -1;
    let bestCounts = null;
    let bestCost = 0;

    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      const { counts, totalCost } = calcBasket([cand], currentCounts, prefs.storeId);
      if (totalCost > budget + 0.001) continue;

      const marginalCost = Math.max(0, totalCost - currentCost);
      const value = cand.stats.score / (marginalCost + 5);

      if (value > bestValue) {
        bestValue = value;
        bestIdx = i;
        bestCounts = counts;
        bestCost = totalCost;
      }
    }

    if (bestIdx === -1) break;
    selected.push(remaining[bestIdx]);
    remaining.splice(bestIdx, 1);
    currentCounts = bestCounts;
    currentCost = bestCost;
  }

  if (!selected.length) {
    const minCost = Math.min(
      ...candidates.map((c) => calcBasket([c], {}, prefs.storeId).totalCost)
    );
    return {
      emptyReason: `Bugetul de ${formatLei(budget)} este prea mic pentru pachetele întregi necesare. Cea mai ieftină rețetă potrivită costă estimativ ${formatLei(minCost)}.`
    };
  }

  const shoppingList = Object.entries(currentCounts)
    .map(([id, neededQty]) => {
      const ing = ingById[id];
      const packs = Math.ceil(neededQty / ing.packSize);
      const unitPrice = ing.prices?.[prefs.storeId] ?? 0;
      const subtotal = packs * unitPrice;
      return {
        id,
        name: ing.name,
        unit: ing.unit,
        neededQty,
        packSize: ing.packSize,
        packs,
        subtotal
      };
    })
    .sort((a, b) => b.subtotal - a.subtotal);

  return {
    selected,
    shoppingList,
    totalCost: currentCost,
    budget,
    remainingBudget: Math.max(0, budget - currentCost),
    storeName: appData.stores.find((s) => s.id === prefs.storeId)?.name || prefs.storeId
  };
}

function renderResults(result) {
  const container = document.getElementById("results");

  if (result.error) {
    container.innerHTML = `<div class="card notice">${escapeHtml(result.error)}</div>`;
    return;
  }
  if (result.emptyReason) {
    container.innerHTML = `<div class="card notice">${escapeHtml(result.emptyReason)}</div>`;
    return;
  }

  const totalServings = result.selected.reduce((s, r) => s + (r.servings || 1), 0);

  const linesForCopy = [
    `Listă cumpărături (${result.storeName}) — ${formatLei(result.totalCost)}`,
    ...result.shoppingList.map(
      (i) =>
        `- ${i.name}: ${i.packs} × ${formatQty(i.packSize, i.unit)} (folosești ${formatQty(i.neededQty, i.unit)}) — ${formatLei(i.subtotal)}`
    ),
    "",
    "Rețete alese:",
    ...result.selected.map((r) => `- ${r.name}`)
  ];
  lastShoppingText = linesForCopy.join("\n");

  const shoppingHtml = result.shoppingList
    .map(
      (i) => `
      <li class="shop-item">
        <div>
          <strong>${escapeHtml(i.name)}</strong>
          <div class="muted">${i.packs} × ${formatQty(i.packSize, i.unit)} · folosești ${formatQty(i.neededQty, i.unit)}</div>
        </div>
        <span class="price">${formatLei(i.subtotal)}</span>
      </li>`
    )
    .join("");

  const recipesHtml = result.selected
    .map((r) => {
      const cuisineLabel = cuisineById[r.cuisine]?.name || r.cuisine;
      const ingList = r.ingredients
        .map((item) => {
          const ing = ingById[item.id];
          return ing ? `${escapeHtml(ing.name)} (${formatQty(item.qty, ing.unit)})` : "";
        })
        .filter(Boolean)
        .join(", ");
      const stepsHtml = r.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join("");

      return `
      <details class="recipe-card">
        <summary>
          <div class="recipe-head">
            <span class="recipe-title">${escapeHtml(r.name)}</span>
            <span class="badge">${escapeHtml(cuisineLabel)}</span>
          </div>
          <div class="muted">
            ${r.servings} ${r.servings === 1 ? "porție" : "porții"} · ${r.timeMin} min · ~${Math.round(r.stats.proteinPerServing)}g prot / ~${Math.round(r.stats.fiberPerServing)}g fibre per porție
          </div>
        </summary>
        <div class="recipe-body">
          <p><strong>Ingrediente:</strong> ${ingList}</p>
          <ol>${stepsHtml}</ol>
        </div>
      </details>`;
    })
    .join("");

  container.innerHTML = `
    <div class="card summary-grid">
      <div>
        <div class="label">Total estimat (${escapeHtml(result.storeName)})</div>
        <div class="big-val">${formatLei(result.totalCost)}</div>
      </div>
      <div>
        <div class="label">Rămas din buget</div>
        <div class="big-val accent">${formatLei(result.remainingBudget)}</div>
      </div>
      <div>
        <div class="label">Rețete / porții</div>
        <div class="big-val">${result.selected.length} / ${totalServings}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2>Listă de cumpărături</h2>
        <button type="button" id="copyListBtn" class="btn-secondary">Copiază</button>
      </div>
      <ul class="shop-list">${shoppingHtml}</ul>
      <p class="muted footnote">Prețurile sunt estimate pe pachete întregi; ingredientele comune sunt refolosite între rețete.</p>
    </div>

    <div class="card">
      <h2>Rețete propuse</h2>
      <div class="recipes-wrap">${recipesHtml}</div>
    </div>
  `;

  document.getElementById("copyListBtn")?.addEventListener("click", copyShoppingList);
}

function copyShoppingList() {
  const btn = document.getElementById("copyListBtn");
  const done = () => {
    if (!btn) return;
    btn.textContent = "Copiat!";
    setTimeout(() => {
      btn.textContent = "Copiază";
    }, 1500);
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(lastShoppingText)
      .then(done)
      .catch(() => fallbackCopy(done));
  } else {
    fallbackCopy(done);
  }
}

function fallbackCopy(onDone) {
  const ta = document.createElement("textarea");
  ta.value = lastShoppingText;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    document.execCommand("copy");
    onDone();
  } catch {
    showError("Nu am putut copia automat lista în clipboard.");
  }
  document.body.removeChild(ta);
}

function populateForm(prefs) {
  const storeSelect = document.getElementById("store");
  storeSelect.innerHTML = appData.stores
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`)
    .join("");

  const cuisinesBox = document.getElementById("cuisines");
  const activeCuisines = prefs?.cuisines?.length
    ? prefs.cuisines
    : appData.cuisines.map((c) => c.id);

  cuisinesBox.innerHTML = appData.cuisines
    .map(
      (c) => `
      <label class="pill">
        <input type="checkbox" name="cuisine" value="${escapeHtml(c.id)}" ${activeCuisines.includes(c.id) ? "checked" : ""} />
        <span>${escapeHtml(c.name)}</span>
      </label>`
    )
    .join("");

  document.getElementById("budget").value = prefs?.budget ?? 150;
  storeSelect.value =
    prefs?.storeId && appData.stores.some((s) => s.id === prefs.storeId)
      ? prefs.storeId
      : appData.stores[0].id;
  document.getElementById("priority").value = prefs?.priority ?? "proteine";
  document.getElementById("exclusions").value = prefs?.exclusions ?? "";
}

function readFormPrefs() {
  const cuisines = [...document.querySelectorAll('input[name="cuisine"]:checked')].map(
    (el) => el.value
  );
  return {
    budget: document.getElementById("budget").value,
    storeId: document.getElementById("store").value,
    priority: document.getElementById("priority").value,
    exclusions: document.getElementById("exclusions").value,
    cuisines
  };
}

async function init() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  try {
    const res = await fetch("./date.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    appData = await res.json();
  } catch (err) {
    showError(
      `Nu am putut încărca date.json (${err.message}). Verifică dacă fișierul există lângă index.html și are JSON valid.`
    );
    return;
  }

  ingById = Object.fromEntries(appData.ingredients.map((i) => [i.id, i]));
  cuisineById = Object.fromEntries(appData.cuisines.map((c) => [c.id, c]));

  const saved = loadPrefs();
  populateForm(saved);

  const form = document.getElementById("plannerForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideError();
    const prefs = readFormPrefs();
    savePrefs(prefs);
    renderResults(runPlanner(prefs));
  });

  renderResults(runPlanner(readFormPrefs()));
}

init();