const PREFS_KEY = "buget_mancare_prefs_v4";
const V3_PREFS_KEY = "buget_mancare_prefs_v3";
const V2_PREFS_KEY = "buget_mancare_prefs_v2";
const OLD_PREFS_KEY = "buget_mancare_prefs_v1";
const PRICE_OVERRIDES_KEY = "buget_mancare_price_overrides_v1";

const RO_MONTHS = ["ian.", "feb.", "mar.", "apr.", "mai", "iun.", "iul.", "aug.", "sep.", "oct.", "nov.", "dec."];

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

const MODE_META = {
  economic: {
    label: "Economie maximă · limită nutrienți",
    cls: "mode-economic",
    desc: "Buget strâns: prioritate pe sațietate și cost minim per porție. Se aleg ingrediente de bază (cartofi, orez, paste, fasole, linte, varză, mălai, ouă) și rețetele se repetă între zile ca să nu arunci bani pe pachete nefolosite; sursele mai scumpe (pește, vită, brânzeturi maturate) sunt substituite."
  },
  mediu: {
    label: "Buget mediu · echilibrat",
    cls: "mode-mediu",
    desc: "Combină surse accesibile de proteine (pui, ouă, leguminoase) cu cereale și legume, menținând varietate bună la un cost controlat."
  },
  complet: {
    label: "Buget confort · nutrienți completi",
    cls: "mode-complet",
    desc: "Bugetul permite ingrediente variate și surse mai complete de nutrienți (pește, vită, mozzarella, parmezan, avocado), cu repetare minimă între zile."
  }
};

const NUTRITION_LABELS = {
  proteine: "Mai multe proteine",
  fibre: "Mai multe fibre",
  echilibrat: "Echilibrat (proteine + fibre)"
};

const TIER_LABELS = {
  economic: "Economic",
  mediu: "Echilibrat",
  complet: "Complet"
};

const CATEGORY_META = {
  legume_fructe: { name: "Legume & fructe", order: 1 },
  lactate: { name: "Lactate & ouă", order: 2 },
  carne: { name: "Carne", order: 3 },
  peste: { name: "Pește", order: 4 },
  vegetal: { name: "Alternative vegetale", order: 5 },
  panificatie: { name: "Panificație", order: 6 },
  cereale: { name: "Cereale, paste & leguminoase", order: 7 },
  conserve: { name: "Conserve & borcane", order: 8 },
  congelate: { name: "Congelate", order: 9 },
  ulei_sosuri: { name: "Ulei, sosuri & semințe", order: 10 },
  condimente: { name: "Condimente", order: 11 },
  altele: { name: "Altele", order: 99 }
};

const CATEGORY_BY_ID = {
  piept_pui: "carne",
  pulpe_pui: "carne",
  muschi_porc: "carne",
  carne_vita: "carne",
  file_peste_alb: "peste",
  somon: "peste",
  ton_conserva: "peste",
  oua: "lactate",
  iaurt_grecesc: "lactate",
  telemea: "lactate",
  mozzarella: "lactate",
  parmezan: "lactate",
  smantana_gatit: "lactate",
  tofu: "vegetal",
  cartofi: "legume_fructe",
  ciuperci: "legume_fructe",
  morcov: "legume_fructe",
  ardei: "legume_fructe",
  ceapa: "legume_fructe",
  rosii: "legume_fructe",
  castravete: "legume_fructe",
  varza: "legume_fructe",
  broccoli: "legume_fructe",
  dovlecel: "legume_fructe",
  salata_verde: "legume_fructe",
  usturoi: "legume_fructe",
  avocado: "legume_fructe",
  lamaie: "legume_fructe",
  mere: "legume_fructe",
  mazare: "congelate",
  fructe_padure: "congelate",
  paine: "panificatie",
  lipie: "panificatie",
  orez: "cereale",
  orez_risotto: "cereale",
  ovaz: "cereale",
  paste: "cereale",
  malai: "cereale",
  linte: "cereale",
  naut: "conserve",
  fasole_rosie: "conserve",
  porumb: "conserve",
  masline: "conserve",
  bulion: "conserve",
  lapte_cocos: "conserve",
  ulei_masline: "ulei_sosuri",
  ulei_fs: "ulei_sosuri",
  sos_soia: "ulei_sosuri",
  mustar: "ulei_sosuri",
  tahini: "ulei_sosuri",
  chia: "ulei_sosuri",
  boia_dulce: "condimente",
  oregano: "condimente",
  busuioc_uscat: "condimente",
  curry: "condimente"
};

let appData = null;
let ingById = {};
let storeById = {};
let cuisineById = {};
let priceOverrides = {};
let lastShoppingText = "";
let lastFeedback = "";
let resetAllTimer = null;
const collapsedCatKeys = new Set();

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

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDateRo(iso) {
  if (!iso || typeof iso !== "string") return "";
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return iso;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11) return iso;
  return `${d} ${RO_MONTHS[m]} ${y}`;
}

function showError(msg) {
  const box = document.getElementById("errorBox");
  box.textContent = msg;
  box.hidden = false;
}

function hideError() {
  document.getElementById("errorBox").hidden = true;
}

function loadPriceOverrides() {
  try {
    const raw = localStorage.getItem(PRICE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function savePriceOverrides() {
  try {
    localStorage.setItem(PRICE_OVERRIDES_KEY, JSON.stringify(priceOverrides));
  } catch {
    // Ignoră dacă browserul blochează stocarea locală
  }
}

function getPriceOverrideMeta(ingId, storeId) {
  const entry = priceOverrides?.[ingId]?.[storeId];
  if (!entry || typeof entry !== "object") return null;
  const num = Number(entry.price);
  if (!Number.isFinite(num) || num <= 0) return null;
  return { price: num, updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "" };
}

function getEffectivePrice(ing, storeId) {
  if (!ing) return null;
  const override = getPriceOverrideMeta(ing.id, storeId);
  if (override) return override.price;
  const base = ing.prices?.[storeId];
  return base != null && Number.isFinite(Number(base)) ? Number(base) : null;
}

function getOverrideStats() {
  let count = 0;
  let latestDate = "";
  for (const storeMap of Object.values(priceOverrides || {})) {
    if (!storeMap || typeof storeMap !== "object") continue;
    for (const entry of Object.values(storeMap)) {
      const num = Number(entry?.price);
      if (!Number.isFinite(num) || num <= 0) continue;
      count++;
      if (typeof entry.updatedAt === "string" && entry.updatedAt > latestDate) {
        latestDate = entry.updatedAt;
      }
    }
  }
  return { count, latestDate };
}

function buildBasePriceStatusText(storeIds) {
  const dates =
    appData?.pricesUpdatedAt && typeof appData.pricesUpdatedAt === "object"
      ? appData.pricesUpdatedAt
      : {};
  const parts = (storeIds || []).map((sid) => {
    const name = storeById[sid]?.name || sid;
    const iso = dates[sid];
    return iso ? `${name}: ${formatDateRo(iso)}` : `${name}: estimativ`;
  });
  return parts.length ? parts.join(" · ") : "estimativ";
}

function parsePriceInput(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/\s+/g, "")
    .replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0 || num > 10000) return null;
  const rounded = Math.round(num * 100) / 100;
  return rounded > 0 ? rounded : null;
}

function getIngredientCategory(ing) {
  if (!ing) return "altele";
  if (ing.category && CATEGORY_META[ing.category]) return ing.category;
  if (CATEGORY_BY_ID[ing.id]) return CATEGORY_BY_ID[ing.id];

  const tags = (ing.tags || []).map(normalizeText);
  if (tags.includes("condimente")) return "condimente";
  if (tags.includes("peste")) return "peste";
  if (tags.includes("carne")) return "carne";
  if (tags.includes("lactate") || tags.includes("oua")) return "lactate";
  if (tags.includes("soia") && !tags.includes("gluten")) return "vegetal";
  if (tags.includes("conserva")) return "conserve";
  if (tags.includes("paine")) return "panificatie";
  if (tags.includes("ulei") || tags.includes("sos") || tags.includes("seminte")) return "ulei_sosuri";
  if (tags.includes("cereale") || tags.includes("leguminoase")) return "cereale";
  if (tags.includes("legume") || tags.includes("fructe")) return "legume_fructe";
  return "altele";
}

function groupItemsByCategory(items) {
  const catMap = new Map();
  for (const item of items) {
    const catId = getIngredientCategory(ingById[item.id]);
    if (!catMap.has(catId)) {
      const meta = CATEGORY_META[catId] || CATEGORY_META.altele;
      catMap.set(catId, {
        id: catId,
        name: meta.name,
        order: meta.order,
        subtotal: 0,
        items: []
      });
    }
    const cat = catMap.get(catId);
    cat.subtotal += item.subtotal;
    cat.items.push(item);
  }

  return [...catMap.values()]
    .map((c) => ({
      ...c,
      items: c.items.sort((a, b) => b.subtotal - a.subtotal)
    }))
    .sort((a, b) => a.order - b.order);
}

function getStoreLogo(storeId) {
  const src = STORE_LOGO_FILES[storeId];
  const fallback = STORE_LOGOS[storeId] || DEFAULT_STORE_LOGO;
  if (!src) return fallback;
  return `<span class="store-logo-wrap">${fallback}<img class="store-logo-img" src="${escapeHtml(src)}" alt="" loading="eager" onload="this.classList.add('is-loaded'); if (this.previousElementSibling) this.previousElementSibling.style.display='none';" onerror="this.remove()" /></span>`;
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);

    const v3Raw = localStorage.getItem(V3_PREFS_KEY);
    if (v3Raw) {
      const v3 = JSON.parse(v3Raw);
      const validGoals = ["proteine", "fibre", "echilibrat"];
      return {
        budget: v3.budget ?? 150,
        people: v3.people ?? 2,
        days: v3.days ?? 3,
        mealsPerDay: v3.mealsPerDay ?? 2,
        budgetMode: v3.priority === "pret" ? "economic" : "auto",
        nutritionGoal: validGoals.includes(v3.priority) ? v3.priority : "proteine",
        storeIds: v3.storeIds ?? ["lidl"],
        exclusions: v3.exclusions ?? "",
        cuisines: v3.cuisines ?? null
      };
    }

    const v2Raw = localStorage.getItem(V2_PREFS_KEY);
    if (v2Raw) {
      const v2 = JSON.parse(v2Raw);
      const validGoals = ["proteine", "fibre", "echilibrat"];
      return {
        budget: v2.budget ?? 150,
        people: v2.people ?? 2,
        days: 3,
        mealsPerDay: 2,
        budgetMode: "auto",
        nutritionGoal: validGoals.includes(v2.priority) ? v2.priority : "proteine",
        storeIds: v2.storeIds ?? ["lidl"],
        exclusions: v2.exclusions ?? "",
        cuisines: v2.cuisines ?? null
      };
    }

    const oldRaw = localStorage.getItem(OLD_PREFS_KEY);
    if (oldRaw) {
      const old = JSON.parse(oldRaw);
      return {
        budget: old.budget ?? 150,
        people: 2,
        days: 3,
        mealsPerDay: 2,
        budgetMode: "auto",
        nutritionGoal: "proteine",
        storeIds: old.storeId ? [old.storeId] : ["lidl"],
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

function getSlotDefinitions(mealsPerDay) {
  if (mealsPerDay === 3) {
    return [
      { mealType: "mic_dejun", label: "Mic dejun" },
      { mealType: "principal", label: "Prânz" },
      { mealType: "principal", label: "Cină" }
    ];
  }
  if (mealsPerDay === 1) {
    return [{ mealType: "principal", label: "Masă principală" }];
  }
  return [
    { mealType: "principal", label: "Prânz" },
    { mealType: "principal", label: "Cină" }
  ];
}

function computeRecipeStats(recipe, nutritionGoal, storeIds, people) {
  let protein = 0;
  let fiber = 0;
  let estCostTotal = 0;

  for (const item of recipe.ingredients) {
    const ing = ingById[item.id];
    if (!ing) continue;
    const factor = ing.unit === "buc" ? item.qty : item.qty / 100;
    protein += (ing.protein || 0) * factor;
    fiber += (ing.fiber || 0) * factor;

    let minPrice = Infinity;
    for (const sid of storeIds) {
      const p = getEffectivePrice(ing, sid);
      if (p != null && p < minPrice) minPrice = p;
    }
    if (minPrice === Infinity) minPrice = 0;
    estCostTotal += (item.qty / ing.packSize) * minPrice;
  }

  const servings = recipe.servings || 1;
  const proteinPerServing = protein / servings;
  const fiberPerServing = fiber / servings;
  const estCostPerServing = estCostTotal / servings;
  const estCostForPeople = estCostPerServing * people;

  let score = 0;
  if (nutritionGoal === "proteine") {
    score = proteinPerServing * 1.6 + fiberPerServing * 0.25;
  } else if (nutritionGoal === "fibre") {
    score = fiberPerServing * 3.0 + proteinPerServing * 0.25;
  } else {
    score = proteinPerServing * 1.0 + fiberPerServing * 1.6;
  }

  return {
    proteinPerServing,
    fiberPerServing,
    estCostPerServing,
    estCostForPeople,
    score
  };
}

function inferTier(recipe) {
  if (recipe.tier) return recipe.tier;
  if (recipe.stats.estCostPerServing < 5.5) return "economic";
  if (recipe.stats.estCostPerServing < 10.5) return "mediu";
  return "complet";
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
      const p = getEffectivePrice(ing, sid);
      if (p != null && p < minPrice) minPrice = p;
    }
    if (minPrice === Infinity) minPrice = 0;

    const cheapestStores = storeIds.filter((sid) => {
      const p = getEffectivePrice(ing, sid);
      return p != null && Math.abs(p - minPrice) < 1e-9;
    });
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

function chooseSlotCandidate(pool, ctx) {
  const {
    currentCounts,
    currentCost,
    storeIds,
    people,
    activeStores,
    budget,
    targetCostPerMeal,
    mode,
    nutritionGoal,
    ignoreGoal,
    usageCount
  } = ctx;

  let bestCand = null;
  let bestStep = null;
  let bestValue = -1;

  for (const cand of pool) {
    const step = calcBasket(cand, currentCounts, storeIds, people, activeStores);
    if (step.totalCost > budget + 0.001) continue;

    const marginalCost = Math.max(0, step.totalCost - currentCost);
    const estCost = cand.stats.estCostForPeople;
    const timesUsed = usageCount[cand.id] || 0;
    const tier = cand.resolvedTier;

    let tierBonus = 1;
    if (mode === "economic") {
      tierBonus = tier === "economic" ? 1.55 : tier === "mediu" ? 0.85 : 0.3;
    } else if (mode === "mediu") {
      tierBonus = tier === "mediu" ? 1.2 : tier === "economic" ? 1.0 : 0.72;
    } else {
      tierBonus = tier === "complet" ? 1.3 : tier === "mediu" ? 1.08 : 0.7;
    }

    let repeatFactor = 1;
    if (timesUsed > 0) {
      if (mode === "economic") {
        repeatFactor = timesUsed === 1 ? 0.98 : timesUsed === 2 ? 0.9 : 0.76;
      } else if (mode === "mediu") {
        repeatFactor = timesUsed === 1 ? 0.65 : 0.42;
      } else {
        repeatFactor = 0.25;
      }
    }

    const estFitFactor =
      !ignoreGoal && targetCostPerMeal > 0 && estCost > targetCostPerMeal * 1.15
        ? Math.pow((targetCostPerMeal * 1.15) / (estCost + 0.01), mode === "economic" ? 2.2 : 1.1)
        : 1;

    let value = 0;
    if (ignoreGoal) {
      value = (tierBonus * repeatFactor) / (marginalCost * 0.65 + estCost * 1.0 + 0.5);
    } else if (mode === "economic") {
      let goalFactor = 1;
      if (nutritionGoal === "proteine") {
        goalFactor = 0.75 + Math.min(1.6, cand.stats.proteinPerServing * 0.032);
      } else if (nutritionGoal === "fibre") {
        goalFactor = 0.75 + Math.min(1.6, cand.stats.fiberPerServing * 0.065);
      } else {
        goalFactor =
          0.75 +
          Math.min(1.6, cand.stats.proteinPerServing * 0.018 + cand.stats.fiberPerServing * 0.035);
      }
      value =
        (goalFactor * tierBonus * repeatFactor * estFitFactor) /
        (marginalCost * 0.55 + estCost * 0.95 + 1.0);
    } else {
      const nutriScore = Math.max(1, cand.stats.score);
      const denom = marginalCost * (mode === "mediu" ? 0.75 : 0.5) + estCost * 0.6 + 3.0;
      value = (nutriScore * tierBonus * repeatFactor * estFitFactor) / denom;
    }

    if (value > bestValue) {
      bestValue = value;
      bestCand = cand;
      bestStep = step;
    }
  }

  return bestCand ? { cand: bestCand, step: bestStep } : null;
}

function buildPlanSlots({
  budget,
  people,
  targetMeals,
  mealsPerDay,
  storeIds,
  candidates,
  mode,
  nutritionGoal,
  ignoreGoal = false,
  maxRepeatsOverride
}) {
  const slotDefs = getSlotDefinitions(mealsPerDay);
  const targetCostPerMeal = targetMeals > 0 ? budget / targetMeals : budget;
  const maxRepeats =
    maxRepeatsOverride ??
    (mode === "economic"
      ? Math.max(3, Math.ceil(targetMeals / 3))
      : mode === "mediu"
      ? Math.max(2, Math.ceil(targetMeals / 4))
      : 1);

  let currentCounts = {};
  let currentCost = 0;
  let currentAssignments = {};
  let activeStores = new Set();
  const usageCount = {};
  const selectedSlots = [];

  for (let i = 0; i < targetMeals; i++) {
    const def = slotDefs[i % slotDefs.length];
    const day = Math.floor(i / mealsPerDay) + 1;

    const ctx = {
      currentCounts,
      currentCost,
      storeIds,
      people,
      activeStores,
      budget,
      targetCostPerMeal,
      mode,
      nutritionGoal,
      ignoreGoal,
      usageCount
    };

    const typedUnderCap = candidates.filter(
      (c) => (c.mealType || "principal") === def.mealType && (usageCount[c.id] || 0) < maxRepeats
    );
    const anyUnderCap = candidates.filter((c) => (usageCount[c.id] || 0) < maxRepeats);
    const typedAny = candidates.filter((c) => (c.mealType || "principal") === def.mealType);

    const pick =
      (typedUnderCap.length && chooseSlotCandidate(typedUnderCap, ctx)) ||
      (anyUnderCap.length && chooseSlotCandidate(anyUnderCap, ctx)) ||
      (typedAny.length && chooseSlotCandidate(typedAny, ctx)) ||
      chooseSlotCandidate(candidates, ctx);

    if (!pick) break;

    selectedSlots.push({
      day,
      slotLabel: def.label,
      recipe: pick.cand
    });
    usageCount[pick.cand.id] = (usageCount[pick.cand.id] || 0) + 1;
    currentCounts = pick.step.counts;
    currentCost = pick.step.totalCost;
    currentAssignments = pick.step.assignments;
    activeStores = pick.step.usedStores;
  }

  return {
    selectedSlots,
    usageCount,
    counts: currentCounts,
    totalCost: currentCost,
    assignments: currentAssignments
  };
}

function estimateMaxEconomicDays({ budget, people, mealsPerDay, storeIds, candidates }) {
  const maxDaysCap = 21;
  const maxMeals = maxDaysCap * mealsPerDay;
  const ecoRun = buildPlanSlots({
    budget,
    people,
    targetMeals: maxMeals,
    mealsPerDay,
    storeIds,
    candidates,
    mode: "economic",
    nutritionGoal: "echilibrat",
    ignoreGoal: true,
    maxRepeatsOverride: Math.max(4, Math.ceil(maxMeals / 3))
  });
  const totalMeals = ecoRun.selectedSlots.length;
  return {
    days: Math.floor(totalMeals / mealsPerDay),
    extraMeals: totalMeals % mealsPerDay,
    capped: totalMeals >= maxMeals
  };
}

function runPlanner(prefs) {
  const budget = Number(prefs.budget);
  const people = Math.floor(Number(prefs.people));
  const days = Math.floor(Number(prefs.days));
  const mealsPerDay = Math.floor(Number(prefs.mealsPerDay));
  const budgetMode = ["auto", "economic", "mediu", "complet"].includes(prefs.budgetMode)
    ? prefs.budgetMode
    : "auto";
  const nutritionGoal = ["proteine", "fibre", "echilibrat"].includes(prefs.nutritionGoal)
    ? prefs.nutritionGoal
    : "proteine";

  if (!Number.isFinite(budget) || budget <= 0) {
    return { error: "Introdu un buget valid în lei (mai mare decât 0)." };
  }
  if (!Number.isFinite(people) || people < 1) {
    return { error: "Numărul de persoane trebuie să fie cel puțin 1." };
  }
  if (!Number.isFinite(days) || days < 1 || days > 30) {
    return { error: "Numărul de zile trebuie să fie între 1 și 30." };
  }
  if (![1, 2, 3].includes(mealsPerDay)) {
    return { error: "Alege 1, 2 sau 3 mese pe zi." };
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
    .map((r) => {
      const stats = computeRecipeStats(r, nutritionGoal, prefs.storeIds, people);
      const enriched = { ...r, stats };
      enriched.resolvedTier = inferTier(enriched);
      return enriched;
    });

  if (!candidates.length) {
    return {
      emptyReason:
        "Nicio rețetă nu rămâne disponibilă după filtre. Încearcă să bifezi mai multe bucătării sau să scurtezi lista de excluderi."
    };
  }

  const targetMeals = days * mealsPerDay;
  const budgetPerPersonDay = budget / (people * days);
  const budgetPerPortion = budget / (people * targetMeals);

  const autoMode = budgetPerPortion < 7.5 ? "economic" : budgetPerPortion >= 14 ? "complet" : "mediu";
  const mode = budgetMode === "auto" ? autoMode : budgetMode;

  const plan = buildPlanSlots({
    budget,
    people,
    targetMeals,
    mealsPerDay,
    storeIds: prefs.storeIds,
    candidates,
    mode,
    nutritionGoal
  });

  const maxEco = estimateMaxEconomicDays({
    budget,
    people,
    mealsPerDay,
    storeIds: prefs.storeIds,
    candidates
  });

  if (!plan.selectedSlots.length) {
    const minCost = Math.min(
      ...candidates.map((c) => calcBasket(c, {}, prefs.storeIds, people, new Set()).totalCost)
    );
    return {
      emptyReason: `Bugetul de ${formatLei(budget)} nu acoperă nici măcar o masă completă pentru ${people} ${people === 1 ? "persoană" : "persoane"} (pachete întregi). Cea mai ieftină opțiune din bucătăriile bifate costă estimativ ${formatLei(minCost)}. Încearcă să bifezi și bucătăriile Românesc / Rapid / Mediteranean.`
    };
  }

  const coveredMeals = plan.selectedSlots.length;
  const coveredDays = Math.floor(coveredMeals / mealsPerDay);
  const coveredExtraMeals = coveredMeals % mealsPerDay;
  const effectiveDaysForAvg = coveredMeals / mealsPerDay;

  const avgProteinPerDay =
    plan.selectedSlots.reduce((sum, s) => sum + s.recipe.stats.proteinPerServing, 0) /
    Math.max(0.01, effectiveDaysForAvg);
  const avgFiberPerDay =
    plan.selectedSlots.reduce((sum, s) => sum + s.recipe.stats.fiberPerServing, 0) /
    Math.max(0.01, effectiveDaysForAvg);

  const groupsMap = new Map();
  for (const [id, info] of Object.entries(plan.assignments)) {
    const ing = ingById[id];
    const overrideMeta = getPriceOverrideMeta(id, info.storeId);
    const baseRaw = ing.prices?.[info.storeId];
    const basePrice = baseRaw != null && Number.isFinite(Number(baseRaw)) ? Number(baseRaw) : info.unitPrice;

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
      unitPrice: info.unitPrice,
      basePrice,
      subtotal: info.subtotal,
      isCustomPrice: Boolean(overrideMeta),
      customUpdatedAt: overrideMeta?.updatedAt || ""
    });
  }

  const storeGroups = [...groupsMap.values()]
    .map((g) => ({
      ...g,
      categories: groupItemsByCategory(g.items)
    }))
    .sort((a, b) => b.subtotal - a.subtotal);

  const dayMap = new Map();
  for (const slot of plan.selectedSlots) {
    if (!dayMap.has(slot.day)) dayMap.set(slot.day, []);
    dayMap.get(slot.day).push(slot);
  }
  const daySchedule = [...dayMap.entries()].map(([day, slots]) => ({ day, slots }));

  return {
    daySchedule,
    usageCount: plan.usageCount,
    storeGroups,
    selectedStoreIds: [...prefs.storeIds],
    totalCost: plan.totalCost,
    budget,
    people,
    days,
    mealsPerDay,
    targetMeals,
    coveredMeals,
    coveredDays,
    coveredExtraMeals,
    budgetPerPersonDay,
    actualCostPerPersonDay: plan.totalCost / (people * Math.max(0.01, effectiveDaysForAvg)),
    remainingBudget: Math.max(0, budget - plan.totalCost),
    avgProteinPerDay,
    avgFiberPerDay,
    mode,
    budgetMode,
    nutritionGoal,
    maxEco,
    multiStoreSelected: prefs.storeIds.length > 1
  };
}

function formatCoverageShort(days, extraMeals) {
  const dLabel = days === 1 ? "zi" : "zile";
  if (extraMeals > 0) {
    return `${days} ${dLabel} + ${extraMeals} ${extraMeals === 1 ? "masă" : "mese"}`;
  }
  return `${days} ${dLabel}`;
}

function renderResults(result) {
  const container = document.getElementById("results");
  const overrideStats = getOverrideStats();

  if (result.error) {
    container.innerHTML = `<div class="card notice">${escapeHtml(result.error)}</div>`;
    return;
  }
  if (result.emptyReason) {
    const resetHtml =
      overrideStats.count > 0
        ? `<div style="margin-top: 10px;"><button type="button" id="resetAllPricesBtn" class="link-btn">Resetează cele ${overrideStats.count} prețuri modificate manual</button></div>`
        : "";
    container.innerHTML = `<div class="card notice">${escapeHtml(result.emptyReason)}${resetHtml}</div>`;
    return;
  }

  const meta = MODE_META[result.mode];
  const modeOrigin = result.budgetMode === "auto" ? "ales automat" : "ales manual";
  const goalLabel = NUTRITION_LABELS[result.nutritionGoal] || result.nutritionGoal;
  const persLabel = result.people === 1 ? "1 pers." : `${result.people} pers.`;
  const isShort = result.coveredMeals < result.targetMeals;
  const maxEcoText = result.maxEco.capped
    ? "21+ zile"
    : formatCoverageShort(result.maxEco.days, result.maxEco.extraMeals);
  const basePriceStatus = buildBasePriceStatusText(result.selectedStoreIds);

  const linesForCopy = [
    `Listă cumpărături (${persLabel}, ${formatCoverageShort(result.coveredDays, result.coveredExtraMeals)} · ${result.mealsPerDay} mese/zi)`,
    `Mod buget: ${meta.label} (${modeOrigin})`,
    `Obiectiv: ${goalLabel}`,
    `Ultimul update prețuri de bază: ${basePriceStatus}`,
    `Total estimat: ${formatLei(result.totalCost)} (${formatLei(result.actualCostPerPersonDay)}/pers./zi)`
  ];
  if (overrideStats.count > 0) {
    linesForCopy.push(
      `Prețuri modificate manual: ${overrideStats.count}${overrideStats.latestDate ? ` (ultima modificare: ${formatDateRo(overrideStats.latestDate)})` : ""}`
    );
  }
  for (const g of result.storeGroups) {
    linesForCopy.push("", `🛒 ${g.storeName} (${formatLei(g.subtotal)})`);
    for (const c of g.categories) {
      linesForCopy.push(`  [${c.name} — ${formatLei(c.subtotal)}]`);
      for (const i of c.items) {
        linesForCopy.push(
          `  - ${i.name}: ${i.packs} × ${formatQty(i.packSize, i.unit)} (folosești ${formatQty(i.neededQty, i.unit)}) — ${formatLei(i.subtotal)}${i.isCustomPrice ? " [modificat]" : ""}`
        );
      }
    }
  }
  linesForCopy.push("", "Presupune că ai deja în casă: apă, sare, piper și cimbru.");
  linesForCopy.push("", "Plan pe zile:");
  for (const d of result.daySchedule) {
    const dayStr = d.slots.map((s) => `${s.slotLabel}: ${s.recipe.name}`).join(" | ");
    linesForCopy.push(`- Ziua ${d.day}: ${dayStr}`);
  }
  lastShoppingText = linesForCopy.join("\n");

  const priceFlashHtml = lastFeedback
    ? `<div class="price-flash">${escapeHtml(lastFeedback)}</div>`
    : "";

  const userOverridesLine =
    overrideStats.count > 0
      ? `<div class="price-status-actions">
          <span><strong>Modificate de tine:</strong> ${overrideStats.count} ${overrideStats.count === 1 ? "produs" : "produse"}${overrideStats.latestDate ? ` (ultimul: ${escapeHtml(formatDateRo(overrideStats.latestDate))})` : ""}</span>
          <button type="button" id="resetAllPricesBtn" class="link-btn">Resetează modificările</button>
        </div>`
      : "";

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
        <div class="shop-cats">
          ${g.categories
            .map((c) => {
              const catKey = `${g.storeId}::${c.id}`;
              const openAttr = collapsedCatKeys.has(catKey) ? "" : "open";
              return `
              <details class="shop-cat" data-cat-key="${escapeHtml(catKey)}" ${openAttr}>
                <summary class="shop-cat-head">
                  <span class="shop-cat-title">
                    <span class="shop-cat-chevron" aria-hidden="true"></span>
                    <span>${escapeHtml(c.name)}</span>
                    <span class="cat-count">${c.items.length}</span>
                  </span>
                  <span class="shop-cat-subtotal">${formatLei(c.subtotal)}</span>
                </summary>
                <ul class="shop-list">
                  ${c.items
                    .map(
                      (i) => `
                      <li class="shop-item" data-ing-id="${escapeHtml(i.id)}" data-store-id="${escapeHtml(g.storeId)}">
                        <div class="shop-item-main">
                          <div class="shop-item-info">
                            <strong>${escapeHtml(i.name)}</strong>
                            <div class="muted">${i.packs} × ${formatQty(i.packSize, i.unit)} · folosești ${formatQty(i.neededQty, i.unit)}</div>
                            ${
                              i.isCustomPrice
                                ? `<span class="custom-price-tag">modificat${i.customUpdatedAt ? ` · ${escapeHtml(formatDateRo(i.customUpdatedAt))}` : ""}</span>`
                                : ""
                            }
                          </div>
                          <button type="button" class="price-edit-btn" data-action="toggle-price-editor" aria-expanded="false" title="Modifică prețul">
                            <span class="price">${formatLei(i.subtotal)}</span>
                            <span class="price-edit-hint">${i.packs > 1 ? `${formatLei(i.unitPrice)}/buc · ` : ""}editează</span>
                          </button>
                        </div>
                        <div class="price-editor" hidden>
                          <label class="price-editor-label">Preț pt. ${formatQty(i.packSize, i.unit)} (${escapeHtml(g.storeName)})</label>
                          <div class="price-editor-row">
                            <input type="text" inputmode="decimal" class="price-input" value="${i.unitPrice.toFixed(2).replace(".", ",")}" aria-label="Preț în lei pentru ${escapeHtml(i.name)}" />
                            <button type="button" class="btn-save-price" data-action="save-price">Salvează</button>
                            ${i.isCustomPrice ? `<button type="button" class="btn-reset-price" data-action="reset-price">Resetează</button>` : ""}
                          </div>
                          <div class="price-editor-error" hidden></div>
                          <div class="muted">Estimat de bază: ${formatLei(i.basePrice)} / ${formatQty(i.packSize, i.unit)} · se salvează local.</div>
                        </div>
                      </li>`
                    )
                    .join("")}
                </ul>
              </details>`;
            })
            .join("")}
        </div>
      </div>`
    )
    .join("");

  const scheduleHtml = result.daySchedule
    .map(
      (d) => `
      <div class="day-block">
        <div class="day-head">Ziua ${d.day}</div>
        <div class="recipes-wrap">
          ${d.slots
            .map((slot) => {
              const r = slot.recipe;
              const cuisineLabel = cuisineById[r.cuisine]?.name || r.cuisine;
              const tierLabel = TIER_LABELS[r.resolvedTier] || "";
              const repeats = result.usageCount[r.id] || 1;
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
                  <div class="slot-label">${escapeHtml(slot.slotLabel)}${repeats > 1 ? ` · <span class="repeat-pill">gătești pt. ${repeats} mese</span>` : ""}</div>
                  <div class="recipe-head">
                    <span class="recipe-title">${escapeHtml(r.name)}</span>
                    <span class="badge">${escapeHtml(cuisineLabel)}</span>
                  </div>
                  <div class="muted">
                    ${tierLabel ? `${escapeHtml(tierLabel)} · ` : ""}${r.timeMin} min · ~${Math.round(r.stats.proteinPerServing)}g prot / ~${Math.round(r.stats.fiberPerServing)}g fibre per pers.
                  </div>
                </summary>
                <div class="recipe-body">
                  <p><strong>Ingrediente (${persLabel}):</strong> ${ingList}</p>
                  <ol>${stepsHtml}</ol>
                </div>
              </details>`;
            })
            .join("")}
        </div>
      </div>`
    )
    .join("");

  const shortfallHtml = isShort
    ? `<div class="shortfall-note">Atenție: cu bugetul și filtrele curente acoperi <strong>${escapeHtml(formatCoverageShort(result.coveredDays, result.coveredExtraMeals))}</strong> (${result.coveredMeals}/${result.targetMeals} mese) din cele ${result.days} zile cerute.</div>`
    : "";

  const nutriHint =
    result.mealsPerDay >= 2 && (result.avgProteinPerDay < 45 || result.avgFiberPerDay < 18)
      ? "Aport estimat sub pragul optim — tipic pentru bugetele foarte strânse."
      : "Aport estimat pe mesele planificate.";

  container.innerHTML = `
    <div class="card mode-card ${meta.cls}">
      <div class="mode-head">
        <span class="mode-badge">${escapeHtml(meta.label)} <span class="mode-origin">(${modeOrigin})</span></span>
        <span class="mode-rate">${formatLei(result.budgetPerPersonDay)}/pers./zi</span>
      </div>
      <p class="mode-desc">${escapeHtml(meta.desc)}</p>
      ${shortfallHtml}
      <div class="mode-meta-row">
        <span><strong>Obiectiv nutrițional:</strong> ${escapeHtml(goalLabel)}</span>
        <span><strong>Nutrienți estimați/pers./zi:</strong> ~${Math.round(result.avgProteinPerDay)}g prot · ~${Math.round(result.avgFiberPerDay)}g fibre</span>
        <span><strong>Autonomie maximă (mod economie):</strong> ~${escapeHtml(maxEcoText)}</span>
      </div>
      <p class="muted" style="margin: 6px 0 0;">${escapeHtml(nutriHint)}</p>
    </div>

    <div class="card summary-grid">
      <div>
        <div class="label">Total estimat</div>
        <div class="big-val">${formatLei(result.totalCost)}</div>
      </div>
      <div>
        <div class="label">Rămas din buget</div>
        <div class="big-val accent">${formatLei(result.remainingBudget)}</div>
      </div>
      <div>
        <div class="label">Cost real / pers. / zi</div>
        <div class="big-val">${formatLei(result.actualCostPerPersonDay)}</div>
      </div>
      <div>
        <div class="label">Mese acoperite</div>
        <div class="big-val">${result.coveredMeals} / ${result.targetMeals}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h2>Listă de cumpărături</h2>
        <button type="button" id="copyListBtn" class="btn-secondary">Copiază</button>
      </div>
      <div class="price-status-box">
        <div><strong>Ultimul update prețuri:</strong> ${escapeHtml(basePriceStatus)}</div>
        <div>Poți modifica orice preț (chiar și parțial) apăsând pe suma din dreapta. Modificările se păstrează local pe dispozitiv.</div>
        ${userOverridesLine}
      </div>
      ${priceFlashHtml}
      ${groupsHtml}
      <p class="muted footnote">${
        result.multiStoreSelected
          ? "Fiecare produs este alocat automat magazinului cu prețul cel mai mic dintre cele bifate."
          : "Prețurile sunt estimate pe pachete întregi; ingredientele comune sunt refolosite între zile."
      } <strong>Presupune că ai deja în casă:</strong> apă, sare, piper și cimbru.</p>
    </div>

    <div class="card">
      <h2>Plan pe zile (${persLabel})</h2>
      <div class="days-wrap">${scheduleHtml}</div>
    </div>
  `;

  document.getElementById("copyListBtn")?.addEventListener("click", copyShoppingList);
}

function handleSavePrice(li) {
  if (!li) return;
  const ingId = li.dataset.ingId;
  const storeId = li.dataset.storeId;
  const input = li.querySelector(".price-input");
  const errEl = li.querySelector(".price-editor-error");
  const parsed = parsePriceInput(input?.value);

  if (parsed === null) {
    if (errEl) {
      errEl.textContent = "Introdu un preț valid în lei (ex: 16,75).";
      errEl.hidden = false;
    }
    input?.focus();
    return;
  }

  if (errEl) errEl.hidden = true;
  if (!priceOverrides[ingId]) priceOverrides[ingId] = {};
  priceOverrides[ingId][storeId] = { price: parsed, updatedAt: todayIso() };
  savePriceOverrides();

  const ingName = ingById[ingId]?.name || ingId;
  const storeName = storeById[storeId]?.name || storeId;
  lastFeedback = `Salvat: ${ingName} (${storeName}) → ${formatLei(parsed)}. Totalul a fost recalculat.`;
  recalculateAndRender();
}

function handleResetPrice(li) {
  if (!li) return;
  const ingId = li.dataset.ingId;
  const storeId = li.dataset.storeId;
  if (priceOverrides[ingId]) {
    delete priceOverrides[ingId][storeId];
    if (!Object.keys(priceOverrides[ingId]).length) {
      delete priceOverrides[ingId];
    }
  }
  savePriceOverrides();

  const ingName = ingById[ingId]?.name || ingId;
  const storeName = storeById[storeId]?.name || storeId;
  lastFeedback = `Resetat la estimarea de bază: ${ingName} (${storeName}).`;
  recalculateAndRender();
}

function recalculateAndRender() {
  hideError();
  const prefs = readFormPrefs();
  renderResults(runPlanner(prefs));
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

function updateSelectionCounters() {
  const storesChecked = document.querySelectorAll('input[name="store"]:checked').length;
  const storesTotal = document.querySelectorAll('input[name="store"]').length;
  const storesCountEl = document.getElementById("storesCount");
  if (storesCountEl) storesCountEl.textContent = `${storesChecked}/${storesTotal}`;

  const cuisinesChecked = document.querySelectorAll('input[name="cuisine"]:checked').length;
  const cuisinesTotal = document.querySelectorAll('input[name="cuisine"]').length;
  const cuisinesCountEl = document.getElementById("cuisinesCount");
  if (cuisinesCountEl) cuisinesCountEl.textContent = `${cuisinesChecked}/${cuisinesTotal}`;
}

function updateCarouselEdge(rowEl) {
  const wrap = rowEl?.parentElement;
  if (!wrap) return;
  const atEnd = rowEl.scrollWidth - rowEl.scrollLeft - rowEl.clientWidth <= 4;
  wrap.classList.toggle("at-end", atEnd);
}

function updateAllCarouselEdges() {
  document.querySelectorAll(".pills-row").forEach(updateCarouselEdge);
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
  document.getElementById("days").value = prefs?.days ?? 3;
  document.getElementById("mealsPerDay").value = String(prefs?.mealsPerDay ?? 2);
  document.getElementById("budgetMode").value = prefs?.budgetMode ?? "auto";
  document.getElementById("nutritionGoal").value = prefs?.nutritionGoal ?? "proteine";
  document.getElementById("exclusions").value = prefs?.exclusions ?? "";

  updateSelectionCounters();
  requestAnimationFrame(updateAllCarouselEdges);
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
    days: document.getElementById("days").value,
    mealsPerDay: document.getElementById("mealsPerDay").value,
    budgetMode: document.getElementById("budgetMode").value,
    nutritionGoal: document.getElementById("nutritionGoal").value,
    storeIds,
    exclusions: document.getElementById("exclusions").value,
    cuisines
  };
}

function wireControls() {
  document.getElementById("stores")?.addEventListener("change", updateSelectionCounters);
  document.getElementById("cuisines")?.addEventListener("change", updateSelectionCounters);

  document.getElementById("toggleAllStoresBtn")?.addEventListener("click", () => {
    const boxes = [...document.querySelectorAll('input[name="store"]')];
    const allChecked = boxes.every((b) => b.checked);
    boxes.forEach((b, idx) => {
      b.checked = allChecked ? idx === 0 : true;
    });
    updateSelectionCounters();
  });

  document.getElementById("toggleAllCuisinesBtn")?.addEventListener("click", () => {
    const boxes = [...document.querySelectorAll('input[name="cuisine"]')];
    const allChecked = boxes.every((b) => b.checked);
    boxes.forEach((b) => {
      b.checked = !allChecked;
    });
    updateSelectionCounters();
  });

  document.querySelectorAll(".pills-row").forEach((row) => {
    row.addEventListener("scroll", () => updateCarouselEdge(row), { passive: true });
  });
  window.addEventListener("resize", updateAllCarouselEdges);

  const resultsEl = document.getElementById("results");
  if (!resultsEl) return;

  resultsEl.addEventListener(
    "toggle",
    (e) => {
      const target = e.target;
      if (!(target instanceof HTMLDetailsElement)) return;
      const key = target.dataset.catKey;
      if (!key) return;
      if (target.open) collapsedCatKeys.delete(key);
      else collapsedCatKeys.add(key);
    },
    true
  );

  resultsEl.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest('[data-action="toggle-price-editor"]');
    if (toggleBtn) {
      const li = toggleBtn.closest(".shop-item");
      const editor = li?.querySelector(".price-editor");
      if (!editor) return;
      const willOpen = editor.hidden;

      resultsEl.querySelectorAll(".price-editor").forEach((ed) => {
        ed.hidden = true;
      });
      resultsEl.querySelectorAll('[data-action="toggle-price-editor"]').forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });

      editor.hidden = !willOpen;
      toggleBtn.setAttribute("aria-expanded", String(willOpen));
      const errEl = editor.querySelector(".price-editor-error");
      if (errEl) errEl.hidden = true;
      if (willOpen) {
        const input = editor.querySelector(".price-input");
        if (input) {
          input.focus();
          input.select();
        }
      }
      return;
    }

    const saveBtn = e.target.closest('[data-action="save-price"]');
    if (saveBtn) {
      handleSavePrice(saveBtn.closest(".shop-item"));
      return;
    }

    const resetBtn = e.target.closest('[data-action="reset-price"]');
    if (resetBtn) {
      handleResetPrice(resetBtn.closest(".shop-item"));
      return;
    }

    const resetAllBtn = e.target.closest("#resetAllPricesBtn");
    if (resetAllBtn) {
      if (resetAllBtn.dataset.confirm !== "1") {
        resetAllBtn.dataset.confirm = "1";
        resetAllBtn.classList.add("is-confirm");
        const prevText = resetAllBtn.textContent;
        resetAllBtn.textContent = "Sigur? Apasă din nou";
        if (resetAllTimer) clearTimeout(resetAllTimer);
        resetAllTimer = setTimeout(() => {
          resetAllBtn.dataset.confirm = "0";
          resetAllBtn.classList.remove("is-confirm");
          resetAllBtn.textContent = prevText;
        }, 4000);
        return;
      }
      if (resetAllTimer) {
        clearTimeout(resetAllTimer);
        resetAllTimer = null;
      }
      priceOverrides = {};
      savePriceOverrides();
      lastFeedback = "Toate prețurile modificate manual au fost resetate la estimările de bază.";
      recalculateAndRender();
    }
  });

  resultsEl.addEventListener("keydown", (e) => {
    if (!e.target.classList?.contains("price-input")) return;
    if (e.key === "Enter") {
      e.preventDefault();
      handleSavePrice(e.target.closest(".shop-item"));
    } else if (e.key === "Escape") {
      const editor = e.target.closest(".price-editor");
      const li = e.target.closest(".shop-item");
      const btn = li?.querySelector('[data-action="toggle-price-editor"]');
      if (editor) editor.hidden = true;
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
}

async function init() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  priceOverrides = loadPriceOverrides();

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
  wireControls();

  document.getElementById("plannerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    hideError();
    lastFeedback = "";
    const prefs = readFormPrefs();
    savePrefs(prefs);
    renderResults(runPlanner(prefs));
  });

  renderResults(runPlanner(readFormPrefs()));
}

init();
