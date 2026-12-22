const PREFS_KEY = "buget_mancare_prefs_v2";
const OLD_PREFS_KEY = "buget_mancare_prefs_v1";

const STORE_LOGOS = {
  lidl: `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#0050AA"/><circle cx="14" cy="14" r="10.2" fill="#FFF000" stroke="#E60A14" stroke-width="1.6"/><text x="14" y="18.3" text-anchor="middle" font-family="-apple-system,sans-serif" font-weight="900" font-size="13" fill="#0050AA">L</text><circle cx="18.8" cy="8.4" r="2" fill="#E60A14"/></svg>`,
  kaufland: `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#E10915"/><rect x="5" y="5" width="18" height="18" rx="2.5" fill="none" stroke="#fff" stroke-width="2"/><text x="14" y="18.5" text-anchor="middle" font-family="-apple-system,sans-serif" font-weight="900" font-size="13" fill="#fff">K</text></svg>`,
  carrefour: `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect x="0.75" y="0.75" width="26.5" height="26.5" rx="6.5" fill="#fff" stroke="#d5ddd9" stroke-width="1.5"/><path d="M13.2 7L5.5 14l7.7 7V7z" fill="#E30613"/><path d="M14.8 7l7.7 7-7.7 7V7z" fill="#004E9E"/><text x="14" y="18.2" text-anchor="middle" font-family="-apple-system,sans-serif" font-weight="900" font-size="11.5" fill="#fff">C</text></svg>`,
  penny: `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#CD1719"/><circle cx="20.5" cy="7.5" r="3" fill="#FFED00"/><text x="13" y="18.8" text-anchor="middle" font-family="-apple-system,sans-serif" font-weight="900" font-size="14" fill="#fff">P</text></svg>`,
  mega: `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#D32027"/><path d="M6.5 20V9l4.5 6 3-4 3 4 4.5-6v11" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="14" cy="6.2" r="1.6" fill="#FFD100"/></svg>`
};

const DEFAULT_STORE_LOGO = `<svg class="store-logo" viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#1f7a55"/><path d="M8 12h12l-1 9H9l-1-9zm3 0V9a3 3 0 0 1 6 0v3" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;

const STORE_LOGO_FILES = {
  lidl: "./logo-lidl.png.png",
  kaufland: "./logo-kaufland.png.png",
  carrefour: "./logo-carrefour.png.png",
  penny: "./logo-penny.png.png",
  mega: "./logo-mega.png.png"
};

function getStoreLogo(storeId) {
  const src = STORE_LOGO_FILES[storeId];
  const fallback = STORE_LOGOS[storeId] || DEFAULT_STORE_LOGO;
  if (!src) return fallback;
  return `<span class="store-logo-wrap">${fallback}<img class="store-logo-img" src="${escapeHtml(src)}" alt="" onload="this.classList.add('is-loaded'); if (this.previousElementSibling) this.previousElementSibling.style.display='none';" onerror="this.remove()" /></span>`;
}

let appData = null;
let ingById = {};
let storeById = {};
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
  document.getElementById("errorBox").hidden = true;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);

    const oldRaw = localStorage.getItem(OLD_PREFS_KEY);
    if (oldRaw) {
      const old = JSON.parse(oldRaw);
      return {
        budget: old.budget ?? 150,
        people: 2,
        storeIds: old.storeId ? [old.storeId] : ["lidl"],
        priority: old.priority ?? "proteine",
        exclusions: old.exclusions ?? "",
        cuisines: null
      };
    }
    return null;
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
  return String(text || "")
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
    proteinPerServing,
    fiberPerServing,
    score
  };
}

function calcBasket(candidate, baseCounts, storeIds, people, preferredStores) {
  const counts = { ...baseCounts };
  if (candidate) {
    const scale = people / (candidate.servings || 1);
    for (const item of candidate.ingredients) {
      counts[item.id] = (counts[item.id] || 0) + item.qty * scale;
    }
  }

  const lockedStores = new Set(preferredStores || []);
  const pendingTies = [];
  const assignments = {};
  let totalCost = 0;

  for (const [id, neededQty] of Object.entries(counts)) {
    const ing = ingById[id];
    if (!ing) continue;

    let minPrice = Infinity;
    for (const sid of storeIds) {
      const p = ing.prices?.[sid];
      if (p != null && p < minPrice) minPrice = p;
    }
    if (minPrice === Infinity) minPrice = 0;

    const cheapestStores = storeIds.filter((sid) => (ing.prices?.[sid] ?? Infinity) === minPrice);
    const chosenOptions = cheapestStores.length ? cheapestStores : [storeIds[0]];
    const packs = Math.ceil((neededQty - 1e-9) / ing.packSize);
    const subtotal = packs * minPrice;

    if (chosenOptions.length === 1) {
      const sid = chosenOptions[0];
      lockedStores.add(sid);
      assignments[id] = { storeId: sid, unitPrice: minPrice, packs, subtotal, neededQty };
      totalCost += subtotal;
    } else {
      pendingTies.push({ id, chosenOptions, minPrice, packs, subtotal, neededQty });
    }
  }

  for (const tie of pendingTies) {
    const sid = tie.chosenOptions.find((s) => lockedStores.has(s)) || tie.chosenOptions[0];
    lockedStores.add(sid);
    assignments[tie.id] = {
      storeId: sid,
      unitPrice: tie.minPrice,
      packs: tie.packs,
      subtotal: tie.subtotal,
      neededQty: tie.neededQty
    };
    totalCost += tie.subtotal;
  }

  return { counts, totalCost, assignments, usedStores: lockedStores };
}

function runPlanner(prefs) {
  const budget = Number(prefs.budget);
  const people = Math.floor(Number(prefs.people));

  if (!Number.isFinite(budget) || budget <= 0) {
    return { error: "Introdu un buget valid în lei (mai mare decât 0)." };
  }
  if (!Number.isFinite(people) || people < 1) {
    return { error: "Numărul de persoane trebuie să fie cel puțin 1." };
  }
  if (!prefs.storeIds.length) {
    return { error: "Bifează cel puțin un magazin." };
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
  let currentAssignments = {};
  let activeStores = new Set();
  const selected = [];
  const remaining = [...candidates];

  while (remaining.length > 0) {
    let bestIdx = -1;
    let bestValue = -1;
    let bestStep = null;

    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      const step = calcBasket(cand, currentCounts, prefs.storeIds, people, activeStores);
      if (step.totalCost > budget + 0.001) continue;

      const marginalCost = Math.max(0, step.totalCost - currentCost);
      const value = cand.stats.score / (marginalCost + 5);

      if (value > bestValue) {
        bestValue = value;
        bestIdx = i;
        bestStep = step;
      }
    }

    if (bestIdx === -1) break;
    selected.push(remaining[bestIdx]);
    remaining.splice(bestIdx, 1);
    currentCounts = bestStep.counts;
    currentCost = bestStep.totalCost;
    currentAssignments = bestStep.assignments;
    activeStores = bestStep.usedStores;
  }

  if (!selected.length) {
    const minCost = Math.min(
      ...candidates.map((c) => calcBasket(c, {}, prefs.storeIds, people, new Set()).totalCost)
    );
    return {
      emptyReason: `Bugetul de ${formatLei(budget)} este prea mic pentru ${people} ${people === 1 ? "persoană" : "persoane"} (luând în calcul pachetele întregi). Cea mai ieftină rețetă potrivită costă estimativ ${formatLei(minCost)}.`
    };
  }

  const groupsMap = new Map();
  for (const [id, info] of Object.entries(currentAssignments)) {
    const ing = ingById[id];
    if (!groupsMap.has(info.storeId)) {
      groupsMap.set(info.storeId, {
        storeId: info.storeId,
        storeName: storeById[info.storeId]?.name || info.storeId,
        subtotal: 0,
        items: []
      });
    }
    const group = groupsMap.get(info.storeId);
    group.subtotal += info.subtotal;
    group.items.push({
      id,
      name: ing.name,
      unit: ing.unit,
      neededQty: info.neededQty,
      packSize: ing.packSize,
      packs: info.packs,
      subtotal: info.subtotal
    });
  }

  const storeGroups = [...groupsMap.values()]
    .map((g) => ({
      ...g,
      items: g.items.sort((a, b) => b.subtotal - a.subtotal)
    }))
    .sort((a, b) => b.subtotal - a.subtotal);

  return {
    selected,
    storeGroups,
    totalCost: currentCost,
    budget,
    people,
    costPerPerson: currentCost / people,
    remainingBudget: Math.max(0, budget - currentCost),
    multiStoreSelected: prefs.storeIds.length > 1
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

  const persLabel = result.people === 1 ? "1 pers." : `${result.people} pers.`;
  const totalPortions = result.selected.length * result.people;

  const linesForCopy = [
    `Listă cumpărături (${persLabel}) — Total estimat: ${formatLei(result.totalCost)} (${formatLei(result.costPerPerson)}/pers.)`
  ];
  for (const g of result.storeGroups) {
    linesForCopy.push("", `🛒 ${g.storeName} (${formatLei(g.subtotal)})`);
    for (const i of g.items) {
      linesForCopy.push(
        `- ${i.name}: ${i.packs} × ${formatQty(i.packSize, i.unit)} (folosești ${formatQty(i.neededQty, i.unit)}) — ${formatLei(i.subtotal)}`
      );
    }
  }
  linesForCopy.push("", `Rețete alese (${persLabel} / rețetă):`);
  for (const r of result.selected) {
    linesForCopy.push(`- ${r.name}`);
  }
  lastShoppingText = linesForCopy.join("\n");

  const groupsHtml = result.storeGroups
    .map(
      (g) => `
      <div class="store-group">
        <div class="store-group-head">
          <div class="store-name-wrap">
            ${getStoreLogo(g.storeId)}
            <span>${escapeHtml(g.storeName)}</span>
          </div>
          <span class="store-subtotal">${formatLei(g.subtotal)}</span>
        </div>
        <ul class="shop-list">
          ${g.items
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
            .join("")}
        </ul>
      </div>`
    )
    .join("");

  const recipesHtml = result.selected
    .map((r) => {
      const cuisineLabel = cuisineById[r.cuisine]?.name || r.cuisine;
      const scale = result.people / (r.servings || 1);
      const ingList = r.ingredients
        .map((item) => {
          const ing = ingById[item.id];
          return ing ? `${escapeHtml(ing.name)} (${formatQty(item.qty * scale, ing.unit)})` : "";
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
            ${result.people} ${result.people === 1 ? "porție" : "porții"} · ${r.timeMin} min · ~${Math.round(r.stats.proteinPerServing)}g prot / ~${Math.round(r.stats.fiberPerServing)}g fibre per pers.
          </div>
        </summary>
        <div class="recipe-body">
          <p><strong>Ingrediente (${persLabel}):</strong> ${ingList}</p>
          <ol>${stepsHtml}</ol>
        </div>
      </details>`;
    })
    .join("");

  const storeCountText =
    result.storeGroups.length === 1
      ? result.storeGroups[0].storeName
      : `${result.storeGroups.length} magazine`;

  container.innerHTML = `
    <div class="card summary-grid">
      <div>
        <div class="label">Total estimat (${escapeHtml(storeCountText)})</div>
        <div class="big-val">${formatLei(result.totalCost)}</div>
      </div>
      <div>
        <div class="label">Rămas din buget</div>
        <div class="big-val accent">${formatLei(result.remainingBudget)}</div>
      </div>
      <div>
        <div class="label">Cost per persoană</div>
        <div class="big-val">${formatLei(result.costPerPerson)}</div>
      </div>
      <div>
        <div class="label">Rețete / porții totale</div>
        <div class="big-val">${result.selected.length} / ${totalPortions}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2>Listă de cumpărături</h2>
        <button type="button" id="copyListBtn" class="btn-secondary">Copiază</button>
      </div>
      ${groupsHtml}
      <p class="muted footnote">${
        result.multiStoreSelected
          ? "Fiecare produs este alocat automat magazinului cu prețul cel mai mic dintre cele bifate."
          : "Prețurile sunt estimate pe pachete întregi; ingredientele comune sunt refolosite între rețete."
      }</p>
    </div>

    <div class="card">
      <h2>Rețete propuse (${persLabel})</h2>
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
  const storesBox = document.getElementById("stores");
  const activeStores = prefs?.storeIds?.length
    ? prefs.storeIds.filter((id) => storeById[id])
    : [appData.stores[0].id];
  const fallbackStores = activeStores.length ? activeStores : [appData.stores[0].id];

  storesBox.innerHTML = appData.stores
    .map(
      (s) => `
      <label class="pill store-pill">
        <input type="checkbox" name="store" value="${escapeHtml(s.id)}" ${fallbackStores.includes(s.id) ? "checked" : ""} />
        <span>${getStoreLogo(s.id)}${escapeHtml(s.name)}</span>
      </label>`
    )
    .join("");

  const cuisinesBox = document.getElementById("cuisines");
  const activeCuisines = prefs?.cuisines?.length
    ? prefs.cuisines.filter((id) => cuisineById[id])
    : appData.cuisines.map((c) => c.id);
  const fallbackCuisines = activeCuisines.length
    ? activeCuisines
    : appData.cuisines.map((c) => c.id);

  cuisinesBox.innerHTML = appData.cuisines
    .map(
      (c) => `
      <label class="pill">
        <input type="checkbox" name="cuisine" value="${escapeHtml(c.id)}" ${fallbackCuisines.includes(c.id) ? "checked" : ""} />
        <span>${escapeHtml(c.name)}</span>
      </label>`
    )
    .join("");

  document.getElementById("budget").value = prefs?.budget ?? 150;
  document.getElementById("people").value = prefs?.people ?? 2;
  document.getElementById("priority").value = prefs?.priority ?? "proteine";
  document.getElementById("exclusions").value = prefs?.exclusions ?? "";
}

function readFormPrefs() {
  const storeIds = [...document.querySelectorAll('input[name="store"]:checked')].map(
    (el) => el.value
  );
  const cuisines = [...document.querySelectorAll('input[name="cuisine"]:checked')].map(
    (el) => el.value
  );
  return {
    budget: document.getElementById("budget").value,
    people: document.getElementById("people").value,
    storeIds,
    priority: document.getElementById("priority").value,
    exclusions: document.getElementById("exclusions").value,
    cuisines
  };
}

function wireBulkToggles() {
  document.getElementById("toggleAllStoresBtn")?.addEventListener("click", () => {
    const boxes = [...document.querySelectorAll('input[name="store"]')];
    const allChecked = boxes.every((b) => b.checked);
    boxes.forEach((b, idx) => {
      b.checked = allChecked ? idx === 0 : true;
    });
  });

  document.getElementById("toggleAllCuisinesBtn")?.addEventListener("click", () => {
    const boxes = [...document.querySelectorAll('input[name="cuisine"]')];
    const allChecked = boxes.every((b) => b.checked);
    boxes.forEach((b) => {
      b.checked = !allChecked;
    });
  });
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
  storeById = Object.fromEntries(appData.stores.map((s) => [s.id, s]));
  cuisineById = Object.fromEntries(appData.cuisines.map((c) => [c.id, c]));

  const saved = loadPrefs();
  populateForm(saved);
  wireBulkToggles();

  document.getElementById("plannerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    hideError();
    const prefs = readFormPrefs();
    savePrefs(prefs);
    renderResults(runPlanner(prefs));
  });

  renderResults(runPlanner(readFormPrefs()));
}

init();
