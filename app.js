/* ===== Limba: română (implicit) sau engleză, aleasă doar din butoanele RO/EN ===== */
// en.js aduce textele și rețetele în engleză; fără el (încărcare incompletă) rămâne româna
const EN = window.CHIBZUIT_EN || null;
const LANG_KEY = "cos_retete_limba_v1";
const LANG = EN && readLang() === "en" ? "en" : "ro";
const LOCALE = LANG === "en" ? "en-GB" : "ro-RO";

function readLang() {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

// Textul românesc din cod e cheia. În română rezultatul e exact șirul de dinainte;
// în engleză, ce e scris în en.js, cu {0}, {1}… puse unde cere gramatica engleză
function tr(text, ...values) {
  const parts = Array.isArray(text) ? text : [text];
  const plain = parts.reduce((out, part, i) => out + String(values[i - 1]) + part);
  if (LANG === "ro") return plain;
  const key = parts.reduce((out, part, i) => `${out}{${i - 1}}${part}`);
  return Object.hasOwn(EN.texts, key) ? EN.texts[key].replace(/\{(\d+)\}/g, (_, i) => String(values[i])) : plain;
}

// În română se scrie cu virgulă, în engleză cu punct
const dec = (text) => (LANG === "ro" ? String(text).replace(".", ",") : String(text));
const unitLabel = (unit) => (unit === "buc" ? tr("buc") : unit);

const PREFS_KEY = "buget_mancare_prefs_v4";
const V3_PREFS_KEY = "buget_mancare_prefs_v3";
const V2_PREFS_KEY = "buget_mancare_prefs_v2";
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

const MODE_META = {
  economic: {
    label: tr("Economie maximă · limită nutrienți"),
    cls: "mode-economic",
    desc: tr("Buget strâns: prioritate pe sațietate și cost minim per porție. Se aleg ingrediente de bază (cartofi, orez, paste, fasole, linte, varză, mălai, ouă) și rețetele se repetă între zile ca să nu arunci bani pe pachete nefolosite; sursele mai scumpe (pește, vită, brânzeturi maturate) sunt evitate.")
  },
  mediu: {
    label: tr("Buget mediu · echilibrat"),
    cls: "mode-mediu",
    desc: tr("Combină surse accesibile de proteine (pui, ouă, leguminoase) cu cereale și legume, menținând varietate bună la un cost controlat.")
  },
  complet: {
    label: tr("Te încadrezi bine · mese echilibrate"),
    cls: "mode-complet",
    desc: tr("Bugetul permite rețete mai consistente și mai variate, cu cât mai puține repetări între zile.")
  }
};

// Sub atât pe porție bugetul e mic: „automat” alege economie (și obiectivul „Mai multe proteine”)
const CHEAP_PORTION = 7.5;

// „Automat” poate urca la rețete mai bogate ca să nu rămână banii nefolosiți; la buget mic nu spunem „mediu”
const LOW_SPEND_META = {
  label: tr("Buget mic · meniu mai variat"),
  cls: "mode-economic",
  desc: tr("Cele mai ieftine rețete nu l-ar folosi tot, așa că am ales și feluri mai hrănitoare, cu mai puține repetări.")
};

const NUTRITION_LABELS = {
  proteine: tr("Mai multe proteine"),
  fibre: tr("Mai multe fibre"),
  rafinate: tr("Mai puțin zahăr și făină albă"),
  echilibrat: tr("Echilibrat (proteine + fibre)")
};

const TIER_LABELS = {
  economic: tr("Economic"),
  mediu: tr("Echilibrat"),
  complet: tr("Complet")
};

const CATEGORY_META = {
  legume_fructe: { name: tr("Legume & fructe"), order: 1 },
  lactate: { name: tr("Lactate & ouă"), order: 2 },
  carne: { name: tr("Carne"), order: 3 },
  peste: { name: tr("Pește"), order: 4 },
  vegetal: { name: tr("Alternative vegetale"), order: 5 },
  panificatie: { name: tr("Panificație"), order: 6 },
  cereale: { name: tr("Cereale, paste & leguminoase"), order: 7 },
  conserve: { name: tr("Conserve & borcane"), order: 8 },
  congelate: { name: tr("Congelate"), order: 9 },
  ulei_sosuri: { name: tr("Ulei, sosuri & semințe"), order: 10 },
  condimente: { name: tr("Condimente"), order: 11 },
  altele: { name: tr("Altele"), order: 99 }
};

const CATEGORY_BY_ID = {
  // Carne
  piept_pui: "carne",
  pulpe_pui: "carne",
  muschi_porc: "carne",
  carne_vita: "carne",
  // Pește
  file_peste_alb: "peste",
  somon: "peste",
  ton_conserva: "peste",
  // Lactate & ouă
  oua: "lactate",
  iaurt_grecesc: "lactate",
  telemea: "lactate",
  mozzarella: "lactate",
  parmezan: "lactate",
  smantana_gatit: "lactate",
  // Alternative vegetale
  tofu: "vegetal",
  // Legume & fructe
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
  // Congelate
  mazare: "congelate",
  fructe_padure: "congelate",
  spanac_congelat: "congelate",
  legume_congelate: "congelate",
  // Panificație
  paine: "panificatie",
  lipie: "panificatie",
  // Cereale, paste & leguminoase
  orez: "cereale",
  orez_risotto: "cereale",
  ovaz: "cereale",
  paste: "cereale",
  malai: "cereale",
  linte: "cereale",
  // Conserve & borcane
  naut: "conserve",
  fasole_rosie: "conserve",
  porumb: "conserve",
  masline: "conserve",
  bulion: "conserve",
  lapte_cocos: "conserve",
  // Ulei, sosuri & semințe
  ulei_masline: "ulei_sosuri",
  ulei_fs: "ulei_sosuri",
  sos_soia: "ulei_sosuri",
  mustar: "ulei_sosuri",
  tahini: "ulei_sosuri",
  chia: "ulei_sosuri",
  // Condimente
  boia_dulce: "condimente",
  oregano: "condimente",
  busuioc_uscat: "condimente",
  curry: "condimente"
};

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
  return `<span class="store-logo-wrap">${fallback}<img class="store-logo-img" src="${escapeHtml(src)}" alt="" loading="eager" /></span>`;
}

// Logourile se tratează aici, nu cu cod scris în HTML (pe care protecția CSP îl blochează)
document.addEventListener(
  "load",
  (e) => {
    const img = e.target;
    if (!img.classList?.contains("store-logo-img")) return;
    img.classList.add("is-loaded");
    if (img.previousElementSibling) img.previousElementSibling.style.display = "none";
  },
  true
);
document.addEventListener(
  "error",
  (e) => {
    if (e.target.classList?.contains("store-logo-img")) e.target.remove();
  },
  true
);

let appData = null;
let ingById = {};
let storeById = {};
let cuisineById = {};
let lastShoppingText = "";

/* ===== Prețuri comune (Firebase prin REST, fără biblioteci externe) ===== */

const FIREBASE_API_KEY = "AIzaSyAjUFwQPGNsBh1ByziAzEQue7RfmqlqWms";
const FIREBASE_PROJECT_ID = "cos-retete";
const EDITOR_EMAIL = "editor@example.com";
const ADMIN_EMAIL = "admin@example.com";
const DOCS_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
const PRICES_URL = `${DOCS_URL}/preturi/comune`;
const PROPOSALS_URL = `${DOCS_URL}/propuneri`;
const RECIPES_URL = `${DOCS_URL}/retete/aprobate`; // rețetele aprobate, pentru toți
const SUBMITTED_URL = `${DOCS_URL}/retete_trimise`; // cele care așteaptă adminul
const PRICES_CACHE_KEY = "cos_retete_preturi_comune_v1";
// Două conturi: editorul salvează direct; adminul salvează și aprobă propunerile
const ACCOUNTS = {
  editor: { email: EDITOR_EMAIL, sessionKey: "cos_retete_editor_v1" },
  admin: { email: ADMIN_EMAIL, sessionKey: "cos_retete_admin_v1" }
};
// Propunerile trimise de pe acest telefon, cât timp așteaptă aprobarea
const MINE_KEY = "cos_retete_propuneri_v1";
const DEVICE_KEY = "cos_retete_telefon_v1";
// Statistici anonime: doar numărători, în colecția „statistici” din Firebase
const STATS_KEY = "cos_retete_statistici_v1"; // ce am numărat deja de pe acest telefon
const PLANS_KEY = "cos_retete_planuri_v1"; // câte planuri a numărat azi telefonul ăsta
const PLANS_PER_DAY = 3; // recalculările din aceeași zi se numără de cel mult atâtea ori
const STATS_HOURS_PER_DAY = 3; // cel mult atâtea scrieri pe zi de telefon
const STATS_DAYS = 30; // câte zile vede adminul
const STATS_RETURN_DAYS = [2, 5]; // „total” numără telefoanele ajunse la atâtea zile diferite
const ADMIN_VIEW_KEY = "cos_retete_admin_ecran_v1"; // "app" cât adminul a ales să vadă aplicația
// Butonul „Admin” apare doar după codul scris la buget. Aici e amprenta codului, nu codul.
const ADMIN_CODE_HASH = "64f774e63a619ec8dd2659ffe1cd105ce1a7fb9c23e32d5c0105e9fed966d015";

/* ----- Orașul: prețurile aprobate se aplică doar în orașul lor ----- */

// Restul produselor au prețul de bază, din București. Al treilea câmp: județul, unde numele nu-l spune
const CITY_KEY = "cos_retete_oras_v1";
const CAPITAL = "bucuresti";
const CITIES = [
  ["bucuresti", "București"],
  ["alba-iulia", "Alba Iulia"],
  ["alexandria", "Alexandria", "Teleorman"],
  ["arad", "Arad"],
  ["bacau", "Bacău"],
  ["baia-mare", "Baia Mare", "Maramureș"],
  ["bistrita", "Bistrița"],
  ["botosani", "Botoșani"],
  ["brasov", "Brașov"],
  ["braila", "Brăila"],
  ["buftea", "Buftea", "Ilfov"],
  ["buzau", "Buzău"],
  ["calarasi", "Călărași"],
  ["cluj-napoca", "Cluj-Napoca"],
  ["constanta", "Constanța"],
  ["craiova", "Craiova", "Dolj"],
  ["deva", "Deva", "Hunedoara"],
  ["drobeta-turnu-severin", "Drobeta-Turnu Severin", "Mehedinți"],
  ["focsani", "Focșani", "Vrancea"],
  ["galati", "Galați"],
  ["giurgiu", "Giurgiu"],
  ["iasi", "Iași"],
  ["miercurea-ciuc", "Miercurea Ciuc", "Harghita"],
  ["oradea", "Oradea", "Bihor"],
  ["piatra-neamt", "Piatra Neamț"],
  ["pitesti", "Pitești", "Argeș"],
  ["ploiesti", "Ploiești", "Prahova"],
  ["ramnicu-valcea", "Râmnicu Vâlcea"],
  ["resita", "Reșița", "Caraș-Severin"],
  ["satu-mare", "Satu Mare"],
  ["sfantu-gheorghe", "Sfântu Gheorghe", "Covasna"],
  ["sibiu", "Sibiu"],
  ["slatina", "Slatina", "Olt"],
  ["slobozia", "Slobozia", "Ialomița"],
  ["suceava", "Suceava"],
  ["targoviste", "Târgoviște", "Dâmbovița"],
  ["targu-jiu", "Târgu Jiu", "Gorj"],
  ["targu-mures", "Târgu Mureș"],
  ["timisoara", "Timișoara"],
  ["tulcea", "Tulcea"],
  ["vaslui", "Vaslui"],
  ["zalau", "Zalău", "Sălaj"]
];
const CITY_BY_ID = Object.fromEntries(CITIES.map(([id, name, county]) => [id, { name, county }]));
let cityId = ""; // orașul în care faci cumpărăturile; "" până îl alegi
let adminPrices = {}; // ex: { galati: { "lidl__ulei": {...} } }, prețurile aprobate, pentru pagina de admin
let cityPricesError = "";

// În engleză fără diacritice (Galati, Iasi) și „Bucharest”
const plainName = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function cityName(id) {
  if (!Object.prototype.hasOwnProperty.call(CITY_BY_ID, id)) return "";
  if (LANG === "ro") return CITY_BY_ID[id].name;
  return id === CAPITAL ? "Bucharest" : plainName(CITY_BY_ID[id].name);
}

const priceCity = () => cityId || CAPITAL; // până alegi orașul, se văd prețurile din București
// La București, documentul și cheile de pe telefon sunt cele de până acum
const priceUrl = (city) => (city === CAPITAL ? PRICES_URL : `${DOCS_URL}/preturi/oras_${city}`);
const priceCacheKey = (city) => (city === CAPITAL ? PRICES_CACHE_KEY : `${PRICES_CACHE_KEY}_${city}`);
const localKey = (storeId, ingId, city = priceCity()) => `${city === CAPITAL ? "" : `${city}__`}${storeId}__${ingId}`;

let sharedPrices = {}; // ex: { "lidl__piept_pui": { price, size, bulk, base, baseSize, at } }
let pricesSyncFailed = false;
let pricesBlocked = false; // baza de date a refuzat prețurile: verificarea n-a putut porni
let savedCount = 0; // ca un răspuns întârziat să nu suprascrie un preț tocmai salvat
let lastResult = null;
let editTarget = null;
const sessions = {}; // ex: { editor: { refreshToken } }
const idTokens = {}; // ex: { editor: { value, expiresAt } }
let myProposals = {}; // ex: { "lidl__piept_pui": { id, price, size, bulk, base, baseSize, at } }
let proposals = []; // lista văzută de admin
// Cel mult atâtea se încarcă deodată, ca propunerile trimise cu nemiluita să nu consume citirile zilei
const ADMIN_MAX_PROPOSALS = 2000;
let proposalsMore = false; // în baza de date sunt mai multe decât cele încărcate
let proposalsLoad = 0; // ca un răspuns întârziat să nu suprascrie o listă mai nouă
let loginRole = "editor"; // cu ce cont ne conectăm acum
let pendingEntry = null; // preț de salvat imediat după parolă
let formStart = ""; // ce era scris în fereastră la deschidere
let adminRevealed = false; // butonul „Admin” a fost scos la vedere cu codul

// Bife în magazin, „Am deja în casă” și lista păstrată: se salvează doar pe acest telefon
const CART_KEY = "cos_retete_bife_v1";
const PANTRY_KEY = "cos_retete_in_casa_v1";
const PLAN_KEY = "cos_retete_lista_v1";
const STOCK_KEY = "cos_retete_camara_v1";
const RECENT_KEY = "cos_retete_cumparat_v1"; // ultimele cumpărături, cât mai întrebăm dacă ai gătit
const HISTORY_KEY = "cos_retete_istoric_v1"; // rețetele ultimelor meniuri
const OWN_KEY = "cos_retete_proprii_v1"; // produse adăugate de tine pe listă
const TASTE_KEY = "cos_retete_gusturi_v1"; // rețetele favorite și cele ascunse cu „Nu-mi place”
const RECEIPTS_KEY = "cos_retete_bonuri_v1"; // sumele de pe bon
const VARIANT_KEY = "cos_retete_variante_v1"; // prețurile variantelor mai scumpe pe care le cumperi tu
const VARIANT_OVER = 1.3; // peste atât față de prețul obișnuit întrebăm „E o variantă mai scumpă?”
const VARIANT_MIN_REPORTS = 3; // de la câte telefoane ajunge media la admin
const VARIANT_MAX_DAYS = 90; // trimiterile mai vechi nu intră în medie
const BRAND_HINT_MS = 6000; // cât stă pe ecran mesajul de sub „Cumpăr de marcă”
let myVariants = {}; // ex: { "lidl__ulei": { price, size, bulk, base, baseSize, at, sent } }
let brandMode = false; // planul afișat e calculat cu „Cumpăr de marcă”
let brandHintTimer = 0;
const MY_RECIPES_KEY = "cos_retete_retetele_mele_v1"; // rețetele scrise de tine
const SHARED_RECIPES_CACHE_KEY = "cos_retete_retete_comune_v1"; // cele aprobate, pentru când n-ai net
const RECIPE_WAIT_DAYS = 7; // cât așteaptă o rețetă aprobarea
const RECIPE_QUEUE_MAX = 300;
const RECIPES_REFRESH_MS = 6 * 3600 * 1000; // lista aprobată se schimbă rar: nu o citim la fiecare revenire
let baseRecipes = []; // din date.json
let myRecipes = [];
let sharedRecipes = {}; // „com_…” → rețetă aprobată
let sendingRecipes = false;
let draft = null; // ce e în fereastra „Rețeta ta”
let draftOptions = [];
let placingRecipe = ""; // rețeta ta pentru care alegi masa
let myRecipeNote = "";
let recipeQueue = []; // văzute de admin
let recipeQueueError = "";
let variantReports = []; // ce au trimis telefoanele, văzut de admin
let variantAsked = null; // prețul care așteaptă răspunsul la „E o variantă mai scumpă?”
let cart = { day: "", items: {} }; // items: { id produs: cantitatea pusă în coș }
let pantry = new Map(); // produse pe care le ai deja în casă → ziua în care le-ai marcat
let pantryAsk = new Set(); // marcate altă dată: la planul nou întrebăm dacă mai sunt
let pantryQty = new Map(); // cât cerea planul când ai marcat: dacă cere vizibil mai mult, întrebăm din nou
let stock = {}; // cămara: { id produs: { qty, at } } = ce îți rămâne după cumpărături
let recent = null; // { at, before, bought, manual } de la ultimul „Am făcut cumpărăturile”
let planStock = {}; // { id: cantitate } pe care calculul coșului o scade din necesar
let dataStamp = ""; // se schimbă când se schimbă date.json
let lastSwapKey = ""; // ultima masă schimbată: acolo arătăm totalul nou
let noAltKey = ""; // masa pentru care nu există altă rețetă
let tasteNote = ""; // masa unde tocmai ai apăsat „Favorită”
let fishGoneKey = ""; // masa unde schimbarea a lăsat săptămâna fără pește („post cu pește”)
let receiptDraft = ""; // ce ai scris în caseta de bon, ca să nu se piardă la redesenare
let pendingReceipt = 0; // suma din fereastra de bon deschisă
let budgetInfoOpen = false; // textul de la butonul „i”
let planFormOpen = false; // „Schimbă” de pe rândul cu setările
let exampleForm = false; // cifrele de exemplu, gri, până schimbi un câmp sau calculezi
const FREE_BUDGET_MIN = 20; // de la câți lei rămași vorbim de „buget liber”

/* ----- App Check: baza de date primește cereri doar de pe site-ul nostru ----- */

const APP_ID = "1:675001768209:web:662fd31df6ec480d1894b0";
const RECAPTCHA_SITE_KEY = "6LfZmVQuAAAAAKGAy_QOx54xiRDPaHYeeJBC5e0J"; // publică, legată de domeniu
const APP_CHECK_KEY = "cos_retete_appcheck_v1";
const APP_CHECK_URL = `https://firebaseappcheck.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/apps/${APP_ID}:exchangeRecaptchaEnterpriseToken?key=${FIREBASE_API_KEY}`;
let appCheck = null; // { token, expiresAt }
let appCheckPending = null;
let appCheckRetryAt = 0;
let recaptchaBlocked = false; // scriptul de verificare n-a putut fi încărcat (blocant de reclame sau fără net)
// Refuzată fără verificare: de obicei un blocant de reclame. Fără net nu vine niciun răspuns de la bază.
const refusedByBlocker = (err) => recaptchaBlocked && /^HTTP 40[13]$/.test(err.message);

function loadRecaptcha() {
  return new Promise((resolve, reject) => {
    if (window.grecaptcha?.enterprise) return window.grecaptcha.enterprise.ready(resolve);
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
    const fail = () => {
      recaptchaBlocked = true;
      script.remove();
      reject(new Error("reCAPTCHA nu s-a încărcat"));
    };
    // un blocant de reclame poate pune un script gol în loc: fără verificarea aceasta, cererea ar aștepta
    script.onload = () => (window.grecaptcha?.enterprise?.ready ? window.grecaptcha.enterprise.ready(resolve) : fail());
    script.onerror = fail;
    document.head.appendChild(script);
  });
}

async function newAppCheckToken() {
  await loadRecaptcha();
  recaptchaBlocked = false;
  const proof = await window.grecaptcha.enterprise.execute(RECAPTCHA_SITE_KEY, { action: "fire_app_check" });
  const res = await fetch(APP_CHECK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recaptchaEnterpriseToken: proof })
  });
  if (!res.ok) throw new Error(`App Check HTTP ${res.status}`);
  const data = await res.json();
  // îl reînnoim cu 5 minute înainte să expire
  appCheck = { token: data.token, expiresAt: Date.now() + (parseInt(data.ttl, 10) - 300) * 1000 };
  try {
    localStorage.setItem(APP_CHECK_KEY, JSON.stringify(appCheck));
  } catch {}
  return appCheck.token;
}

// Cel mult 8 secunde: o verificare care nu mai răspunde nu trebuie să țină pe loc fiecare cerere
function withDeadline(promise, ms) {
  let timer;
  const deadline = new Promise((_, reject) => (timer = setTimeout(reject, ms, new Error("App Check nu răspunde"))));
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

// Dacă verificarea nu merge (fără internet, script blocat), cererea pleacă fără ea
async function appCheckToken() {
  try {
    appCheck = appCheck || JSON.parse(localStorage.getItem(APP_CHECK_KEY));
  } catch {}
  if (appCheck && Date.now() < appCheck.expiresAt) return appCheck.token;
  if (navigator.onLine === false || Date.now() < appCheckRetryAt) return "";
  if (!appCheckPending) {
    appCheckPending = withDeadline(newAppCheckToken(), 8000)
      .catch((error) => {
        console.warn(error);
        appCheckRetryAt = Date.now() + 60000;
        return "";
      })
      .finally(() => (appCheckPending = null));
  }
  let timer;
  const tooSlow = new Promise((resolve) => (timer = setTimeout(resolve, 5000, "")));
  return Promise.race([appCheckPending, tooSlow]).finally(() => clearTimeout(timer));
}

async function requestJson(url, options = {}) {
  if (url.startsWith(DOCS_URL)) {
    const token = await appCheckToken();
    if (token) options = { ...options, headers: { ...options.headers, "X-Firebase-AppCheck": token } };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

function readNumber(value) {
  const n = value?.doubleValue ?? value?.integerValue;
  return n === undefined ? null : Number(n);
}

function parsePriceDoc(doc) {
  const prices = {};
  for (const [key, value] of Object.entries(doc?.fields || {})) {
    const f = value?.mapValue?.fields;
    const price = readNumber(f?.price ?? f?.customPrice);
    if (!(price > 0)) continue;
    prices[key] = {
      price,
      size: readNumber(f.size),
      bulk: f.bulk?.booleanValue === true,
      base: readNumber(f.base),
      baseSize: readNumber(f.baseSize),
      at: String(f.at?.timestampValue || "")
    };
  }
  return prices;
}

function loadCachedPrices(city = priceCity()) {
  try {
    return JSON.parse(localStorage.getItem(priceCacheKey(city))) || {};
  } catch {
    return {};
  }
}

function setSharedPrices(next, city = priceCity()) {
  try {
    localStorage.setItem(priceCacheKey(city), JSON.stringify(next));
  } catch {
    // Fără stocare locală, prețurile rămân valabile până la închiderea paginii
  }
  if (city !== priceCity()) return; // alt oraș: doar îl ținem minte
  sharedPrices = next;
  applySharedPrices();
}

// Un preț comun e valabil doar cât timp prețul și gramajul din date.json nu s-au schimbat de la editare
function validFor(o, storeId, ingId) {
  const ing = ingById[ingId];
  if (!o || !ing) return null;
  const samePrice = o.base === (ing.prices?.[storeId] ?? null);
  const sameSize = o.baseSize == null || o.baseSize === ing.packSize;
  return samePrice && sameSize ? o : null;
}

const overrideIn = (prices, storeId, ingId) => validFor(prices?.[`${storeId}__${ingId}`], storeId, ingId);

function getOverride(storeId, ingId) {
  return overrideIn(sharedPrices, storeId, ingId);
}

// Propunerea ta se vede doar pe telefonul tău, până e aprobată sau respinsă
function getProposal(storeId, ingId) {
  return validFor(myProposals[localKey(storeId, ingId)], storeId, ingId);
}

// Preț pe gram, ml sau bucată
function unitOf(o, ing) {
  return o.price / (o.bulk ? 1000 : o.size || ing.packSize);
}

// Prețul obișnuit: cel comun, altfel cel din date.json; null dacă nu există
function usualUnit(storeId, ing) {
  const o = getOverride(storeId, ing.id);
  if (o) return unitOf(o, ing);
  const base = ing.prices?.[storeId];
  return base == null ? null : base / ing.packSize;
}

// Media variantelor, aprobată de admin: se folosește doar cât e mai scumpă decât prețul obișnuit
function getBrandPrice(storeId, ingId) {
  const o = sharedPrices[`v__${storeId}__${ingId}`];
  const ing = ingById[ingId];
  if (!o || !ing) return null;
  const usual = usualUnit(storeId, ing);
  return usual === null || unitOf(o, ing) > usual ? o : null;
}

// În ordine: varianta ta, propunerea ta, media de marcă (cu bifa), prețul comun, date.json
function priceSource(storeId, ingId) {
  const variant = myVariants[localKey(storeId, ingId)];
  if (variant) return { kind: "variant", o: variant };
  const proposal = getProposal(storeId, ingId);
  if (proposal) return { kind: "proposal", o: proposal };
  const brand = brandMode && getBrandPrice(storeId, ingId);
  if (brand) return { kind: "brand", o: brand };
  const shared = getOverride(storeId, ingId);
  return { kind: shared ? "shared" : "base", o: shared };
}

function applySharedPrices() {
  for (const ing of appData.ingredients) {
    ing.offers = {};
    for (const store of appData.stores) {
      const { o } = priceSource(store.id, ing.id);
      const price = o ? o.price : ing.prices?.[store.id];
      if (price == null) continue;
      const bulk = Boolean(o?.bulk);
      ing.offers[store.id] = { price, bulk, size: bulk ? 1000 : o?.size || ing.packSize };
    }
  }
  updateBrandHint();
}

function setBrandMode(on) {
  brandMode = Boolean(on);
  applySharedPrices();
}

// Sub bifa „Cumpăr de marcă” spunem pentru câte produse avem deja prețul mărcii
function updateBrandHint() {
  const hint = document.getElementById("brandHint");
  if (!hint) return;
  const count = appData.ingredients.filter((ing) => appData.stores.some((s) => getBrandPrice(s.id, ing.id))).length;
  hint.textContent = count
    ? tr`Calculează cu prețul mediu al mărcilor, acolo unde îl avem: ${countWord(count, tr("produs"), tr("produse"))} acum.`
    : tr("Încă nu avem prețuri de marcă. Se adună din prețurile trimise de utilizatori; până atunci, calculul e cu cele obișnuite.");
}

// Mesajul apare când bifezi „Cumpăr de marcă” și dispare singur
function flashBrandHint() {
  const hint = document.getElementById("brandHint");
  if (!hint) return;
  clearTimeout(brandHintTimer);
  hint.hidden = !document.getElementById("brand").checked;
  if (!hint.hidden) brandHintTimer = setTimeout(() => (hint.hidden = true), BRAND_HINT_MS);
}

// Cât plătești într-un magazin: pachete întregi sau, la kg, exact cantitatea necesară
function quoteStore(ing, storeId, neededQty) {
  const offer = ing.offers?.[storeId];
  if (!offer) return null;
  const packs = offer.bulk ? 0 : Math.ceil((neededQty - 1e-9) / offer.size);
  const subtotal = offer.bulk
    ? Math.round((neededQty / 1000) * offer.price * 100) / 100
    : packs * offer.price;
  return { storeId, unitPrice: offer.price, packSize: offer.size, bulk: offer.bulk, packs, subtotal, neededQty };
}

function emptyQuote(ing, storeId, neededQty) {
  const packs = Math.ceil((neededQty - 1e-9) / ing.packSize);
  return { storeId, unitPrice: 0, packSize: ing.packSize, bulk: false, packs, subtotal: 0, neededQty };
}

function quantityParts(i) {
  // \u00a0 = spațiu care nu rupe rândul: cantitatea și unitatea rămân împreună
  const tie = (text) => text.replace(/ /g, "\u00a0");
  if (i.bulk) return { buy: tr`La kg: cumperi ${tie(listQty(i.neededQty, i.id))}`, more: `${tie(formatLei(i.unitPrice))}/kg` };
  return {
    buy: tie(packText(i)),
    more: tr`${packPriceText(i)}folosești\u00a0${tie(listQty(i.neededQty, i.id))}`
  };
}

// Prețul de dinaintea lui „folosești”, la mai multe pachete. Când ele sunt adunate („3 kg”, „2 legături”),
// un pachet înseamnă 1 kg, 1 l sau o bucată: scriem așa, ca să fie clar la ce se referă prețul
function packPriceText(i) {
  if (i.packs <= 1) return "";
  const price = formatLei(i.unitPrice).replace(/ /g, "\u00a0");
  if (!isAdded(i)) return tr`${price}/pachet\u00a0· `;
  const { unit } = ingById[i.id];
  const one = unit === "g" ? "kg" : unit === "ml" ? "l" : isBunch(i.id) ? tr("legătură") : LANG === "en" ? "pc" : "buc";
  return `${price}/${one}\u00a0· `;
}

function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit", year: "numeric" });
}

// „miercuri, 30.12.2026, 15:05”
function formatDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.toLocaleDateString(LOCALE, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  return `${day}, ${d.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" })}`;
}

// Data la care au fost luate prețurile din date.json (se schimbă la actualizarea lunară)
function basePricesText() {
  const date = formatDate(appData.pricesDate);
  if (!date) return "";
  return priceCity() === CAPITAL ? tr`Prețuri de bază din ${date}` : tr`Prețuri de bază din București, ${date}`;
}

function basePricesHtml() {
  const text = basePricesText();
  return text ? `<span class="store-updated">${text}</span>` : "";
}

// Un preț editat de peste două luni trebuie verificat din nou
function isOldPrice(at) {
  const limit = new Date();
  limit.setMonth(limit.getMonth() - 2);
  return Boolean(at) && new Date(at) < limit;
}

function updatedPriceHtml(storeId, ingId) {
  const { kind, o } = priceSource(storeId, ingId);
  if (!o) return "";
  if (kind === "variant") return `<div class="updated-note pending">${tr`Prețul tău (variantă mai scumpă)`}</div>`;
  if (kind === "brand") return `<div class="updated-note">${tr`Preț de marcă (medie) ${formatDate(o.at)}`}</div>`;
  const mine = kind === "proposal";
  const ing = ingById[ingId];
  const otherSize = o.bulk || (o.size != null && o.size !== ing.packSize);
  const initialSize = otherSize ? tr` pentru ${listQty(ing.packSize, ingId)}` : "";
  const initial = o.base === null ? "" : tr` (inițial ${formatLei(o.base)}${initialSize})`;
  const old = !mine && isOldPrice(o.at);
  const label = mine ? tr("Propunerea ta · așteaptă aprobare") : tr`Preț actualizat ${formatDate(o.at)}`;
  const warning = old ? tr(" · are peste 2 luni, verifică la raft") : "";
  return `<div class="updated-note${mine || old ? " pending" : ""}">${label}${initial}${warning}</div>`;
}

// Întoarce true dacă trebuie reafișată lista
async function syncSharedPrices() {
  const city = priceCity();
  const wasFailed = pricesSyncFailed;
  const wasBlocked = pricesBlocked;
  // Întâi propunerile decise, apoi prețurile: la aprobare prețul se scrie înainte de ștergere
  const decided = await findDecidedProposals();
  const savedAtStart = savedCount;
  try {
    const { ok, status, data } = await requestJson(`${priceUrl(city)}?key=${FIREBASE_API_KEY}`, {
      cache: "no-store"
    });
    const noDocumentYet = status === 404 && data.error?.status === "NOT_FOUND";
    if (!noDocumentYet && !(ok && data.name)) throw new Error(`HTTP ${status}`);
    if (savedAtStart !== savedCount || city !== priceCity()) return false; // între timp s-a salvat sau s-a schimbat orașul
    const next = parsePriceDoc(data);
    const changed = JSON.stringify(next) !== JSON.stringify(sharedPrices);
    const dropped = dropProposals(decided);
    if (changed) setSharedPrices(next);
    pricesSyncFailed = false;
    pricesBlocked = false;
    if (wasBlocked) updateBlockedNote();
    return changed || dropped || wasFailed;
  } catch (err) {
    pricesSyncFailed = true;
    pricesBlocked = refusedByBlocker(err);
    if (pricesBlocked !== wasBlocked) updateBlockedNote();
    return !wasFailed || pricesBlocked !== wasBlocked;
  }
}

// Mesajul de sus, când prețurile noi nu vin din cauza verificării blocate
function updateBlockedNote() {
  const box = document.getElementById("results");
  box.querySelector(".blocker-note")?.remove();
  if (!pricesBlocked) return;
  box.insertAdjacentHTML("afterbegin", `<div class="card notice blocker-note" role="status">⚠ ${tr`Nu am putut prelua prețurile noi. Dacă ai un blocant de reclame, oprește-l pentru acest site și redeschide aplicația.`}</div>`);
}

// Pe net slab nu ținem omul pe loc: după câteva secunde mergem mai departe cu prețurile salvate
async function syncBeforePlanning(maxWaitMs = 2500) {
  let tooLate = false;
  const sync = Promise.all([syncSharedPrices(), syncRecipes()]).then(([prices, recipes]) => {
    if (!tooLate) return;
    if (prices) refreshDisplayedPrices();
    else if (recipes) onRecipesChanged();
  });
  await Promise.race([sync, new Promise((resolve) => setTimeout(resolve, maxWaitMs))]);
  tooLate = true;
}

// Actualizează lista afișată: aceleași rețete și același magazin pentru fiecare produs
function refreshDisplayedPrices() {
  if (!lastResult) return;
  for (const g of lastResult.storeGroups) {
    for (const c of g.categories) {
      for (const i of c.items) {
        const ing = ingById[i.id];
        Object.assign(i, quoteStore(ing, g.storeId, i.neededQty) || emptyQuote(ing, g.storeId, i.neededQty));
      }
    }
  }
  updateAutonomy(lastResult);
  redraw();
}

// Reafișează lista păstrând categoriile închise și rețetele deschise de utilizator
function redraw() {
  if (!lastResult) return;
  const box = document.getElementById("results");
  const closedCats = new Set([...box.querySelectorAll("details.shop-cat:not([open])")].map((d) => d.dataset.key));
  // cardurile deja afișate își păstrează starea; cele noi apar cu starea implicită (azi: deschise)
  const recipeOpen = new Map([...box.querySelectorAll("details.recipe-card")].map((d) => [d.dataset.key, d.open]));
  const stockOpen = Boolean(box.querySelector("details.stock-box[open]"));
  const kept = new Set([...box.querySelectorAll("details[data-keep][open]")].map((d) => d.dataset.keep));
  renderResults(lastResult);
  box.querySelectorAll("details[data-keep]").forEach((d) => (d.open = kept.has(d.dataset.keep)));
  const stockBox = box.querySelector("details.stock-box");
  if (stockBox) stockBox.open = stockOpen;
  box.querySelectorAll("details.shop-cat").forEach((d) => (d.open = !closedCats.has(d.dataset.key)));
  box.querySelectorAll("details.recipe-card").forEach((d) => (d.open = recipeOpen.get(d.dataset.key) ?? d.open));
}

// Totalurile numără doar ce ai de cumpărat (fără ce ai deja în casă)
function updateTotals(result) {
  recheckPantry(result);
  let total = 0;
  for (const g of result.storeGroups) {
    g.subtotal = 0;
    for (const c of g.categories) {
      c.subtotal = c.items.reduce((sum, i) => sum + (pantry.has(i.id) ? 0 : i.subtotal), 0);
      g.subtotal += c.subtotal;
    }
    total += g.subtotal;
  }
  result.totalCost = total;
  result.remainingBudget = Math.max(0, result.budget - total);
  result.actualCostPerPersonDay =
    total / (result.people * Math.max(0.01, result.coveredMeals / result.mealsPerDay));
}

/* ----- Bife în magazin și „Am deja în casă” ----- */

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStored(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Fără stocare locală, bifele rămân valabile doar până la închiderea paginii
  }
}

function loadMarks() {
  const savedCart = readStored(CART_KEY);
  cart = { day: savedCart?.day || "", items: savedCart?.items || {} };
  const savedPantry = readStored(PANTRY_KEY);
  // versiunile vechi păstrau o listă simplă, fără zi
  const items = Array.isArray(savedPantry) ? Object.fromEntries(savedPantry.map((id) => [id, ""])) : savedPantry?.items || {};
  pantry = new Map(Object.entries(items).filter(([id]) => ingById[id]));
  pantryAsk = new Set((savedPantry?.ask || []).filter((id) => ingById[id]));
  pantryQty = new Map(Object.entries(savedPantry?.qty || {}).filter(([id, qty]) => (pantry.has(id) || pantryAsk.has(id)) && qty > 0));
}

function savePantry() {
  writeStored(PANTRY_KEY, { items: Object.fromEntries(pantry), ask: [...pantryAsk], qty: Object.fromEntries(pantryQty) });
}

function listItems(result) {
  return result.storeGroups.flatMap((g) => g.categories.flatMap((c) => c.items));
}

// Doar ce mai e de cumpărat, pe magazine și categorii
function groupsToBuy(result) {
  return result.storeGroups
    .map((g) => ({
      ...g,
      categories: g.categories
        .map((c) => ({ ...c, items: c.items.filter((i) => !pantry.has(i.id)) }))
        .filter((c) => c.items.length)
    }))
    .filter((g) => g.categories.length);
}

// Bifa rămâne cât timp ai în coș cel puțin atât cât cere lista
function isInCart(item) {
  const qty = cart.items[item.id];
  return qty !== undefined && item.neededQty <= qty + 1e-9;
}

function setInCart(item, checked) {
  if (checked) {
    cart.items[item.id] = item.bulk ? item.neededQty : item.packs * item.packSize;
    cart.day = new Date().toDateString();
  } else {
    delete cart.items[item.id];
  }
  writeStored(CART_KEY, cart);
}

function clearCart() {
  cart = { day: "", items: {} };
  writeStored(CART_KEY, null);
}

// Cât cere lista de acum dintr-un produs (cu tot cu ce se ia din cămară)
const neededFor = (item) => item.neededQty + (item.fromStock || 0);

function togglePantry(ingId) {
  pantryAsk.delete(ingId);
  pantryQty.delete(ingId);
  if (pantry.has(ingId)) {
    pantry.delete(ingId);
  } else {
    pantry.set(ingId, new Date().toDateString());
    const item = lastResult && listItems(lastResult).find((i) => i.id === ingId);
    if (item) pantryQty.set(ingId, neededFor(item));
    delete cart.items[ingId];
    writeStored(CART_KEY, cart);
  }
  savePantry();
}

// Marcajul „Am deja în casă” a fost pentru o cantitate: la peste 10% în plus, întrebăm din nou
function recheckPantry(result) {
  let changed = false;
  for (const item of listItems(result)) {
    const had = pantryQty.get(item.id);
    if (!had || !pantry.has(item.id) || neededFor(item) <= had * 1.1 + 1e-9) continue;
    pantry.delete(item.id);
    pantryAsk.add(item.id);
    changed = true;
  }
  if (changed) savePantry();
}

// La un plan nou, ce ai marcat în altă zi sau înainte de cumpărături poate s-a terminat
function askAboutPantry(afterShopping) {
  const today = new Date().toDateString();
  for (const [id, day] of pantry) {
    if (day !== today || afterShopping) {
      pantry.delete(id);
      pantryAsk.add(id);
    }
  }
  savePantry();
}

function askedItems(result) {
  return listItems(result).filter((i) => pantryAsk.has(i.id));
}

// Până confirmi, produsele rămân pe listă și în total
function pantryAskHtml(result) {
  const asked = askedItems(result);
  if (!asked.length) return "";
  const rows = asked
    .map((i) => `
        <li class="shop-item">
          <div class="shop-info">
            <strong>${escapeHtml(listName(i.id))}</strong>
            <div class="muted">${tr`planul cere ${listQty(neededFor(i), i.id)}${pantryQty.has(i.id) ? tr` · ai bifat pentru ${listQty(pantryQty.get(i.id), i.id)}` : ""}`}</div>
          </div>
          <button type="button" class="link-btn ask-yes" data-ing="${escapeHtml(i.id)}">${tr`Da, am`}</button>
          <button type="button" class="link-btn ask-no" data-ing="${escapeHtml(i.id)}">${tr`Nu`}</button>
        </li>`)
    .join("");
  return `
    <div class="pantry-ask">
      <strong>${tr`Mai ai în casă?`}</strong> <span class="muted">${tr`· data trecută aveai; până confirmi, sunt pe listă`}</span>
      <ul class="shop-list">${rows}</ul>
      ${asked.length > 1 ? `<button type="button" class="link-btn ask-all">${tr`Le am pe toate`}</button>` : ""}
    </div>`;
}

function shopItemHtml(storeId, i) {
  const inCart = isInCart(i);
  const had = cart.items[i.id];
  const boxId = `cos-${escapeHtml(i.id)}`;
  const moreNote =
    !inCart && had !== undefined
      ? `<div class="updated-note">${tr`În coș ai ${listQty(had, i.id)}; acum îți trebuie mai mult.`}</div>`
      : "";
  const { buy, more } = quantityParts(i);
  const name = escapeHtml(listName(i.id));
  return `
    <li class="shop-item${inCart ? " in-cart" : ""}">
      <input type="checkbox" class="cart-box" id="${boxId}" data-ing="${escapeHtml(i.id)}" aria-label="${tr`Pus în coș: ${name}`}"${inCart ? " checked" : ""} />
      <div class="shop-info buy-info">
        <label class="shop-label" for="${boxId}">
          <strong>${name}</strong>
        </label>
        ${i.fromStock ? `<div class="stock-note">${tr`Plus ${listQty(i.fromStock, i.id)} din cămară`}</div>` : ""}
        ${moreNote}
        ${updatedPriceHtml(storeId, i.id)}
        <details class="item-more" data-keep="item-${escapeHtml(storeId)}-${escapeHtml(i.id)}">
          <summary><span class="muted">${buy}</span><span class="item-more-link" aria-hidden="true"></span></summary>
          <div class="muted">${more}</div>
          ${inCart ? "" : `<button type="button" class="link-btn home-btn" data-ing="${escapeHtml(i.id)}">${tr`Am deja în casă`}</button>`}
        </details>
      </div>
      <button type="button" class="price-btn" data-store="${escapeHtml(storeId)}" data-ing="${escapeHtml(i.id)}" aria-label="${tr`Modifică prețul sau gramajul: ${name}`}">
        <span class="price">${formatLei(i.subtotal)}</span>
        <span class="price-edit-icon" aria-hidden="true">✎</span>
      </button>
    </li>`;
}

function pantryHtml(result) {
  if (!pantry.size) return "";
  const needed = new Map(listItems(result).map((i) => [i.id, i]));
  const rows = [...pantry.keys()]
    .sort((a, b) => needed.has(b) - needed.has(a) || ingById[a].name.localeCompare(ingById[b].name, "ro"))
    .map((id) => {
      const item = needed.get(id);
      return `
        <li class="shop-item">
          <div class="shop-info">
            <strong>${escapeHtml(listName(id))}</strong>
            <div class="muted">${item ? tr`planul cere ${listQty(item.neededQty + (item.fromStock || 0), id)}` : tr("nu e în lista de acum")}</div>
          </div>
          <button type="button" class="link-btn home-btn" data-ing="${escapeHtml(id)}">${tr`Nu mai am`}</button>
        </li>`;
    })
    .join("");
  return `
    <div class="pantry-box">
      <strong>${tr`Ai deja în casă`}</strong> <span class="muted">${tr`· nu intră în total`}</span>
      <ul class="shop-list">${rows}</ul>
    </div>`;
}

function wireShoppingMarks() {
  const box = document.getElementById("results");

  box.addEventListener("keydown", (e) => {
    if (e.target.id !== "ownInput" || e.key !== "Enter") return;
    e.preventDefault();
    box.querySelector("#ownAddBtn").click();
  });

  box.addEventListener("change", (e) => {
    const ownBox = e.target.closest(".own-check");
    if (ownBox) {
      const product = own.find((p) => p.id === ownBox.dataset.own);
      if (!product) return;
      product.done = ownBox.checked ? new Date().toDateString() : "";
      saveOwn();
      redrawAt(".own-products");
      return;
    }
    if (e.target.id === "stockAddId") {
      box.querySelector("#stockAddUnit").textContent = ingById[e.target.value]?.unit || "";
      return;
    }
    const qtyInput = e.target.closest(".stock-qty");
    if (qtyInput && lastResult) {
      const value = readQty(qtyInput.value);
      if (value >= 0 && Number.isFinite(value)) editStock(lastResult, qtyInput.dataset.ing, value);
      redrawAt(".stock-box");
      return;
    }
    const input = e.target.closest(".cart-box");
    if (!input || !lastResult) return;
    const item = listItems(lastResult).find((i) => i.id === input.dataset.ing);
    if (!item) return;
    setInCart(item, input.checked);
    redraw();
  });

  box.addEventListener("click", (e) => {
    const unmark = e.target.closest(".taste-remove");
    if (unmark) {
      setTaste(unmark.dataset.id);
      if (lastResult) redrawAt("#planCard");
      else unmark.closest("li").remove();
      return;
    }
    if (!lastResult) return;
    const home = e.target.closest(".home-btn");
    const gone = e.target.closest(".stock-gone");
    const removed = e.target.closest(".stock-remove");
    const yes = e.target.closest(".ask-yes");
    const no = e.target.closest(".ask-no");
    if (home || yes) {
      togglePantry((home || yes).dataset.ing);
      redraw();
    } else if (e.target.closest(".recent-keep")) {
      keepRecent(lastResult);
      redraw();
    } else if (e.target.closest(".recent-cooked")) {
      forgetRecent();
      redraw();
    } else if (no) {
      pantryAsk.delete(no.dataset.ing);
      pantryQty.delete(no.dataset.ing);
      savePantry();
      redraw();
    } else if (e.target.closest(".ask-all")) {
      askedItems(lastResult).forEach((i) => togglePantry(i.id));
      redraw();
    } else if (gone) {
      stockGone(lastResult, gone.dataset.ing);
      redrawAt(".from-stock-box, .store-group");
    } else if (removed) {
      editStock(lastResult, removed.dataset.ing, 0);
      redrawAt(".stock-box");
    } else if (e.target.closest("#stockAddBtn")) {
      const id = box.querySelector("#stockAddId").value;
      const qty = readQty(box.querySelector("#stockAddQty").value);
      const valid = Boolean(ingById[id]) && qty >= 0.1 && Number.isFinite(qty);
      box.querySelector("#stockAddError").hidden = valid;
      if (!valid) return;
      addStock(lastResult, id, qty);
      redrawAt(".stock-add");
    } else if (e.target.closest(".own-remove")) {
      own = own.filter((p) => p.id !== e.target.closest(".own-remove").dataset.own);
      saveOwn();
      redrawAt(".own-products");
    } else if (e.target.closest("#ownAddBtn")) {
      addOwn(box.querySelector("#ownInput").value);
      redrawAt(".own-products");
      box.querySelector("#ownInput")?.focus();
    } else if (e.target.closest("#newMenuBtn")) {
      otherMenu();
    } else if (e.target.closest("#shoppedBtn")) {
      markShopped(lastResult);
      redrawAt("#shoppedBtn, .shopped-note");
    } else if (e.target.closest("#shoppedMoreBtn")) {
      markShoppedMore(lastResult);
      redrawAt("#shoppedBtn, .shopped-note");
    } else if (e.target.closest("#undoShoppedBtn")) {
      undoShopped(lastResult);
      redrawAt("#shoppedBtn, .shopped-note");
    } else if (e.target.closest("#clearStockBtn") && window.confirm(tr("Golești cămara?"))) {
      clearStock(lastResult);
      redrawAt("#shoppedBtn, .shopped-note");
    } else if (e.target.closest("#clearCartBtn") && window.confirm(tr("Ștergi toate bifele?"))) {
      clearCart();
      own.forEach((p) => (p.done = ""));
      saveOwn();
      redraw();
    }
  });
}

/* ----- Cămara: ce îți rămâne după cumpărături ----- */

// Ținem minte doar ce nu se strică repede. Legumele de păstrat și ouăle: 2 săptămâni; uscatele: 3 luni.
// Lactatele, pâinea, carnea, peștele proaspăt și restul legumelor se cumpără de fiecare dată
const KEEP_FRESH = new Set([
  "oua", "cartofi", "cartofi_dulci", "ceapa", "usturoi", "morcov", "varza", "varza_murata",
  "dovleac", "telina", "mere", "lamaie", "ghimbir"
]);
const KEEP_CATEGORIES = new Set(["cereale", "condimente", "altele", "ulei_sosuri", "congelate", "conserve"]);
const KEEP_ALSO = new Set([
  "pesmet", "pesmet_fg", "soia_texturata", "prune_uscate", "curmale", "caise_uscate", "stafide", "ton_conserva", "creveti"
]);
const DAY_MS = 86400000;
const FRESH_DAYS = 7; // atât ținem minte ce se strică repede și e totuși în cămară
const RECENT_DAYS = 2; // atât după cumpărături mai întrebăm dacă ai gătit

function keepDays(id) {
  const ing = ingById[id];
  if (!ing || id === "bors") return 0; // borșul proaspăt ține doar câteva zile
  if (KEEP_FRESH.has(id)) return 14;
  return KEEP_CATEGORIES.has(getIngredientCategory(ing)) || KEEP_ALSO.has(id) ? 90 : 0;
}

// Cât merită ținut minte dintr-un rest: conservele doar nedesfăcute, iar firimiturile deloc
function keptQty(id, qty, packSize) {
  const ing = ingById[id];
  const sealedOnly = getIngredientCategory(ing) === "conserve" || id === "ton_conserva";
  const left = sealedOnly ? Math.floor(qty / packSize + 1e-6) * packSize : qty;
  return left >= (ing.unit === "buc" ? 0.5 : 5) ? Math.round(left * 10) / 10 : 0;
}

// Doar ce mai e bun. `until` îl are doar ce se strică repede, pus în cămară la cererea ta
function freshStock() {
  const now = Date.now();
  return Object.fromEntries(
    Object.entries(stock).filter(([id, e]) => {
      if (!ingById[id] || !(e?.qty > 0)) return false;
      return now <= (e.until || (keepDays(id) ? e.at + keepDays(id) * DAY_MS : 0));
    })
  );
}

function stockQty() {
  return Object.fromEntries(Object.entries(freshStock()).map(([id, e]) => [id, e.qty]));
}

function loadStock() {
  const saved = readStored(STOCK_KEY);
  stock = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  const shopping = readStored(RECENT_KEY);
  recent = shopping?.bought ? shopping : null;
}

function saveStock() {
  writeStored(STOCK_KEY, Object.keys(stock).length ? stock : null);
}

// Cât rulează `fn`, calculul coșului scade din necesar cantitățile din `qty`
function withStock(qty, fn) {
  const previous = planStock;
  planStock = qty || {};
  try {
    return fn();
  } finally {
    planStock = previous;
  }
}

function stockTaken(assignments) {
  return Object.fromEntries(
    Object.entries(assignments)
      .filter(([, a]) => a.fromStock > 0)
      .map(([id, a]) => [id, a.fromStock])
  );
}

// Ce ia lista din cămară (fără ce ai marcat între timp „Am deja în casă”)
function takenFromStock(result) {
  return Object.entries(result.fromStock || {})
    .filter(([id]) => ingById[id] && !pantry.has(id))
    .sort(([a], [b]) => ingById[a].name.localeCompare(ingById[b].name, "ro"));
}

// Cămara după mesele din plan = ce aveai + ce ai luat − cât cer mesele
function applyShopping(result) {
  const { at, before, bought, manual, boughtAt = {} } = result.shopped;
  const need = slotCounts(planSlots(result), result.people);
  const listed = new Map(listItems(result).map((i) => [i.id, i]));
  for (const id of new Set([...Object.keys(before), ...Object.keys(bought), ...Object.keys(need)])) {
    // ce ai corectat de mână sau ai marcat „în casă” rămâne cum e
    const until = before[id]?.until; // se strică repede, dar l-ai pus tu în cămară
    if (manual[id] || pantry.has(id) || (!keepDays(id) && !until)) continue;
    const used = need[id] || 0;
    const got = until ? 0 : bought[id] || 0; // din ce se strică repede nu ținem minte ce cumperi
    if (!used && !got) {
      if (before[id]) stock[id] = before[id];
      continue;
    }
    const left = keptQty(id, (before[id]?.qty || 0) + got - used, listed.get(id)?.packSize || ingById[id].packSize);
    if (left) stock[id] = { qty: left, at: got ? boughtAt[id] || at : before[id].at, ...(until && { until }) };
    else delete stock[id];
  }
  saveStock();
}

// Bifat după „Am făcut cumpărăturile”: a doua tură de cumpărături
function boughtSince(result) {
  return Object.entries(cart.items).filter(
    ([id, qty]) => ingById[id] && !pantry.has(id) && qty > (result.shopped.bought[id] || 0) + 1e-9
  );
}

// „Am mai cumpărat”: ce ai bifat în plus intră în cămară, prima tură rămâne
function markShoppedMore(result) {
  const now = Date.now();
  const shopped = result.shopped;
  shopped.boughtAt = shopped.boughtAt || {};
  for (const [id, qty] of boughtSince(result)) {
    // corectat de mână între timp: adăugăm doar ce ai luat în plus peste ce ai spus
    if (shopped.manual[id] && keepDays(id)) {
      stock[id] = { qty: Math.round(((freshStock()[id]?.qty || 0) + qty - (shopped.bought[id] || 0)) * 10) / 10, at: now };
    }
    shopped.bought[id] = qty;
    shopped.boughtAt[id] = now;
    pantryAsk.delete(id);
    pantryQty.delete(id);
  }
  savePantry();
  saveStock();
  if (recent?.at === shopped.at) {
    recent = { ...recent, bought: { ...shopped.bought } };
    saveRecent();
  }
  shopped.own = [...(shopped.own || []), ...own.filter((p) => p.done)];
  own = own.filter((p) => !p.done);
  saveOwn();
  applyShopping(result);
}

// „Am făcut cumpărăturile”: dacă ai bifat ceva, numărăm doar ce e bifat; altfel toată lista
function markShopped(result) {
  const items = listItems(result).filter((i) => !pantry.has(i.id));
  const ticked = items.filter((i) => cart.items[i.id] !== undefined);
  const bought = ticked.length
    ? ticked.map((i) => [i.id, cart.items[i.id]])
    : items.map((i) => [i.id, i.bulk ? i.neededQty : i.packs * i.packSize]);
  // bifate în coș, dar ieșite între timp de pe listă (ex. după „Schimbă rețeta”): tot le-ai cumpărat
  const onList = new Set(listItems(result).map((i) => i.id));
  bought.push(...Object.entries(cart.items).filter(([id]) => ingById[id] && !onList.has(id) && !pantry.has(id)));
  result.shopped = { at: Date.now(), before: freshStock(), bought: Object.fromEntries(bought), manual: {} };
  // ce ai cumpărat ține de cămară de acum, nu mai întrebăm de el
  bought.forEach(([id]) => {
    pantryAsk.delete(id);
    pantryQty.delete(id);
  });
  savePantry();
  recent = { ...result.shopped, before: { ...result.shopped.before }, manual: {} };
  saveRecent();
  result.shopped.own = own.filter((p) => p.done);
  own = own.filter((p) => !p.done);
  saveOwn();
  rememberMenu(result, result.shopped.at + RECENT_DAYS * DAY_MS);
  // Fără nicio bifă înseamnă că ai luat tot: bifăm lista, ca după o schimbare de rețetă să se vadă
  // ce mai ai de cumpărat
  if (!ticked.length) {
    items.forEach((i) => setInCart(i, true));
    result.shopped.autoTicked = items.map((i) => i.id);
  }
  applyShopping(result);
}

function undoShopped(result) {
  const { before, manual } = result.shopped;
  const next = { ...before };
  // ce ai corectat de mână după cumpărături rămâne cum ai pus
  for (const id of Object.keys(manual)) {
    if (stock[id]) next[id] = stock[id];
    else delete next[id];
  }
  stock = next;
  saveStock();
  forgetRecent();
  forgetMenu(result.shopped.at + RECENT_DAYS * DAY_MS);
  const today = new Date().toDateString();
  own.push(...(result.shopped.own || []).map((p) => ({ ...p, done: today })));
  saveOwn();
  for (const id of result.shopped.autoTicked || []) delete cart.items[id];
  writeStored(CART_KEY, cart);
  delete result.shopped;
  if (Object.keys(manual).length) {
    result.stock = stockQty();
    recomputePlan(result);
  }
}

// „Nu mai am” pe lista de acum: ce se scădea nu există, deci se cumpără
function stockGone(result, id) {
  delete stock[id];
  saveStock();
  delete result.stock?.[id];
  delete result.shopped?.before[id];
  noteByHand(id);
  recomputePlan(result);
}

// Ai spus tu cât ai din ceva: lista de acum (sau cămara de după cumpărături) ține cont
function stockSetByHand(result, id) {
  saveStock();
  noteByHand(id);
  if (result.shopped) {
    result.shopped.manual[id] = true; // după cumpărături, în cămară e ce spui tu
  } else {
    result.stock = stockQty();
    recomputePlan(result);
  }
}

// Cantitate corectată în „Cămara ta” (0 = șterge)
function editStock(result, id, qty) {
  if (qty > 0) stock[id] = { ...stock[id], qty, at: stock[id]?.at || Date.now() };
  else delete stock[id];
  stockSetByHand(result, id);
}

// „Adaugă în cămară”: se adună la ce aveai deja
function addStock(result, id, qty) {
  const at = Date.now();
  stock[id] = { qty: Math.round(((freshStock()[id]?.qty || 0) + qty) * 10) / 10, at };
  // carnea, lactatele și legumele proaspete nu țin cât restul
  if (!keepDays(id)) stock[id].until = at + FRESH_DAYS * DAY_MS;
  // cantitatea spune mai mult decât „Am deja în casă”
  if (!result.shopped) pantry.delete(id);
  pantryAsk.delete(id);
  pantryQty.delete(id);
  savePantry();
  stockSetByHand(result, id);
}

function clearStock(result) {
  stock = {};
  saveStock();
  forgetRecent();
  delete result.shopped;
  result.stock = {};
  recomputePlan(result);
}

/* ----- „Ai gătit ce ai cumpărat?” (plan nou în primele zile după cumpărături) ----- */

function saveRecent() {
  writeStored(RECENT_KEY, recent);
}

function forgetRecent() {
  recent = null;
  saveRecent();
}

// Ce spui tu despre un produs rămâne: nu-l mai refacem din ultimele cumpărături
function noteByHand(id) {
  if (!recent) return;
  recent.manual[id] = true;
  saveRecent();
}

// Cât ar fi acum în casă dacă n-ai fi gătit nimic
function uncookedQty(id) {
  return Math.round(((recent.before[id]?.qty || 0) + (recent.bought[id] || 0)) * 10) / 10;
}

// Ce cere din nou lista, deși l-ai avea dacă n-ai fi gătit (ce se strică repede, primul)
function askedAgain(result) {
  if (result.shopped || !recent || Date.now() - recent.at >= RECENT_DAYS * DAY_MS) return [];
  const have = stockQty();
  return groupsToBuy(result)
    .flatMap((g) => g.categories.flatMap((c) => c.items))
    .filter((i) => !recent.manual[i.id] && uncookedQty(i.id) > (have[i.id] || 0))
    .sort((a, b) => Boolean(keepDays(a.id)) - Boolean(keepDays(b.id)));
}

function recentAskHtml(result) {
  const names = askedAgain(result).map((i) => i.name);
  if (!names.length) return "";
  const startOfDay = (time) => new Date(time).setHours(0, 0, 0, 0);
  const daysAgo = Math.round((startOfDay(Date.now()) - startOfDay(recent.at)) / DAY_MS);
  const when = [tr("azi"), tr("ieri")][daysAgo] || tr("alaltăieri");
  const more = names.length > 8 ? tr` și încă ${names.length - 8}` : "";
  return `
    <div class="recent-ask">
      <strong>${tr`Ai gătit din cumpărăturile de ${when}?`}</strong>
      <p>${tr`Dacă nu, scot de pe listă ce ai deja: ${escapeHtml(names.slice(0, 8).join(", "))}${more}.`}</p>
      <button type="button" class="link-btn recent-keep">${tr`Nu, le am încă`}</button>
      <button type="button" class="link-btn recent-cooked">${tr`Da, am gătit`}</button>
    </div>`;
}

// „Nu, le am încă”: nimic n-a intrat în mâncare, deci cămara = ce aveai + ce ai luat
function keepRecent(result) {
  const { at, before, bought, manual } = recent;
  for (const id of new Set([...Object.keys(before), ...Object.keys(bought)])) {
    if (manual[id] || pantry.has(id) || !ingById[id]) continue;
    if (!bought[id]) {
      stock[id] = before[id];
      continue;
    }
    const until = keepDays(id) ? 0 : at + FRESH_DAYS * DAY_MS;
    stock[id] = { qty: uncookedQty(id), at, ...(until && { until }) };
  }
  saveStock();
  forgetRecent();
  result.stock = stockQty();
  recomputePlan(result);
}

// Ce se ia din cămară stă deasupra listei, ca să poți spune repede „Nu mai am”
function fromStockHtml(result) {
  const taken = takenFromStock(result);
  if (!taken.length) return "";
  const rows = taken
    .map(([id, qty]) => `
        <li class="shop-item">
          <div class="shop-info">
            <strong>${escapeHtml(listName(id))}</strong>
            <span class="muted">${listQty(qty, id)}</span>
          </div>
          <button type="button" class="link-btn stock-gone" data-ing="${escapeHtml(id)}">${tr`Nu mai am`}</button>
        </li>`)
    .join("");
  return `
    <div class="from-stock-box">
      <strong>${tr`Din cămară`}</strong> <span class="muted">${tr`· nu plătești aceste cantități`}</span>
      <ul class="shop-list">${rows}</ul>
    </div>`;
}

function shoppedHtml(result) {
  if (result.shopped) {
    const extra = boughtSince(result).length + own.filter((p) => p.done).length;
    const more = extra
      ? `<button type="button" id="shoppedMoreBtn" class="btn-secondary shopped-btn">${tr`✓ Am mai cumpărat: adaugă în cămară (${countWord(extra, tr("produs"), tr("produse"))})`}</button>`
      : "";
    return `<div class="shopped-note">${tr`✓ Am notat în cămară ce îți rămâne după acest plan.`}
      <button type="button" id="undoShoppedBtn" class="link-btn">${tr`Anulează`}</button></div>${more}`;
  }
  return `<button type="button" id="shoppedBtn" class="btn-secondary shopped-btn">${tr`✓ Am făcut cumpărăturile`}</button>
    <p class="muted shopped-hint">${tr`Notez ce îți rămâne, ca data viitoare să nu cumperi din nou.`}</p>`;
}

/* ----- Suma de pe bon ----- */

const RECEIPTS_SIZE = 20; // câte bonuri ținem minte
const RECEIPT_KIND = { mancare: tr("doar mâncare"), casa: tr("cu produse pentru casă") };

const readReceipts = () => {
  const list = readStored(RECEIPTS_KEY);
  return Array.isArray(list) ? list.filter((r) => Number.isFinite(r?.sum)) : [];
};

// „236,40”, „236.40” sau „1.236,40 lei”; null dacă nu e o sumă
function parseLei(text) {
  let t = String(text).toLowerCase().replace(/lei|ron|\s/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  return /^\d{1,5}(\.\d{1,2})?$/.test(t) && Number(t) > 0 ? Number(t) : null;
}

// Bonurile planului de acum se adună (poate ai cumpărat din două magazine)
function receiptSummaryHtml(result) {
  const mine = readReceipts().filter((r) => r.planAt === (result.at ?? null));
  if (!mine.length) return "";
  const paid = mine.reduce((sum, r) => sum + r.sum, 0);
  const label = mine.length > 1 ? tr`Pe cele ${mine.length} bonuri` : tr("Pe bon");
  if (mine.some((r) => r.kind !== "mancare")) {
    return `<p class="receipt-summary">${tr`${label}: <strong>${formatLei(paid)}</strong>, cu tot cu produse pentru casă, așa că nu compar cu estimarea.`}</p>`;
  }
  const estimate = mine[mine.length - 1].estimate;
  const diff = Math.round((paid - estimate) * 100) / 100;
  const left = Math.round((result.budget - paid) * 100) / 100;
  const against = diff
    ? tr`cu ${formatLei(Math.abs(diff))} mai ${diff > 0 ? tr("mult") : tr("puțin")} decât estimarea (${formatLei(estimate)})`
    : tr("exact cât estimarea");
  return `<p class="receipt-summary">${label}: <strong>${formatLei(paid)}</strong>, ${against}.<br>
    ${tr`Din bugetul de ${formatLei(result.budget)} ${left >= 0 ? `${tr`îți rămân <strong>${formatLei(left)}</strong>`}` : `${tr`ai depășit cu <strong>${formatLei(-left)}</strong>`}`}.`}</p>`;
}

function receiptHistoryHtml() {
  const list = readReceipts();
  if (!list.length) return "";
  const day = (at) => new Date(at).toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit" });
  const rows = list
    .map(
      (r, i) => `<li class="stock-row"><span class="stock-name">${day(r.at)} · ${formatLei(r.sum)}
        <span class="muted">${RECEIPT_KIND[r.kind] || ""}</span></span>
        <button type="button" class="link-btn receipt-remove" data-i="${i}">${tr`Șterge`}</button></li>`
    )
    .reverse()
    .join("");
  return `<details class="receipt-history" data-keep="receipts"><summary>${tr`Ultimele bonuri (${list.length})`}</summary><ul>${rows}</ul></details>`;
}

function receiptHtml(result) {
  return `<div class="receipt-box">
    <label for="receiptInput">${tr`Suma de pe bon (lei)`}</label>
    <div class="receipt-field">
      <input id="receiptInput" type="text" inputmode="decimal" autocomplete="off" placeholder="${tr`ex. 236,40`}" value="${escapeHtml(receiptDraft)}" />
      <button type="button" id="receiptSendBtn" aria-label="${tr`Trimite suma de pe bon`}">➤</button>
    </div>
    <p class="receipt-error" hidden>${tr`Scrie suma în lei, de exemplu 236,40.`}</p>
    ${receiptSummaryHtml(result)}
    ${receiptHistoryHtml()}
  </div>`;
}

function openReceiptDialog() {
  const dialog = document.getElementById("receiptDialog");
  const input = document.getElementById("receiptInput");
  const sum = parseLei(input.value);
  input.closest(".receipt-box").querySelector(".receipt-error").hidden = sum !== null;
  // index.html mai vechi (din cache) nu are fereastra
  if (sum === null || !dialog) return input.focus();
  pendingReceipt = sum;
  dialog.querySelector("#receiptDialogSum").textContent = tr`Bon de ${formatLei(sum)}.`;
  dialog.showModal();
}

function saveReceipt(kind) {
  const list = readReceipts();
  list.push({ at: Date.now(), planAt: lastResult.at ?? null, sum: pendingReceipt, kind, estimate: lastResult.totalCost });
  writeStored(RECEIPTS_KEY, list.slice(-RECEIPTS_SIZE));
  receiptDraft = "";
  redrawAt(".receipt-box");
}

function wireReceipts() {
  const box = document.getElementById("results");
  box.addEventListener("input", (e) => {
    if (e.target.id === "receiptInput") receiptDraft = e.target.value;
  });
  box.addEventListener("keydown", (e) => {
    if (e.target.id !== "receiptInput" || e.key !== "Enter") return;
    e.preventDefault();
    openReceiptDialog();
  });
  box.addEventListener("click", (e) => {
    if (!lastResult) return;
    const remove = e.target.closest(".receipt-remove");
    if (e.target.closest("#receiptSendBtn")) openReceiptDialog();
    else if (remove) {
      const list = readReceipts();
      list.splice(Number(remove.dataset.i), 1);
      writeStored(RECEIPTS_KEY, list.length ? list : null);
      redrawAt(".receipt-box");
    }
  });
  document.getElementById("receiptDialog")?.addEventListener("click", (e) => {
    const button = e.target.closest("[data-kind]");
    if (!button) return;
    e.currentTarget.close();
    if (button.dataset.kind && lastResult) saveReceipt(button.dataset.kind);
  });
}

// Produsele pentru „Adaugă în cămară”, pe categorii
function stockOptionsHtml() {
  const groups = new Map();
  Object.values(ingById)
    .sort((a, b) => a.name.localeCompare(b.name, "ro"))
    .forEach((ing) => {
      const category = getIngredientCategory(ing);
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push(`<option value="${escapeHtml(ing.id)}">${escapeHtml(ing.name)}</option>`);
    });
  return [...groups]
    .sort(([a], [b]) => CATEGORY_META[a].order - CATEGORY_META[b].order)
    .map(([category, options]) => `<optgroup label="${escapeHtml(CATEGORY_META[category].name)}">${options.join("")}</optgroup>`)
    .join("");
}

function stockBoxHtml() {
  const ids = Object.keys(freshStock()).sort((a, b) => ingById[a].name.localeCompare(ingById[b].name, "ro"));
  const rows = ids
    .map((id) => {
      const ing = ingById[id];
      const name = escapeHtml(ing.name);
      return `
        <li class="stock-row">
          <span class="stock-name">${name}</span>
          <input type="text" class="stock-qty" data-ing="${escapeHtml(id)}" value="${dec(Math.round(stock[id].qty * 100) / 100)}" inputmode="decimal" autocomplete="off" aria-label="${tr`Cât mai ai: ${name}`}" />
          <span class="stock-unit">${escapeHtml(unitLabel(ing.unit))}</span>
          <button type="button" class="link-btn stock-remove" data-ing="${escapeHtml(id)}">${tr`Șterge`}</button>
        </li>`;
    })
    .join("");
  const list = ids.length
    ? `<p class="muted">${tr`Corectează cantitatea sau șterge ce nu mai ai. Ouăle și legumele de păstrat le uit după 2 săptămâni, restul după 3 luni.`}</p>
      <ul>${rows}</ul>
      <button type="button" id="clearStockBtn" class="link-btn">${tr`Golește cămara`}</button>`
    : "";
  return `
    <details class="stock-box">
      <summary><strong>${tr`Cămara ta`}</strong> <span class="muted">· ${ids.length ? countWord(ids.length, tr("produs"), tr("produse")) : tr("goală")}</span></summary>
      ${list}
      <div class="stock-add">
        <strong>${tr`Adaugă ce ai deja`}</strong>
        <select id="stockAddId" aria-label="${tr`Produsul pe care îl ai`}">
          <option value="">${tr`Alege produsul…`}</option>${stockOptionsHtml()}
        </select>
        <div class="stock-add-row">
          <input type="text" id="stockAddQty" inputmode="decimal" autocomplete="off" placeholder="${tr`Cât ai`}" aria-label="${tr`Cât ai`}" />
          <span id="stockAddUnit" class="stock-unit"></span>
          <button type="button" id="stockAddBtn" class="btn-secondary">${tr`Adaugă`}</button>
        </div>
        <div id="stockAddError" class="stock-add-error" hidden>${tr`Alege produsul și scrie o cantitate mai mare ca 0.`}</div>
        <p class="muted">${tr`Carnea, lactatele și legumele proaspete adăugate aici le țin minte o săptămână.`}</p>
      </div>
    </details>`;
}

// Reafișează și te ține lângă locul apăsat, chiar dacă lista de deasupra și-a schimbat înălțimea
function redrawAt(selector) {
  const top = document.querySelector(selector)?.getBoundingClientRect().top;
  redraw();
  const el = document.querySelector(selector);
  if (el && top !== undefined) window.scrollBy(0, el.getBoundingClientRect().top - top);
}

// Amprenta lui date.json: dacă fișierul se schimbă, lista păstrată nu se mai folosește
function textStamp(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  return `${text.length}:${hash}`;
}

/* ----- Meniurile recente: ca săptămâna a doua să nu fie la fel ca prima ----- */

const HISTORY_SIZE = 3; // câte meniuri ținem minte
let menuNote = ""; // ce s-a schimbat după „Alt meniu”

const planRecipeIds = (result) => [...new Set(planSlots(result).map((s) => s.recipe.id))].sort();

function readHistory() {
  const history = readStored(HISTORY_KEY);
  return Array.isArray(history) ? history.filter((e) => Array.isArray(e?.ids)) : [];
}

// „from” = de când se evită rețetele: imediat sau, după cumpărături, peste două zile
function rememberMenu(result, from = Date.now()) {
  if (!result?.daySchedule?.length) return;
  const ids = planRecipeIds(result);
  const others = readHistory().filter((e) => e.ids.join() !== ids.join());
  writeStored(HISTORY_KEY, [...others, { ids, from }].slice(-HISTORY_SIZE));
}

function forgetMenu(from) {
  const left = readHistory().filter((e) => e.from !== from);
  writeStored(HISTORY_KEY, left.length ? left : null);
}

function recentRecipes(now = Date.now()) {
  const history = readHistory().filter((e) => e.from <= now);
  return {
    all: new Set(history.flatMap((e) => e.ids)),
    last: new Set(history.length ? history[history.length - 1].ids : [])
  };
}

/* ----- Favorite și „Nu-mi place” ----- */

function readTaste() {
  const saved = readStored(TASTE_KEY);
  const list = (x) => (Array.isArray(x) ? x : []);
  return { fav: list(saved?.fav), hidden: list(saved?.hidden) };
}

// Pune rețeta la „fav” sau „hidden” (nu poate fi în amândouă); fără listă, o scoate de peste tot
function setTaste(id, kind) {
  const taste = readTaste();
  for (const key of ["fav", "hidden"]) taste[key] = taste[key].filter((x) => x !== id);
  if (kind) taste[kind].push(id);
  writeStored(TASTE_KEY, taste.fav.length || taste.hidden.length ? taste : null);
}

// Lista din care poți scoate favoritele sau readuce rețetele ascunse
function tasteBoxHtml() {
  const taste = readTaste();
  const names = new Map(appData.recipes.map((r) => [r.id, r.name]));
  const fav = taste.fav.filter((id) => names.has(id));
  const hidden = taste.hidden.filter((id) => names.has(id));
  if (!fav.length && !hidden.length) return "";
  const rows = (ids, kind, label) =>
    `<ul>${ids
      .map(
        (id) => `<li class="stock-row"><span class="stock-name">${escapeHtml(names.get(id))}</span>
          <button type="button" class="link-btn taste-remove" data-id="${escapeHtml(id)}" data-kind="${kind}">${label}</button></li>`
      )
      .join("")}</ul>`;
  return `<details class="taste-box" data-keep="taste">
    <summary>${tr`Rețete favorite (${fav.length}) și ascunse (${hidden.length})`}</summary>
    ${fav.length ? `<p class="muted">${tr`♥ Favorite: au prioritate în planurile următoare.`}</p>${rows(fav, "fav", tr("Scoate"))}` : ""}
    ${hidden.length ? `<p class="muted">${tr`Rețete ascunse cu „Nu-mi place”: nu mai sunt alese.`}</p>${rows(hidden, "hidden", tr("Arată din nou"))}` : ""}
  </details>`;
}

const wrongInResult = (r) => wrongMeals({ selectedSlots: planSlots(r) }, r.mealsPerDay);

// Cât trece planul peste limitele de ouă și de ingredient principal și câte săptămâni n-au pește
function balanceOf(result) {
  const types = Object.fromEntries(getSlotDefinitions(result.mealsPerDay).map((d) => [d.label, d.mealType]));
  const slots = planSlots(result);
  const over = overLimits(slots, types, slots.length / result.mealsPerDay, mainIngredient);
  const fishless = result.prefs?.diets?.includes("post_peste") ? weeksWithoutFish(slots) : 0;
  return { eggs: over.eggs, main: over.main, fishless };
}

// Meniul fără rețetele recente e bun dacă acoperă aceleași mese, nu repetă mai mult, e la fel de echilibrat
// și folosește bugetul la fel
function isAsGood(result, free) {
  if (result.error || result.emptyReason || free.error || free.emptyReason) return false;
  const [a, b] = [balanceOf(free), balanceOf(result)];
  if (b.eggs > a.eggs + 0.001 || b.main > a.main || b.fishless > a.fishless) return false;
  return (
    result.coveredMeals >= free.coveredMeals &&
    mostRepeated(result) <= mostRepeated(free) &&
    wrongInResult(result) <= wrongInResult(free) &&
    (!result.noFish || free.noFish) &&
    (result.mode === "economic" || result.totalCost >= Math.min(free.totalCost, result.budget * SPEND_MIN) * 0.95)
  );
}

// De la cea mai scumpă rețetă la cea mai ieftină (pe cele ieftine se sprijină un buget mic)
function dearestFirst(ids, storeIds) {
  const byId = Object.fromEntries(appData.recipes.map((r) => [r.id, r]));
  const cost = (id) => (byId[id] ? computeRecipeStats(byId[id], "proteine", storeIds, 1).estCostPerServing : 0);
  return [...ids].sort((a, b) => cost(b) - cost(a) || a.localeCompare(b));
}

// Întâi fără toate rețetele recente, apoi fără cele din ultimul meniu. Dacă bugetul nu permite,
// scoatem din ultimul meniu doar cele mai scumpe rețete, câte încap fără să iasă un plan mai slab
function planWithMemory(prefs) {
  const free = runPlanner(prefs);
  const { all, last } = recentRecipes();
  if (!all.size || free.error || free.emptyReason) return free;
  for (const avoid of last.size < all.size ? [all, last] : [all]) {
    const next = runPlanner(prefs, avoid);
    if (isAsGood(next, free)) return next;
  }
  const ids = dearestFirst(last, prefs.storeIds);
  let best = free;
  // cel mult 4 încercări, ca la planurile lungi să nu dureze prea mult
  for (let low = 1, high = ids.length - 1, tries = 0; low <= high && tries < 4; tries++) {
    const count = (low + high) >> 1;
    const next = runPlanner(prefs, new Set(ids.slice(0, count)));
    if (isAsGood(next, free)) {
      best = next;
      low = count + 1;
    } else high = count - 1;
  }
  return best;
}

// „Alt meniu”: planul nou se calculează cu istoricul și cu „Am deja în casă” pregătite pentru el. Dacă nu
// iese, le punem la loc, ca lista să rămână cum era
function planOrKeep(previous, prefs) {
  const history = readStored(HISTORY_KEY);
  const home = new Map(pantry);
  const ask = new Set(pantryAsk);
  rememberMenu(previous);
  askAboutPantry(Boolean(previous?.shopped));
  const next = planWithMemory(prefs);
  if (!next.storeGroups) {
    writeStored(HISTORY_KEY, history);
    pantry = home;
    pantryAsk = ask;
    savePantry();
  }
  return next;
}

// „Alt meniu” nu a ieșit: lista de dinainte rămâne, cu motivul deasupra ei
function showKeptList(failed) {
  activeTab = "shop";
  refreshDisplayedPrices(); // între timp poate au venit prețuri noi
  const title = failed.tooSmall ? `<strong>${tr("Buget prea mic")}</strong>` : "";
  document.getElementById("results").insertAdjacentHTML(
    "afterbegin",
    `<div class="card notice too-small">${title}<p>${escapeHtml(failed.error || failed.emptyReason)}</p><p><b>${tr`Lista de mai jos e cea de dinainte.`}</b></p></div>`
  );
  planFormOpen = true; // ai ce schimba: formularul rămâne la vedere
  updatePlanLine();
}

// „Alt meniu”: aceleași setări, alte rețete
function otherMenu() {
  const previous = lastResult;
  const button = document.getElementById("newMenuBtn");
  if (!previous?.daySchedule?.length || button.disabled) return;
  // la planurile lungi căutarea durează câteva secunde: întâi arătăm că lucrăm
  button.disabled = true;
  button.textContent = tr("Caut…");
  setTimeout(() => showOtherMenu(previous), 30);
}

function showOtherMenu(previous) {
  const before = new Set(planRecipeIds(previous));
  const prefs = {
    ...previous.prefs,
    budget: previous.budget,
    people: previous.people,
    days: previous.days,
    mealsPerDay: previous.mealsPerDay,
    budgetMode: previous.budgetMode,
    nutritionGoal: previous.goalChoice || previous.nutritionGoal,
    batch: previous.batch ? "2" : "1"
  };
  const next = planOrKeep(previous, prefs);
  if (!next.storeGroups) return showKeptList(next);
  if (previous.shopped || (cart.day && cart.day !== new Date().toDateString())) clearCart();
  lastSwapKey = noAltKey = tasteNote = fishGoneKey = "";
  myRecipeNote = placingRecipe = "";
  budgetInfoOpen = false;
  const ids = next.daySchedule ? planRecipeIds(next) : [];
  const fresh = ids.filter((id) => !before.has(id)).length;
  menuNote = fresh
    ? tr`Meniu nou: ${countWord(fresh, tr("rețetă"), tr("rețete"))} din ${ids.length} ${fresh === 1 ? tr("e alta") : tr("sunt altele")} decât înainte.`
    : tr("Nu există alt meniu la fel de bun cu aceste setări. Mărește bugetul sau bifează mai multe bucătării.");
  renderResults(next);
  scrollUnderTabs(document.getElementById("panelMenu"), true);
}

// Între timp ceva din cămară poate fi expirat: lista se face din ce mai e acolo (după cumpărături nu)
function syncStock(result) {
  if (result.shopped) return false;
  const have = stockQty();
  const key = (qty) => JSON.stringify(Object.entries(qty || {}).sort());
  if (key(result.stock) === key(have)) return false;
  result.stock = have;
  return true;
}

// Planul rămâne cel salvat până apeși „Calculează planul” sau „Alt meniu”; la redeschidere se actualizează doar prețurile
function restoreSavedList() {
  const saved = readStored(PLAN_KEY);
  if (!saved?.result?.storeGroups) return false;
  try {
    lastResult = saved.result;
    setBrandMode(lastResult.prefs?.brand);
    const stockChanged = syncStock(lastResult);
    // Date sau reguli noi: aceleași mese, recalculate. Dacă una nu mai e permisă, facem plan nou
    if (saved.stamp !== dataStamp || !recipesStillMatch(lastResult)) {
      if (!rebuildPlan(lastResult)) {
        lastResult = null;
        return false;
      }
    } else if (stockChanged) {
      recomputePlan(lastResult);
    }
    refreshDisplayedPrices();
    return true;
  } catch {
    lastResult = null;
    return false;
  }
}

/* ----- Conectarea (editor sau admin) ----- */

function getSession(role) {
  if (!sessions[role]) sessions[role] = readStored(ACCOUNTS[role].sessionKey);
  return sessions[role];
}

// Cu ce cont se salvează direct: adminul dacă e conectat, altfel editorul
function writeRole() {
  return ["admin", "editor"].find((role) => getSession(role)) || null;
}

function rememberTokens(role, token, refreshToken, expiresIn) {
  idTokens[role] = { value: token, expiresAt: Date.now() + (Number(expiresIn) - 60) * 1000 };
  sessions[role] = { refreshToken };
  writeStored(ACCOUNTS[role].sessionKey, sessions[role]);
}

function clearSession(role) {
  delete sessions[role];
  delete idTokens[role];
  writeStored(ACCOUNTS[role].sessionKey, null);
}

async function signIn(role, password) {
  const { ok, data } = await requestJson(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: ACCOUNTS[role].email, password, returnSecureToken: true })
    }
  );
  if (!ok || !data.idToken) throw new Error(data.error?.message || "LOGIN_FAILED");
  rememberTokens(role, data.idToken, data.refreshToken, data.expiresIn);
}

async function getIdToken(role) {
  if (idTokens[role] && Date.now() < idTokens[role].expiresAt) return idTokens[role].value;
  const refreshToken = getSession(role)?.refreshToken;
  if (!refreshToken) throw new Error("NO_SESSION");
  const { ok, status, data } = await requestJson(
    `https://securetoken.googleapis.com/v1/token?key=${FIREBASE_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`
    }
  );
  if (!ok || !data.id_token) {
    if (status === 400) {
      clearSession(role); // parola s-a schimbat sau contul nu mai există
      throw new Error("NO_SESSION");
    }
    throw new Error(`HTTP ${status}`);
  }
  rememberTokens(role, data.id_token, data.refresh_token, data.expires_in);
  return idTokens[role].value;
}

// entry = null șterge prețul comun (se revine la cel din date.json)
async function writeSharedPrice(key, entry, role, city = priceCity()) {
  const token = await getIdToken(role);
  const fields = {};
  if (entry) {
    // Pachetul standard rămâne în "price"; alt gramaj sau la kg merg în "customPrice",
    // ca un telefon cu versiunea veche a aplicației să nu le citească greșit
    const standard = !entry.bulk && entry.size === entry.baseSize;
    fields[key] = {
      mapValue: {
        fields: {
          [standard ? "price" : "customPrice"]: { doubleValue: entry.price },
          size: { doubleValue: entry.size },
          bulk: { booleanValue: entry.bulk },
          base: entry.base === null ? { nullValue: null } : { doubleValue: entry.base },
          baseSize: { doubleValue: entry.baseSize },
          at: { timestampValue: entry.at }
        }
      }
    };
  }
  const { ok, status, data } = await requestJson(`${priceUrl(city)}?updateMask.fieldPaths=${key}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fields })
  });
  if (!ok || !data.name) {
    if (status === 401) delete idTokens[role];
    throw new Error(`HTTP ${status}`);
  }
  savedCount++;
  const prices = parsePriceDoc(data);
  setSharedPrices(prices, city);
  return prices;
}

/* ----- Propuneri de preț (fără parolă) ----- */

function proposalUrl(id) {
  return `${PROPOSALS_URL}/${encodeURIComponent(id)}?key=${FIREBASE_API_KEY}`;
}

// Un cod aleator pentru acest telefon, ca o propunere nouă s-o înlocuiască pe cea veche
function deviceToken() {
  let token = readStored(DEVICE_KEY);
  if (!token) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    writeStored(DEVICE_KEY, token);
  }
  return token;
}

function setMyProposals(next) {
  myProposals = next;
  writeStored(MINE_KEY, Object.keys(next).length ? next : null);
  applySharedPrices();
}

function forgetProposal(key) {
  if (!myProposals[key]) return;
  const next = { ...myProposals };
  delete next[key];
  setMyProposals(next);
}

async function sendProposal(storeId, ingId, entry) {
  const city = priceCity();
  const key = localKey(storeId, ingId, city);
  const id = `${deviceToken()}__${key}`;
  await putProposal(id, storeId, ingId, entry, city);
  setMyProposals({ ...myProposals, [key]: { id, ...entry } });
}

async function putProposal(id, storeId, ingId, entry, city) {
  const { ok, status, data } = await requestJson(proposalUrl(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: {
        ing: { stringValue: ingId },
        store: { stringValue: storeId },
        price: { doubleValue: entry.price },
        size: { doubleValue: entry.size },
        bulk: { booleanValue: entry.bulk },
        base: entry.base === null ? { nullValue: null } : { doubleValue: entry.base },
        baseSize: { doubleValue: entry.baseSize },
        at: { timestampValue: entry.at },
        // din București nu se trimite: e orașul implicit și merge și cu regulile vechi
        ...(city !== CAPITAL && { city: { stringValue: city } })
      }
    })
  });
  if (!ok || !data.name) throw new Error(`HTTP ${status}`);
}

/* ----- Variante mai scumpe: prețul tău, plus un raport pentru medie ----- */

function loadMyVariants() {
  const saved = readStored(VARIANT_KEY) || {};
  myVariants = Object.fromEntries(Object.entries(saved).filter(([, v]) => v?.price > 0 && v.size > 0));
}

function setMyVariants(next) {
  myVariants = next;
  writeStored(VARIANT_KEY, Object.keys(next).length ? next : null);
  applySharedPrices();
}

function removeVariant(key) {
  if (!myVariants[key]) return;
  const next = { ...myVariants };
  delete next[key];
  setMyVariants(next);
}

// Raportul ajută la media „de marcă”; fără internet se trimite data viitoare
async function sendVariantReports() {
  for (const [key, v] of Object.entries(myVariants)) {
    if (v.sent) continue;
    const parts = key.split("__");
    const [city, storeId, ingId] = parts.length === 3 ? parts : [CAPITAL, ...parts];
    try {
      await putProposal(`${deviceToken()}__var__${key}`, storeId, ingId, v, city);
    } catch {
      return;
    }
    if (myVariants[key] === v) setMyVariants({ ...myVariants, [key]: { ...v, sent: true } });
  }
}

function saveVariant(entry) {
  const { storeId, ingId } = editTarget;
  const key = localKey(storeId, ingId);
  setMyVariants({ ...myVariants, [key]: entry });
  forgetProposal(key); // e altă variantă, nu o scumpire
  document.getElementById("priceDialog").close();
  refreshDisplayedPrices();
  sendVariantReports();
}

// Mult peste prețul obișnuit: poate e altă variantă (marcă, sort), nu o scumpire
function checkVariant(entry, proceed) {
  const { storeId, ingId } = editTarget;
  const ing = ingById[ingId];
  const usual = usualUnit(storeId, ing);
  if (usual === null || unitOf(entry, ing) <= usual * VARIANT_OVER + 1e-9) return proceed(entry);
  variantAsked = { entry, proceed };
  const more = Math.round((unitOf(entry, ing) / usual - 1) * 100);
  const nu = writeRole() ? tr("îl salvăm pentru toți") : tr("îl propunem ca preț nou pentru toți");
  document.getElementById("variantAskText").textContent =
    tr`Costă cu ${more}% mai mult decât prețul obișnuit (${perUnitText(usual * 1000, 1000, ing.unit)}). ` +
    tr`„Da”: rămâne doar prețul tău. „Nu”: ${nu}.`;
  showVariantAsk(true);
}

// Cât aștepți răspunsul, celelalte butoane sunt ascunse
function showVariantAsk(on) {
  if (!on) variantAsked = null;
  document.getElementById("variantAsk").hidden = !on;
  document.getElementById("priceActions").hidden = on;
  if (on) ["directBtn", "proposeHint", "pendingNote", "dialogExtra", "variantRemoveBtn"].forEach((id) => (document.getElementById(id).hidden = true));
}

// Propunerile care nu mai sunt în baza de date au fost aprobate sau respinse
async function findDecidedProposals() {
  const checks = Object.entries(myProposals).map(async ([key, mine]) => {
    try {
      const { status, data } = await requestJson(proposalUrl(mine.id), { cache: "no-store" });
      return status === 404 && data.error?.status === "NOT_FOUND" ? [key, mine] : null;
    } catch {
      return null; // fără internet: rămâne în așteptare
    }
  });
  return (await Promise.all(checks)).filter(Boolean);
}

function dropProposals(decided) {
  // doar dacă între timp n-ai trimis alta pentru același produs
  const gone = decided.filter(([key, mine]) => myProposals[key] === mine);
  for (const [key] of gone) forgetProposal(key);
  return gone.length > 0;
}

/* ----- Fereastra de editare ----- */

function setDialogError(id, message) {
  const el = document.getElementById(id);
  el.textContent = message;
  el.hidden = !message;
}

function showLoginStep(role, message = "") {
  loginRole = role;
  document.getElementById("priceForm").hidden = true;
  document.getElementById("loginForm").hidden = false;
  document.getElementById("editorPassword").value = "";
  const title = document.getElementById("loginTitle");
  if (title) title.textContent = role === "admin" ? tr("Conectare admin") : tr("Editare prețuri");
  setDialogError("loginError", message);
}

// Conectat salvezi pentru toți; altfel trimiți o propunere (sau dai parola)
function updatePriceActions() {
  const connected = Boolean(writeRole());
  const show = (id, visible) => {
    const el = document.getElementById(id);
    if (el) el.hidden = !visible;
  };
  document.querySelector('#priceForm button[type="submit"]').textContent = connected
    ? tr("Salvează pentru toți")
    : tr("Trimite propunere");
  show("directBtn", !connected);
  show("proposeHint", !connected);
  show("pendingNote", !connected && Boolean(getProposal(editTarget.storeId, editTarget.ingId)));
  show("dialogExtra", connected);
}

const SIZE_LABELS = { g: tr("Gramaj pachet (g)"), ml: tr("Cantitate pachet (ml)"), buc: tr("Bucăți în pachet") };
const SIZE_ERRORS = {
  g: tr("Scrie gramajul în grame (1 kg = 1000)."),
  ml: tr("Scrie cantitatea în mililitri (1 l = 1000)."),
  buc: tr("Scrie numărul de bucăți (între 1 și 100).")
};

function editedOffer() {
  const { storeId, ingId } = editTarget;
  const ing = ingById[ingId];
  return ing.offers[storeId] || { price: 0, size: ing.packSize, bulk: false };
}

function isBulkSelected() {
  return (
    ingById[editTarget.ingId].unit === "g" &&
    document.querySelector('input[name="sellMode"]:checked')?.value === "bulk"
  );
}

// Preț raportat la unitate (lei/kg, lei/l sau lei/buc), pentru verificarea greșelilor de tastare
function perUnitText(price, size, unit) {
  if (unit === "buc") return `${formatLei(price / size)}/${tr("buc")}`;
  return `${formatLei((price / size) * 1000)}/${unit === "ml" ? "l" : "kg"}`;
}

// Câmpurile pentru „La pachet” sau „La kg”
function updateSellMode() {
  const offer = editedOffer();
  const bulk = isBulkSelected();
  document.getElementById("sizeRow").hidden = bulk;
  document.getElementById("priceLabel").textContent = bulk ? tr("Preț pe kg (lei)") : tr("Preț pentru un pachet (lei)");
  const input = document.getElementById("priceInput");
  const sameMode = bulk === offer.bulk;
  input.value = sameMode ? dec(offer.price.toFixed(2)) : "";
  input.placeholder = sameMode ? "" : tr("prețul de la raft");
  setDialogError("priceError", "");
}

function showPriceStep() {
  const { storeId, ingId } = editTarget;
  const ing = ingById[ingId];
  const override = getOverride(storeId, ingId);
  const offer = editedOffer();
  const now = offer.bulk
    ? `${formatLei(offer.price)}/kg`
    : tr`${formatLei(offer.price)} pentru ${formatQty(offer.size, ing.unit)}`;

  document.getElementById("loginForm").hidden = true;
  document.getElementById("priceForm").hidden = false;
  document.getElementById("priceTitle").textContent = ing.name;
  const { kind } = priceSource(storeId, ingId);
  const nowLabel = { variant: tr("prețul tău:"), proposal: tr("propunerea ta:"), brand: tr("de marcă:") }[kind] || tr("acum");
  document.getElementById("priceSubtitle").textContent = `${storeById[storeId]?.name || storeId} · ${nowLabel} ${now}`;
  const cityLine = document.getElementById("priceCity");
  if (cityLine) cityLine.textContent = tr`Prețul e pentru orașul ${cityName(priceCity())}. Alt oraș? Îl alegi sus, lângă buget.`;

  document.getElementById("sellModeRow").hidden = ing.unit !== "g";
  document.querySelector(`input[name="sellMode"][value="${offer.bulk ? "bulk" : "pack"}"]`).checked = true;
  document.getElementById("sizeLabel").textContent = SIZE_LABELS[ing.unit] || tr("Cantitate pachet");
  document.getElementById("sizeInput").value = offer.bulk ? ing.packSize : offer.size;
  updateSellMode();

  const revert = document.getElementById("revertPriceBtn");
  revert.hidden = !override || override.base === null;
  revert.textContent = revert.hidden
    ? ""
    : tr`Revino la inițial (${formatLei(override.base)} pentru ${formatQty(ing.packSize, ing.unit)})`;
  updatePriceActions();
  showVariantAsk(false);
  updateVariantRemove();
  formStart = formValues();
}

function updateVariantRemove() {
  const { storeId, ingId } = editTarget;
  const button = document.getElementById("variantRemoveBtn");
  const ing = ingById[ingId];
  const usual = usualUnit(storeId, ing);
  button.hidden = !myVariants[localKey(storeId, ingId)];
  button.textContent = tr("Renunță la prețul tău") + (usual === null ? "" : tr` (revine la ${perUnitText(usual * 1000, 1000, ing.unit)})`);
}

function formValues() {
  return [isBulkSelected(), document.getElementById("sizeInput").value, document.getElementById("priceInput").value].join("|");
}

function focusDialogField() {
  const id = document.getElementById("priceForm").hidden ? "editorPassword" : "priceInput";
  const field = document.getElementById(id);
  field.focus();
  field.select();
}

function openPriceDialog(storeId, ingId) {
  const dialog = document.getElementById("priceDialog");
  if (!dialog || !ingById[ingId]) return;
  if (cityMissing()) return askCity();
  editTarget = { storeId, ingId };
  pendingEntry = null;
  // index.html mai vechi (din cache), fără butonul de propunere: întâi parola, ca înainte
  if (!writeRole() && !document.getElementById("directBtn")) showLoginStep("editor");
  else showPriceStep();
  dialog.showModal();
  focusDialogField();
}

function loginErrorText(err) {
  const code = String(err.message);
  if (/INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(code)) {
    return tr`Parolă greșită. (Utilizatorul din Firebase trebuie să fie ${ACCOUNTS[loginRole].email}.)`;
  }
  if (/TOO_MANY_ATTEMPTS/.test(code)) return tr("Prea multe încercări. Așteaptă câteva minute.");
  if (/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND/.test(code)) {
    return tr("Email/Password nu e activat în Firebase (pasul B2).");
  }
  return tr("Nu m-am putut conecta. Verifică internetul și încearcă din nou.");
}

// „1.000” sau „1 000” înseamnă o mie; „1,5” și „1.5” înseamnă unu și jumătate. NaN dacă e gol sau nu e număr
function readQty(text) {
  let t = String(text).replace(/\s/g, "");
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  return t === "" ? NaN : Number(t.replace(",", "."));
}

function parseSize(text, unit) {
  const value = Math.round(readQty(text));
  const [min, max] = unit === "buc" ? [1, 100] : [5, 20000];
  return value >= min && value <= max ? value : null;
}

function parsePrice(text) {
  const value = Math.round(Number(String(text).trim().replace(",", ".")) * 100) / 100;
  return value > 0 && value < 10000 ? value : null;
}

// Citește și verifică fereastra; întoarce null dacă lipsește ceva sau renunți
function readPriceForm(confirmQuestion) {
  setDialogError("priceError", "");
  const { storeId, ingId } = editTarget;
  const ing = ingById[ingId];
  const bulk = isBulkSelected();
  const size = bulk ? 1000 : parseSize(document.getElementById("sizeInput").value, ing.unit);
  if (size === null) return setDialogError("priceError", SIZE_ERRORS[ing.unit]) || null;
  const price = parsePrice(document.getElementById("priceInput").value);
  if (price === null) return setDialogError("priceError", tr("Scrie un preț valid, de ex. 12,49.")) || null;

  const now = editedOffer();
  const ratio = now.price > 0 ? price / size / (now.price / now.size) : 1;
  if (ratio > 3 || ratio < 1 / 3) {
    const question = tr`Asta înseamnă ${perUnitText(price, size, ing.unit)}, față de ${perUnitText(now.price, now.size, ing.unit)} acum. ${confirmQuestion}`;
    if (!window.confirm(question)) return null;
  }
  return {
    price,
    size,
    bulk,
    base: ing.prices?.[storeId] ?? null,
    baseSize: ing.packSize,
    at: new Date().toISOString()
  };
}

function setPriceFormBusy(busy) {
  document.querySelectorAll("#priceForm button, #priceDialog .dialog-x").forEach((b) => (b.disabled = busy));
}

async function submitProposal(entry) {
  const { storeId, ingId } = editTarget;
  setPriceFormBusy(true);
  try {
    await sendProposal(storeId, ingId, entry);
    removeVariant(localKey(storeId, ingId));
    document.getElementById("priceDialog").close();
    refreshDisplayedPrices();
  } catch (err) {
    setDialogError(
      "priceError",
      refusedByBlocker(err)
        ? tr("Nu am putut trimite prețul. Dacă ai un blocant de reclame, oprește-l pentru acest site și redeschide aplicația.")
        : err.message === "HTTP 403"
          ? tr("Baza de date nu a primit propunerea (regulile din Firebase).")
          : tr("Nu am putut trimite propunerea. Verifică internetul și încearcă din nou.")
    );
  } finally {
    setPriceFormBusy(false);
  }
}

// Salvare directă, cu contul conectat
async function submitPrice(entry) {
  const { storeId, ingId } = editTarget;
  const key = `${storeId}__${ingId}`; // cheia din documentul orașului
  const mine = localKey(storeId, ingId); // cheia de pe telefon
  const role = writeRole();
  if (!role) {
    pendingEntry = entry;
    showLoginStep("editor");
    return;
  }
  setPriceFormBusy(true);
  setDialogError("priceError", "");
  try {
    await writeSharedPrice(key, entry, role);
    forgetProposal(mine); // prețul salvat direct înlocuiește propunerea ta
    if (entry) removeVariant(mine); // și varianta ta
    document.getElementById("priceDialog").close();
    refreshDisplayedPrices();
  } catch (err) {
    if (err.message === "NO_SESSION") {
      refreshAdmin(); // dacă a expirat contul de admin, ascunde lista
      if (writeRole()) return await submitPrice(entry);
      pendingEntry = entry;
      showLoginStep("editor", tr("Introdu din nou parola."));
    } else if (refusedByBlocker(err)) {
      setDialogError("priceError", tr("Nu am putut trimite prețul. Dacă ai un blocant de reclame, oprește-l pentru acest site și redeschide aplicația."));
    } else if (err.message === "HTTP 403") {
      setDialogError("priceError", tr("Baza de date a refuzat salvarea. Verifică regulile din Firestore."));
    } else if (err.message === "HTTP 404") {
      setDialogError("priceError", tr("Nu găsesc baza de date în Firebase (pasul C)."));
    } else {
      setDialogError("priceError", tr("Nu am putut salva. Verifică internetul și încearcă din nou."));
    }
  } finally {
    setPriceFormBusy(false);
  }
}

function wirePriceEditing() {
  const dialog = document.getElementById("priceDialog");
  if (!dialog) return;

  document.getElementById("results").addEventListener("click", (e) => {
    const btn = e.target.closest(".price-btn");
    if (btn) openPriceDialog(btn.dataset.store, btn.dataset.ing);
  });

  dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dialog.close()));

  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = document.getElementById("editorPassword").value;
    if (!password) return setDialogError("loginError", tr("Scrie parola."));
    const button = e.target.querySelector('button[type="submit"]');
    button.disabled = true;
    setDialogError("loginError", "");
    try {
      await signIn(loginRole, password);
      if (loginRole === "admin") {
        dialog.close();
        writeStored(ADMIN_VIEW_KEY, null);
        refreshAdmin();
        window.scrollTo(0, 0);
      } else if (pendingEntry) {
        // ai apăsat „Salvează direct”: salvăm ce ai scris, dacă n-ai închis fereastra
        const entry = pendingEntry;
        pendingEntry = null;
        if (!dialog.open) return;
        document.getElementById("loginForm").hidden = true;
        document.getElementById("priceForm").hidden = false;
        updatePriceActions();
        await submitPrice(entry);
      } else {
        showPriceStep();
        focusDialogField();
      }
    } catch (err) {
      setDialogError("loginError", loginErrorText(err));
    } finally {
      button.disabled = false;
    }
  });

  document.getElementById("sellModeRow").addEventListener("change", () => {
    updateSellMode();
    document.getElementById("priceInput").focus();
  });

  document.getElementById("priceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const connected = Boolean(writeRole());
    const entry = readPriceForm(connected ? tr("Salvezi?") : tr("Trimiți?"));
    if (!entry) return;
    checkVariant(entry, connected ? submitPrice : submitProposal);
  });

  // „Salvează direct”: parola acum, apoi salvează ce ai scris (dacă ai schimbat ceva)
  document.getElementById("directBtn")?.addEventListener("click", () => {
    const login = (entry) => {
      pendingEntry = entry;
      showLoginStep("editor");
      focusDialogField();
    };
    if (formValues() === formStart) return login(null);
    const entry = readPriceForm(tr("Salvezi?"));
    if (entry) checkVariant(entry, login);
  });

  // schimbi prețul după întrebare: întrebarea dispare
  document.getElementById("priceForm").addEventListener("input", () => {
    if (!variantAsked) return;
    showVariantAsk(false);
    updatePriceActions();
    updateVariantRemove();
  });
  document.getElementById("variantNoBtn").addEventListener("click", () => {
    if (!variantAsked) return;
    const { entry, proceed } = variantAsked;
    showVariantAsk(false);
    updatePriceActions();
    proceed(entry);
  });
  document.getElementById("variantYesBtn").addEventListener("click", () => {
    if (variantAsked) saveVariant(variantAsked.entry);
  });
  document.getElementById("variantRemoveBtn").addEventListener("click", () => {
    removeVariant(localKey(editTarget.storeId, editTarget.ingId));
    dialog.close();
    refreshDisplayedPrices();
  });

  document.getElementById("revertPriceBtn").addEventListener("click", () => submitPrice(null));

  document.getElementById("logoutBtn").addEventListener("click", () => {
    adminRevealed = false;
    clearSession("editor");
    clearSession("admin");
    dialog.close();
    refreshAdmin();
  });
}

/* ----- Modul admin ----- */

async function isAdminCode(text) {
  if (!window.crypto?.subtle) return false;
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(Number(text))));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("") === ADMIN_CODE_HASH;
}

// Codul nu e un buget: nu se salvează și nu schimbă planul
function revealAdmin() {
  adminRevealed = true;
  document.getElementById("budget").value = loadPrefs()?.budget ?? 150;
  const connected = Boolean(getSession("admin"));
  if (connected) writeStored(ADMIN_VIEW_KEY, null);
  refreshAdmin();
  if (connected) window.scrollTo(0, 0);
  else document.getElementById("adminLink")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function parseProposal(doc) {
  const f = doc.fields || {};
  const id = String(doc.name).split("/").pop();
  return {
    id,
    variant: id.includes("__var__"),
    updateTime: doc.updateTime || "",
    ing: f.ing?.stringValue || "",
    store: f.store?.stringValue || "",
    city: f.city?.stringValue || CAPITAL,
    price: readNumber(f.price),
    size: readNumber(f.size),
    bulk: f.bulk?.booleanValue === true,
    at: f.at?.timestampValue || "",
    // când a ajuns în baza de date: ora serverului, nu ceasul telefonului care a trimis
    sentAt: doc.updateTime || f.at?.timestampValue || ""
  };
}

function offerText(price, size, bulk, unit) {
  return bulk ? `${formatLei(price)}/kg` : tr`${formatLei(price)} pentru ${formatQty(size, unit)}`;
}

function proposalHtml(p, index) {
  const ing = appData.ingredients.find((i) => i.id === p.ing);
  const store = appData.stores.find((s) => s.id === p.store);
  const known = Boolean(ing && store && cityName(p.city) && p.price > 0 && p.size > 0);
  let details = `<span class="muted">Produs necunoscut în această versiune.</span>`;
  if (known) {
    const current = overrideIn(adminPrices[p.city], p.store, p.ing);
    const base = ing.prices?.[p.store] ?? null;
    let now = "fără preț";
    if (current) now = offerText(current.price, current.size || ing.packSize, current.bulk, ing.unit);
    else if (base !== null) now = offerText(base, ing.packSize, false, ing.unit);
    details = `<span class="muted">Acum: ${escapeHtml(now)}</span>
      <span class="proposed">Propus: <strong>${escapeHtml(offerText(p.price, p.size, p.bulk, ing.unit))}</strong></span>`;
  }
  const sent = formatDateTime(p.sentAt);
  return `
    <li class="proposal">
      <div><strong>${escapeHtml(ing?.name || p.ing)}</strong> · ${escapeHtml(store?.name || p.store)} · ${escapeHtml(cityName(p.city) || p.city)}</div>
      ${details}
      ${sent ? `<span class="muted">Trimisă ${escapeHtml(sent)}</span>` : ""}
      <div class="dialog-actions">
        <button type="button" class="btn-secondary" data-action="reject" data-index="${index}">Respinge</button>
        ${known ? `<button type="button" class="btn-primary" data-action="approve" data-index="${index}">Aprobă</button>` : ""}
      </div>
    </li>`;
}

// Un grup pe produs și magazin, cu un singur raport pe telefon, din ultimele 90 de zile
function variantGroups() {
  const limit = Date.now() - VARIANT_MAX_DAYS * DAY_MS;
  const groups = new Map();
  for (const p of variantReports) {
    const ing = ingById[p.ing];
    const store = storeById[p.store];
    if (!ing || !store || !cityName(p.city)) continue;
    const key = `${p.city}__${p.store}__${p.ing}`;
    const group = groups.get(key) || { key, city: p.city, ing, store, all: [], fresh: new Map() };
    group.all.push(p);
    if (p.price > 0 && p.size > 0 && Date.parse(p.sentAt) >= limit) group.fresh.set(p.id.split("__var__")[0], p);
    groups.set(key, group);
  }
  return [...groups.values()];
}

function readyVariants() {
  return variantGroups().filter((g) => g.fresh.size >= VARIANT_MIN_REPORTS);
}

// Media prețului pe unitate, pusă pe pachetul din date.json (sau pe kg, dacă majoritatea sunt la kg)
function variantAverage({ ing, store, fresh }) {
  const reports = [...fresh.values()];
  const unit = reports.reduce((sum, p) => sum + p.price / (p.bulk ? 1000 : p.size), 0) / reports.length;
  const bulk = reports.filter((p) => p.bulk).length * 2 > reports.length;
  const size = bulk ? 1000 : ing.packSize;
  return {
    price: Math.round(unit * size * 100) / 100,
    size,
    bulk,
    base: ing.prices?.[store.id] ?? null,
    baseSize: ing.packSize,
    at: new Date().toISOString()
  };
}

function variantHtml(g) {
  const usual = overrideIn(adminPrices[g.city], g.store.id, g.ing.id);
  const base = g.ing.prices?.[g.store.id] ?? null;
  const now = usual ? offerText(usual.price, usual.size || g.ing.packSize, usual.bulk, g.ing.unit)
    : base !== null ? offerText(base, g.ing.packSize, false, g.ing.unit) : "fără preț";
  const avg = variantAverage(g);
  const sent = [...g.fresh.values()].map((p) => offerText(p.price, p.size, p.bulk, g.ing.unit)).join("; ");
  const key = escapeHtml(g.key);
  return `
    <li class="proposal">
      <div><strong>${escapeHtml(g.ing.name)}</strong> · ${escapeHtml(g.store.name)} · ${escapeHtml(cityName(g.city))}</div>
      <span class="muted">Acum: ${escapeHtml(now)}</span>
      <span class="muted">${countWord(g.fresh.size, "telefon", "telefoane")}: ${escapeHtml(sent)}</span>
      <span class="proposed">Medie: <strong>${escapeHtml(offerText(avg.price, avg.size, avg.bulk, g.ing.unit))}</strong></span>
      <div class="dialog-actions">
        <button type="button" class="btn-secondary" data-variant="reject" data-key="${key}">Respinge</button>
        <button type="button" class="btn-primary" data-variant="approve" data-key="${key}">Aprobă</button>
      </div>
    </li>`;
}

function approvedVariantsHtml() {
  return Object.entries(adminPrices)
    .flatMap(([city, prices]) => Object.entries(prices).map(([key, o]) => [city, key, o]))
    .filter(([, key]) => key.startsWith("v__"))
    .map(([city, key, o]) => {
      const [, storeId, ingId] = key.split("__");
      const ing = ingById[ingId];
      const name = `${ing?.name || ingId} · ${storeById[storeId]?.name || storeId} · ${cityName(city)}`;
      const price = offerText(o.price, o.size || ing?.packSize, o.bulk, ing?.unit);
      return `<li><span>${escapeHtml(name)}: ${escapeHtml(price)}</span>
        <button type="button" class="link-btn" data-variant="remove" data-key="${escapeHtml(`${city}|${key}`)}">Șterge</button></li>`;
    })
    .join("");
}

function renderVariants() {
  const box = document.getElementById("variantBox");
  if (!box) return;
  const groups = variantGroups();
  const ready = groups.filter((g) => g.fresh.size >= VARIANT_MIN_REPORTS);
  const waiting = groups.filter((g) => g.fresh.size && g.fresh.size < VARIANT_MIN_REPORTS).length;
  const approved = approvedVariantsHtml();
  box.hidden = !ready.length && !waiting && !approved;
  document.getElementById("variantTitle").textContent = `Variante mai scumpe (${ready.length})`;
  const note = document.getElementById("variantWaiting");
  note.textContent = waiting
    ? `Mai strâng prețuri pentru ${countWord(waiting, "produs", "produse")} (sub ${VARIANT_MIN_REPORTS} telefoane).`
    : "";
  note.hidden = !waiting;
  document.getElementById("variantList").innerHTML = ready.map(variantHtml).join("");
  document.getElementById("variantApprovedBox").hidden = !approved;
  document.getElementById("variantApproved").innerHTML = approved;
}

// Aprobarea scrie media la prețurile de marcă; în ambele cazuri rapoartele se șterg
async function decideVariant(key, approve) {
  const group = variantGroups().find((g) => g.key === key);
  if (!group) return;
  if (approve) {
    adminPrices[group.city] = await writeSharedPrice(`v__${group.store.id}__${group.ing.id}`, variantAverage(group), "admin", group.city);
    refreshDisplayedPrices();
  }
  const token = await getIdToken("admin");
  const gone = new Set();
  for (const p of group.all) {
    const check = p.updateTime ? `?currentDocument.updateTime=${encodeURIComponent(p.updateTime)}` : "";
    const { ok } = await requestJson(`${PROPOSALS_URL}/${encodeURIComponent(p.id)}${check}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!ok) return refreshAdmin();
    gone.add(p.id);
  }
  proposalsLoad++;
  variantReports = variantReports.filter((p) => !gone.has(p.id));
  renderAdmin();
}

async function removeApprovedVariant(cityKey) {
  const [city, key] = cityKey.split("|");
  adminPrices[city] = await writeSharedPrice(key, null, "admin", city);
  refreshDisplayedPrices();
  renderAdmin();
}

function renderAdmin(error = "") {
  const list = document.getElementById("adminList");
  if (!list) return;
  const message = document.getElementById("adminMsg");
  const count = `${proposals.length}${proposalsMore ? "+" : ""}`;
  document.getElementById("adminTitle").textContent =
    error && !proposals.length ? "Propuneri" : `Propuneri (${count})`;
  const toDo = proposals.length + readyVariants().length + recipeQueue.length + unreadFeedback();
  document.getElementById("adminOpenBtn").textContent =
    toDo ? `Pagina de admin (${toDo}${proposalsMore ? "+" : ""})` : "Pagina de admin";
  renderVariants();
  renderRecipeQueue();
  renderFeedback();
  const tooMany = proposalsMore
    ? `Sunt foarte multe: aici încap cel mult ${ADMIN_MAX_PROPOSALS.toLocaleString("ro-RO")}. Restul apar după ce rezolvi din acestea și deschizi iar pagina.`
    : "";
  message.textContent = error || cityPricesError || tooMany || (proposals.length ? "" : "Nicio propunere de aprobat.");
  message.hidden = !message.textContent;
  list.innerHTML = proposals.map(proposalHtml).join("");
}

/* ----- „Mesaje / Feedback” (admin): cele mai noi primele ----- */

let feedbackItems = [];
let feedbackError = "";
let feedbackMore = false;

const unreadFeedback = () => feedbackItems.filter((m) => !m.read).length;

async function loadFeedback(token, load) {
  const { ok, status, data } = await requestJson(`${FEEDBACK_URL}?pageSize=300&orderBy=createdAt%20desc`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (load !== proposalsLoad) return;
  if (!ok) throw new Error(`HTTP ${status}`);
  feedbackItems = (data.documents || []).map(parseFeedback).sort((a, b) => b.at.localeCompare(a.at));
  feedbackMore = Boolean(data.nextPageToken);
}

function parseFeedback(doc) {
  const f = doc.fields || {};
  return {
    id: String(doc.name).split("/").pop(),
    at: String(doc.createTime || f.createdAt?.timestampValue || ""), // ora serverului, nu a telefonului
    message: String(f.message?.stringValue || ""),
    contact: String(f.contact?.stringValue || ""),
    state: String(f.appState?.stringValue || ""),
    read: f.read?.booleanValue === true
  };
}

function feedbackHtml(m) {
  return `
    <li class="proposal feedback-item" data-id="${escapeHtml(m.id)}">
      <span class="muted">${m.read ? "" : '<strong class="new-mark">Necitit</strong> · '}${escapeHtml(formatDateTime(m.at))}</span>
      <p class="feedback-message">${escapeHtml(m.message)}</p>
      ${m.contact ? `<span class="muted">Contact: ${escapeHtml(m.contact)}</span>` : ""}
      ${m.state ? `<span class="muted">${escapeHtml(m.state)}</span>` : ""}
      <div class="dialog-actions">
        <button type="button" class="btn-secondary feedback-delete">Șterge</button>
        ${m.read ? "" : '<button type="button" class="btn-primary feedback-read">Marchează citit</button>'}
      </div>
    </li>`;
}

function renderFeedback() {
  const box = document.getElementById("feedbackBox");
  if (!box) return;
  box.hidden = false;
  const unread = `${countWord(unreadFeedback(), "necitit", "necitite")}${feedbackMore ? ", din cele mai noi 300" : ""}`;
  document.getElementById("feedbackTitle").textContent = `Mesaje / Feedback (${unread})`;
  const note = document.getElementById("feedbackQueueMsg");
  note.textContent = feedbackError || (feedbackItems.length ? "" : "Niciun mesaj încă.");
  note.hidden = !note.textContent;
  document.getElementById("feedbackList").innerHTML = feedbackItems.map(feedbackHtml).join("");
}

async function changeFeedback(item, remove) {
  const token = await getIdToken("admin");
  const url = `${FEEDBACK_URL}/${encodeURIComponent(item.id)}`;
  const { ok, status } = await requestJson(remove ? url : `${url}?updateMask.fieldPaths=read`, {
    method: remove ? "DELETE" : "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: remove ? undefined : JSON.stringify({ fields: { read: { booleanValue: true } } })
  });
  if (!ok) {
    if (status === 401) delete idTokens.admin;
    throw new Error(`HTTP ${status}`);
  }
  proposalsLoad++; // o reîncărcare pornită mai devreme ar aduce înapoi starea veche
  feedbackItems = remove
    ? feedbackItems.filter((m) => m !== item)
    : feedbackItems.map((m) => (m === item ? { ...m, read: true } : m));
  feedbackError = "";
  renderAdmin();
}

// „Șterge” cere o a doua apăsare, ca să nu dispară un mesaj din greșeală
async function onFeedbackClick(e) {
  const button = e.target.closest("button.feedback-read, button.feedback-delete");
  if (!button) return;
  const item = feedbackItems.find((m) => m.id === button.closest("li").dataset.id);
  if (!item) return;
  const remove = button.classList.contains("feedback-delete");
  if (remove && !button.dataset.sure) {
    button.dataset.sure = "1";
    button.textContent = "Sigur? Apasă din nou";
    return;
  }
  button.disabled = true;
  try {
    await changeFeedback(item, remove);
  } catch (err) {
    if (err.message === "NO_SESSION") return refreshAdmin();
    feedbackError = err.message === "HTTP 403"
      ? "Baza de date refuză: publică regula nouă din Firebase."
      : "Nu am putut salva. Verifică internetul și încearcă din nou.";
    renderAdmin();
  }
}

// Pagina de admin are doar propunerile, mesajele și statisticile; restul aplicației se ascunde
function showAdminScreen() {
  const box = document.getElementById("adminBox");
  if (!box) return;
  const connected = Boolean(getSession("admin"));
  const on = connected && readStored(ADMIN_VIEW_KEY) !== "app";
  const wasOn = document.body.classList.contains("admin-view");
  document.body.classList.toggle("admin-view", on);
  box.hidden = !on;
  document.getElementById("adminOpenBtn").hidden = !connected || on;
  document.getElementById("adminLink").hidden = connected || !adminRevealed;
  if (on && !wasOn) {
    const stats = document.getElementById("statsBox");
    if (stats.open) loadStats();
    else stats.open = true; // deschiderea le încarcă
  }
}

// Propunerile se citesc doar pe telefonul conectat ca admin
async function refreshAdmin() {
  showAdminScreen();
  if (!document.getElementById("adminBox")) return;
  const load = ++proposalsLoad;
  if (!getSession("admin")) {
    proposals = [];
    variantReports = [];
    recipeQueue = [];
    feedbackItems = [];
    feedbackError = "";
    feedbackMore = false;
    proposalsMore = false;
    adminPrices = {};
    resetStats();
    return;
  }
  try {
    const token = await getIdToken("admin");
    // Baza de date le dă pe bucăți, în ordinea numelor: le cerem pe toate și le ordonăm noi după dată
    const docs = [];
    let page = "";
    do {
      const next = page ? `&pageToken=${encodeURIComponent(page)}` : "";
      const { ok, status, data } = await requestJson(`${PROPOSALS_URL}?pageSize=300${next}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      });
      if (load !== proposalsLoad) return; // între timp a pornit o încărcare mai nouă
      if (!ok) throw new Error(`HTTP ${status}`);
      docs.push(...(data.documents || []));
      page = data.nextPageToken || "";
    } while (page && docs.length < ADMIN_MAX_PROPOSALS);
    proposalsMore = Boolean(page) || docs.length > ADMIN_MAX_PROPOSALS;
    const all = docs.slice(0, ADMIN_MAX_PROPOSALS).map(parseProposal).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
    proposals = all.filter((p) => !p.variant);
    variantReports = all.filter((p) => p.variant);
    cityPricesError = "";
    try {
      await loadCityPrices(token, load);
    } catch (err) {
      adminPrices = { [CAPITAL]: loadCachedPrices(CAPITAL) };
      cityPricesError = err.message === "HTTP 403"
        ? "Baza de date refuză prețurile pe orașe: publică regulile noi din Firebase."
        : "Nu am putut încărca prețurile aprobate.";
    }
    recipeQueueError = "";
    try {
      await loadRecipeQueue(token, load);
    } catch (err) {
      recipeQueueError = err.message === "HTTP 403"
        ? "Baza de date refuză rețetele: publică regulile noi din Firebase."
        : "Nu am putut încărca rețetele trimise.";
    }
    feedbackError = "";
    try {
      await loadFeedback(token, load);
    } catch (err) {
      feedbackError = err.message === "HTTP 403"
        ? "Baza de date refuză mesajele: publică regula nouă din Firebase."
        : "Nu am putut încărca mesajele.";
    }
    if (load !== proposalsLoad) return;
    renderAdmin();
  } catch (err) {
    if (load !== proposalsLoad) return;
    if (err.message === "NO_SESSION") return refreshAdmin();
    feedbackError = "Nu am putut încărca mesajele.";
    renderAdmin(
      err.message === "HTTP 403"
        ? "Baza de date refuză: verifică UID-ul de admin din regulile Firebase."
        : "Nu am putut încărca propunerile. Verifică internetul."
    );
  }
}

// Prețurile aprobate din toate orașele: „Acum” și mediile de marcă sunt pe oraș
async function loadCityPrices(token, load) {
  const { ok, status, data } = await requestJson(`${DOCS_URL}/preturi?pageSize=100`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store"
  });
  if (load !== proposalsLoad) return;
  if (!ok) throw new Error(`HTTP ${status}`);
  adminPrices = Object.fromEntries(
    (data.documents || []).flatMap((doc) => {
      const id = String(doc.name).split("/").pop();
      const city = id === "comune" ? CAPITAL : id.replace(/^oras_/, "");
      return cityName(city) ? [[city, parsePriceDoc(doc)]] : [];
    })
  );
}

// Aprobarea salvează prețul comun, apoi șterge propunerea
async function decideProposal(p, approve) {
  if (approve) {
    const ing = ingById[p.ing];
    adminPrices[p.city] = await writeSharedPrice(
      `${p.store}__${p.ing}`,
      {
        price: p.price,
        size: p.bulk ? 1000 : p.size,
        bulk: p.bulk,
        base: ing.prices?.[p.store] ?? null,
        baseSize: ing.packSize,
        at: p.at || new Date().toISOString()
      },
      "admin",
      p.city
    );
    refreshDisplayedPrices();
  }
  const token = await getIdToken("admin");
  // Dacă propunerea s-a schimbat între timp, nu o ștergem, ci reîncărcăm lista
  const check = p.updateTime ? `?currentDocument.updateTime=${encodeURIComponent(p.updateTime)}` : "";
  const { ok } = await requestJson(`${PROPOSALS_URL}/${encodeURIComponent(p.id)}${check}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!ok) return refreshAdmin();
  proposalsLoad++; // o reîncărcare pornită mai devreme ar aduce înapoi propunerea
  proposals = proposals.filter((other) => other.id !== p.id);
  renderAdmin();
}

function wireAdmin() {
  document.getElementById("adminLink")?.addEventListener("click", () => {
    const dialog = document.getElementById("priceDialog");
    pendingEntry = null;
    showLoginStep("admin");
    dialog.showModal();
    focusDialogField();
  });

  document.getElementById("adminLogoutBtn")?.addEventListener("click", () => {
    adminRevealed = false;
    clearSession("admin");
    refreshAdmin();
    window.scrollTo(0, 0);
  });

  // trecerea între pagina de admin și aplicație, fără să ieși din cont
  const switchScreen = (screen) => {
    writeStored(ADMIN_VIEW_KEY, screen);
    refreshAdmin();
    window.scrollTo(0, 0);
  };
  document.getElementById("adminAppBtn")?.addEventListener("click", () => switchScreen("app"));
  document.getElementById("adminOpenBtn")?.addEventListener("click", () => switchScreen(null));

  const stats = document.getElementById("statsBox");
  stats?.addEventListener("toggle", () => { if (stats.open) loadStats(); });
  document.getElementById("feedbackBox")?.addEventListener("click", onFeedbackClick);

  document.getElementById("variantBox")?.addEventListener("click", async (e) => {
    const button = e.target.closest("button[data-variant]");
    if (!button) return;
    button.closest("li").querySelectorAll("button").forEach((b) => (b.disabled = true));
    const { variant: action, key } = button.dataset;
    try {
      if (action === "remove") await removeApprovedVariant(key);
      else await decideVariant(key, action === "approve");
    } catch (err) {
      if (err.message === "NO_SESSION") return refreshAdmin();
      renderAdmin(
        err.message === "HTTP 403"
          ? "Baza de date refuză: verifică UID-ul de admin din regulile Firebase."
          : "Nu am reușit. Verifică internetul și încearcă din nou."
      );
    }
  });

  document.getElementById("adminList")?.addEventListener("click", async (e) => {
    const button = e.target.closest("button[data-action]");
    const p = button && proposals[Number(button.dataset.index)];
    if (!p) return;
    const buttons = button.closest("li").querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    try {
      await decideProposal(p, button.dataset.action === "approve");
    } catch (err) {
      if (err.message === "NO_SESSION") return refreshAdmin();
      renderAdmin(
        err.message === "HTTP 403"
          ? "Baza de date refuză: verifică UID-ul de admin din regulile Firebase."
          : "Nu am reușit. Verifică internetul și încearcă din nou."
      );
    }
  });
}

/* ----- Statistici anonime de folosire ----- */

// Ziua și ora României, indiferent de fusul telefonului
function roDayHour(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  // unele telefoane scriu miezul nopții „24”
  return { day: `${p.year}-${p.month}-${p.day}`, hour: String(Number(p.hour) % 24).padStart(2, "0") };
}

// „h” + două cifre: în documentul unei zile e ora, în „total” e numărul de zile
// (regulile din Firebase acceptă deja aceste câmpuri)
const hField = (n) => `h${String(n).padStart(2, "0")}`;

const PLAN_STATS = "statistici_planuri"; // colecție separată de „statistici”, cu regula ei în Firebase

function statsDocName(id, collection = "statistici") {
  return `projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${collection}/${id}`;
}

// „+1” la câmpurile date; documentul se creează dacă nu există
function addOne(id, fields, collection) {
  return {
    update: { name: statsDocName(id, collection), fields: {} },
    updateMask: { fieldPaths: [] },
    updateTransforms: fields.map((fieldPath) => ({ fieldPath, increment: { integerValue: "1" } }))
  };
}

let countingVisit = false;

// „bot/” și „bot;” sunt roboți de căutare; „CUBOT” e marcă de telefon
const isRobot = () => /bot[\/;]|crawl|spider/i.test(navigator.userAgent);

// Un telefon se numără o dată pe zi și o dată pe oră (în cel mult 3 ore pe zi).
// Trimitem doar „+1”, nimic despre telefon sau despre tine.
async function countVisit() {
  if (countingVisit || getSession("admin") || isRobot()) return;
  const { day, hour } = roDayHour();
  const seen = readStored(STATS_KEY) || {};
  const today = seen.day === day;
  const hours = today ? seen.hours || [] : [];
  if (hours.includes(hour) || hours.length >= STATS_HOURS_PER_DAY) return;
  // În câte zile diferite a fost deschisă aplicația aici (telefoanele numărate dinainte au măcar una)
  const days = (seen.days || (seen.day ? 1 : 0)) + (today ? 0 : 1);
  const fields = [`h${hour}`];
  if (!hours.length) fields.push("telefoane");
  if (!seen.day) fields.push("noi");
  const writes = [addOne(day, fields)];
  if (!seen.day) writes.push(addOne("total", ["telefoane"]));
  else if (!today && STATS_RETURN_DAYS.includes(days)) writes.push(addOne("total", [hField(days)]));
  countingVisit = true;
  try {
    const { ok } = await requestJson(`${DOCS_URL}:commit?key=${FIREBASE_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes })
    });
    if (ok) writeStored(STATS_KEY, { day, hours: [...hours, hour], days });
  } catch {
    // fără internet sau limita zilnică: încercăm la următoarea deschidere
  } finally {
    countingVisit = false;
  }
}

let countingPlan = false;

// Câte planuri se calculează, anonim. „planuri” = planurile numărate; „cuPlan” = telefoane care au calculat
// măcar unul (o dată pe zi, respectiv o dată în total)
async function countPlan() {
  if (countingPlan || getSession("admin") || isRobot()) return;
  const { day } = roDayHour();
  const seen = readStored(PLANS_KEY) || {};
  const today = seen.day === day ? seen.count || 0 : 0;
  if (today >= PLANS_PER_DAY) return;
  const writes = [
    addOne(day, today ? ["planuri"] : ["planuri", "cuPlan"], PLAN_STATS),
    addOne("total", seen.day ? ["planuri"] : ["planuri", "cuPlan"], PLAN_STATS)
  ];
  countingPlan = true;
  try {
    const { ok } = await requestJson(`${DOCS_URL}:commit?key=${FIREBASE_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ writes })
    });
    if (ok) writeStored(PLANS_KEY, { day, count: today + 1 });
  } catch {
    // fără internet sau limita zilnică: nu ținem minte, se numără la planul următor
  } finally {
    countingPlan = false;
  }
}

// Zilele de azi înapoi, ca „2026-12-29”
function lastDays(n) {
  const today = new Date(`${roDayHour().day}T12:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(today - i * DAY_MS).toISOString().slice(0, 10));
}

function hourChart(counts) {
  const max = Math.max(...counts);
  if (!max) return `<p class="muted stats-best">Nicio folosire.</p>`;
  const peak = counts.indexOf(max);
  const at = (h) => `${String(h).padStart(2, "0")}:00`;
  const best = `Cea mai aglomerată oră: ${at(peak)}–${at(peak + 1)} (${max})`;
  const cols = counts
    .map((n) => `<span class="stats-col" style="height:${n ? Math.max(8, Math.round((n / max) * 100)) : 0}%"></span>`)
    .join("");
  return `<div class="stats-hours" role="img" aria-label="${best}">${cols}</div>
    <div class="stats-axis" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
    <p class="muted stats-best">${best}</p>`;
}

function renderStats(days, docs, plans) {
  const msg = document.getElementById("statsMsg");
  const oldest = days.filter((d) => docs[d]).pop();
  msg.textContent = oldest || docs.total
    ? ""
    : "Încă nu s-a numărat nimic. Cifrele apar după ce deschid aplicația alte telefoane (al tău, de admin, nu se numără).";
  msg.hidden = !msg.textContent;
  if (msg.textContent) {
    document.getElementById("statsBody").innerHTML = "";
    return;
  }

  const count = (d, field) => readNumber(docs[d]?.[field]) || 0;
  const plan = (d, field) => readNumber(plans?.[d]?.[field]) || 0;
  const byHour = (list) =>
    Array.from({ length: 24 }, (_, h) => list.reduce((s, d) => s + count(d, hField(h)), 0));
  const returning = (d) => Math.max(0, count(d, "telefoane") - count(d, "noi")); // au mai fost în altă zi
  const entries = (d) => byHour([d]).reduce((s, n) => s + n, 0);
  const all = count("total", "telefoane");
  const cameBack = Math.min(all, count("total", hField(STATS_RETURN_DAYS[0])));
  const often = Math.min(cameBack, count("total", hField(STATS_RETURN_DAYS[1])));
  const shown = days.slice(0, oldest ? days.indexOf(oldest) + 1 : 1);
  const busiest = Math.max(1, ...shown.map((d) => count(d, "telefoane")));
  const label = (d) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString("ro-RO", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const row = (d) => `
    <li><details>
      <summary><span><span class="fold-chevron" aria-hidden="true"></span>${label(d)}</span>
        <span class="stats-bar" aria-hidden="true"><i style="width:${Math.round((count(d, "telefoane") / busiest) * 100)}%"></i></span>
        <strong>${count(d, "telefoane")}</strong></summary>
      <p class="muted stats-day">${countWord(count(d, "noi"), "nou", "noi")} · ${countWord(returning(d), "revenit", "reveniți")} · ${countWord(entries(d), "intrare", "intrări")}${plans?.[d] ? ` · ${countWord(plan(d, "planuri"), "plan", "planuri")} de pe ${countWord(plan(d, "cuPlan"), "telefon", "telefoane")}` : ""}</p>
      ${hourChart(byHour([d]))}
    </details></li>`;

  document.getElementById("statsBody").innerHTML = `
    <div class="stats-nums">
      <div><strong>${count(days[0], "telefoane")}</strong><span>azi</span></div>
      <div><strong>${count(days[1], "telefoane")}</strong><span>ieri</span></div>
      <div><strong>${count("total", "telefoane")}</strong><span>de la început</span></div>
    </div>
    <p class="muted">Telefoane care au deschis aplicația. „De la început” numără fiecare telefon o singură dată. Cel de admin nu se numără.</p>
    <h3>Planuri calculate</h3>
    ${plans ? `<div class="stats-nums">
      <div><strong>${plan(days[0], "planuri")}</strong><span>azi</span></div>
      <div><strong>${plan(days[1], "planuri")}</strong><span>ieri</span></div>
      <div><strong>${plan("total", "planuri")}</strong><span>de la început</span></div>
    </div>
    <p class="muted">${countWord(plan("total", "cuPlan"), "telefon a calculat", "telefoane au calculat")} cel puțin un plan. Azi: ${plan(days[0], "cuPlan")} din ${count(days[0], "telefoane")}, ieri: ${plan(days[1], "cuPlan")} din ${count(days[1], "telefoane")}.</p>
    <p class="muted">Se numără „Calculează planul” când iese o listă, cel mult 3 pe zi de telefon; „Alt meniu” nu. Doar de când există contorul.</p>`
    : `<p class="muted">Ca să apară, publică în Firebase regulile noi (sunt în README).</p>`}
    <h3>Cine revine</h3>
    <div class="stats-split">
      <div><strong>${all - cameBack}</strong><span>o singură zi</span></div>
      <div><strong>${cameBack - often}</strong><span>2–4 zile</span></div>
      <div><strong>${often}</strong><span>5+ zile</span></div>
    </div>
    <p class="muted">${cameBack} din ${countWord(all, "telefon", "telefoane")} ${cameBack === 1 ? "a revenit" : "au revenit"} în altă zi. Reveniți azi: ${returning(days[0])}, ieri: ${returning(days[1])}.</p>
    <h3>La ce ore, în ultimele 7 zile</h3>
    ${hourChart(byHour(days.slice(0, 7)))}
    <p class="muted">Un telefon apare în cel mult 3 ore pe zi; o astfel de oră înseamnă o „intrare”.</p>
    <h3>Pe zile (atinge o zi pentru ore)</h3>
    <ul class="stats-days">${shown.map(row).join("")}</ul>`;
}

async function loadStats() {
  const msg = document.getElementById("statsMsg");
  const body = document.getElementById("statsBody");
  msg.textContent = "Se încarcă…";
  msg.hidden = Boolean(body.innerHTML); // la reîmprospătare rămân cifrele vechi până vin cele noi
  try {
    const token = await getIdToken("admin");
    const days = lastDays(STATS_DAYS);
    const read = async (collection) => {
      const { ok, status, data } = await requestJson(`${DOCS_URL}:batchGet`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ documents: [...days, "total"].map((id) => statsDocName(id, collection)) })
      });
      if (!ok) throw new Error(`HTTP ${status}`);
      const docs = {};
      for (const r of data) if (r.found) docs[r.found.name.split("/").pop()] = r.found.fields || {};
      return docs;
    };
    // planurile se cer separat: fără regula lor în Firebase, restul statisticilor se văd ca până acum
    const [docs, plans] = await Promise.all([
      read(),
      read(PLAN_STATS).catch((err) => {
        if (err.message === "HTTP 403") return null;
        throw err;
      })
    ]);
    renderStats(days, docs, plans);
  } catch (err) {
    if (err.message === "NO_SESSION") return refreshAdmin();
    body.innerHTML = "";
    msg.textContent = err.message === "HTTP 403"
      ? "Baza de date refuză: adaugă în Firebase regula pentru statistici (e în README)."
      : "Nu am putut încărca statisticile. Verifică internetul.";
    msg.hidden = false;
  }
}

function resetStats() {
  const box = document.getElementById("statsBox");
  if (!box) return;
  box.open = false;
  document.getElementById("statsBody").innerHTML = "";
  document.getElementById("statsMsg").hidden = true;
}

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
  return `${dec((Math.round(val * 100) / 100).toFixed(2))} lei`;
}

// Gramele și mililitrii întregi, bucățile în sferturi (sub una) sau jumătăți,
// în sus, ca să nu pară că ajung mai puține pachete
function roundShownQty(qty, unit) {
  const up = (step) => Math.ceil(qty / step - 1e-6) * step;
  return unit === "buc" ? up(qty < 1 ? 0.25 : 0.5) : qty < 1 ? Math.round(qty * 10) / 10 : Math.round(qty);
}

// Cu virgulă
function formatQty(qty, unit) {
  const rounded = roundShownQty(qty, unit);
  // în engleză „pcs” e plural: la o singură bucată scriem „pc”
  const label = LANG === "en" && unit === "buc" && rounded <= 1 ? "pc" : unitLabel(unit);
  return `${dec(rounded)} ${label}`;
}

/* ----- Cantitățile din lista de cumpărături: toate se formatează aici ----- */

// Verdețurile „(legătură)” sunt în date.json la bucată: în listă scriem „2 legături”, fără paranteza din nume
const BUNCH_MARK = / \((legătură|bunch)\)$/;

function isBunch(id) {
  const ing = ingById[id];
  return ing.unit === "buc" && ing.packSize === 1 && BUNCH_MARK.test(ing.name);
}

function listName(id) {
  return isBunch(id) ? ingById[id].name.replace(BUNCH_MARK, "") : ingById[id].name;
}

// „500 g”, „1,5 kg” (de la 1000 g sau ml în sus), „2 legături”, „4 buc”
function listQty(qty, id) {
  const { unit } = ingById[id];
  if (isBunch(id)) {
    const count = roundShownQty(qty, unit);
    const word = count === 1 || (LANG === "en" && count < 1) ? tr("legătură") : tr("legături");
    return `${dec(count)} ${word}`;
  }
  const whole = Math.round(qty);
  if (unit !== "buc" && whole >= 1000) {
    // în sus, la 10 g, ca să nu pară mai puțin decât cere planul
    return `${dec(Math.ceil(whole / 10) / 100)} ${unit === "g" ? "kg" : "l"}`;
  }
  return formatQty(qty, unit);
}

// Pachete de câte 1 kg, 1 l sau o bucată: se scriu adunate
const isAdded = (i) => i.packSize === (ingById[i.id].unit === "buc" ? 1 : 1000);

// Ce cumperi la pachet: fără „1 ×”, iar „×” rămâne doar la mai multe pachete diferite de 1 bucată sau 1 kg
function packText(i) {
  if (i.packs === 1) return listQty(i.packSize, i.id);
  const total = listQty(i.packs * i.packSize, i.id);
  if (isAdded(i)) return total;
  const each = `${i.packs} × ${listQty(i.packSize, i.id)}`;
  return ingById[i.id].unit === "buc" ? each : `${each} (${total})`;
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
    if (raw) {
      const prefs = JSON.parse(raw);
      // „Mai multe proteine” era implicit până acum: trece o singură dată pe „Automat”
      if (!prefs.goalV && prefs.nutritionGoal === "proteine") prefs.nutritionGoal = "auto";
      return prefs;
    }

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
        nutritionGoal: validGoals.includes(v3.priority) ? v3.priority : "auto",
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
        nutritionGoal: validGoals.includes(v2.priority) ? v2.priority : "auto",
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
        nutritionGoal: "auto",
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

/* ----- Regimuri alimentare: ce nu are voie și cu ce se înlocuiește ----- */

const DIETS = ["lactoza", "lapte", "gluten", "ou", "vegetarian", "vegan", "post", "post_peste"];

// Mai multe lucruri scrise deodată: „lapte și ouă”, „gluten/lactoză”, „fără lactoză fără gluten”
const EXCLUSION_SPLIT = /[,;\n\/+&]+|\.\s+|\s+(?:[sșş]i|sau|ori|dar|nici|plus|and|or|nor|but)\s+|\s+(?=(?:f[aă]r[aă]|no|without)\s)/i;
// Cuvintele de dinaintea alimentului: „am alergie la nuci”, „nu-mi place ceapa” (fără diacritice, „-” desfăcut)
const EXCLUSION_FILLER = /^(?:(?:eu|sunt|am|o|si|fara|nu|n|i|mi|imi|mie|place|plac|agreez|iubesc|prefer|suport|tolerez|vreau|as|vrea|sa|pot|mananc|manca|consum|consuma|voie|evit|nimic|orice|urme|de|din|cu|la|pe|baza|gust|gustul|derivate|derivatele|alte|alti|altele|samburi|produse|produsele|mancare|alimente|retete|regim|dieta|probleme|boala|deloc|chiar|prea|alergi\w*|intoleran\w*|im|m|allerg\w*|to|no|not|without|don|t|dont|do|can|cant|cannot|eat|eating|like|love|want|avoid|avoiding|any|the|an|have|has|got|also|intoleran\w*|please|my|diet|foods?|products?|dishes|dish|meals?|anything|everything|nothing|with|of|free|sensitiv\w*|consume|stay|away|from|never|hate|dislike|is|are|it|s|some|all|kinds?|types?|sort|lots?|contain\w*|including|very|really|allowed)(?:\s+|$))+/;
// Cuvinte care nu schimbă alimentul: „ceapă crudă”, „ciuperci deloc”, „alergie severă la nuci”
const EXCLUSION_NOISE = new Set(("de din cu la si nici nu mai deloc prea chiar foarte tare tot toate toata totul orice fel forma sub in mancare mancaruri retete crud cruda crude fiert fiarta fierte prajit prajita prajite gatit gatita gatite copt coapta coapte cruzi fierti prajiti gatiti copti proaspeti feliati rasi proaspat proaspata proaspete feliat feliata ras rasa extravirgin verde verzi rosu alb alba albe albi galben galbena galbene negru neagra negre severa sever grava grav puternica puternic usoara mare va rog pls multumesc inclusiv neaparat niciodata" +
  // la fel, în engleză
  " raw cooked boiled fried roasted baked grilled steamed fresh sliced chopped grated ground whole dried smoked green red white yellow black brown severe serious strong mild bad very much too at all any every really also please thanks thank you free allergy allergies intolerant intolerance food foods dish dishes product products meal meals diet diets stuff thing things either anything everything nothing allowed sweet light big small extra virgin").split(" "));
const CONNECTORS = new Set(["de", "din", "cu"]);
// „ulei de arahide”, „pastă de susan”: contează ce urmează după „de”
const CARRIERS = new Set("ulei pasta unt lapte sos suc faina crema seminte miez felii bucati zeama conserva bautura piure file frunze fire albus albusul galbenus galbenusul praf pudra granule fulgi".split(" "));
// „ton în ulei”, „ceapă la cuptor”: ce urmează e felul de pregătire, nu alt aliment de scos
const PREPARED = new Set(["in", "la", "pe"]);

/* ----- Ce înseamnă fiecare aliment scris -----
   w = cum îl scriu oamenii (fără diacritice); i = produsele scoase; t = etichetele scoase;
   m = produse cu compoziție diferită de la marcă la marcă: rămân, dar amintim să verifici eticheta.
   Un produs nou din date.json se poate exclude după nume sau etichetă, fără să fie trecut aici. */
const MIX = ["legume_congelate"];
const BREAD = ["paine", "chifle", "lipie", "pesmet", "paine_fg", "chifle_fg", "lipie_fg"];
const COLD_CUTS = ["sunca", "bacon", "chorizo"];
const FOODS = [
  // legume
  { w: "ceapa|cepe|ceapa rosie|cepe rosii|ceapa galbena|ceapa alba", t: ["ceapa"], m: MIX },
  { w: "ceapa verde|cepe verzi|ceapa de primavara", i: ["ceapa_verde"] },
  { w: "praz", i: ["praz"], m: MIX },
  { w: "usturoi|catei de usturoi|catel de usturoi", t: ["usturoi"], m: ["curry", "chorizo"] },
  { w: "rosii|rosie|tomate|tomata|sos de rosii|suc de rosii|conserva de rosii|rosii cherry", t: ["rosii"] },
  { w: "bulion", i: ["bulion", "pasta_tomate", "rosii_pasate"] },
  { w: "pasta de tomate|pasta de rosii|pasta tomate", i: ["pasta_tomate"] },
  { w: "rosii pasate|pasata|passata", i: ["rosii_pasate"] },
  { w: "ardei|ardei gras|ardei grasi|gogosar|gogosari|ardei capia|capia|ardei rosu|ardei rosii", i: ["ardei"], t: ["ardei"], m: MIX },
  { w: "boia|paprika|boia dulce|boia de ardei|boia iute|boia afumata|boia rosie|paprika rosie", i: ["boia_dulce"], m: ["chorizo"] },
  { w: "castravete|castraveti|castraveciori", i: ["castravete"] },
  { w: "varza|verze|varza alba|varza rosie", i: ["varza", "varza_murata"] },
  { w: "varza murata|muraturi", i: ["varza_murata"] },
  { w: "salata|salate|salata verde|salata iceberg|iceberg|laptuca", i: ["salata_verde"] },
  { w: "spanac", i: ["spanac_congelat"] },
  { w: "broccoli|brocoli", i: ["broccoli"], m: MIX },
  { w: "conopida", i: ["conopida"], m: ["legume_congelate", "legume_ciorba"] },
  { w: "dovlecel|dovlecei|zucchini|zuchini", i: ["dovlecel"], m: MIX },
  { w: "dovleac|dovleci", i: ["dovleac", "seminte_dovleac"] },
  { w: "vinete|vanata|vinata|salata de vinete", i: ["vinete"], m: MIX },
  { w: "ciuperci|ciuperca|ciupercute|champignon|champignoni|pleurotus", i: ["ciuperci"], t: ["ciuperci"], m: MIX },
  { w: "cartofi|cartof|cartofi albi", i: ["cartofi", "cartofi_dulci"], m: ["legume_ciorba"] },
  { w: "cartofi dulci|cartof dulce|batat|batata", i: ["cartofi_dulci"] },
  { w: "morcov|morcovi", i: ["morcov"], t: ["morcov"], m: MIX },
  { w: "pastarnac", t: ["pastarnac"] },
  { w: "telina|apio", t: ["telina"], m: ["legume_congelate", "curry", "bors", ...COLD_CUTS] },
  { w: "patrunjel", i: ["patrunjel"], t: ["patrunjel"] },
  { w: "marar", i: ["marar"] },
  { w: "leustean", i: ["leustean"], m: ["bors"] },
  { w: "verdeturi|verdeata", t: ["verdeturi"] },
  { w: "mazare", i: ["mazare"], m: ["legume_congelate", "legume_ciorba"] },
  { w: "porumb", i: ["porumb", "malai"], m: MIX },
  { w: "porumb dulce", i: ["porumb"], m: MIX },
  { w: "faina de porumb|malai de porumb", i: ["malai"] },
  { w: "fasole", i: ["fasole_rosie", "fasole_alba", "fasole_neagra", "fasole_verde"], m: ["legume_congelate", "legume_ciorba"] },
  { w: "fasole boabe", i: ["fasole_rosie", "fasole_alba", "fasole_neagra"] },
  { w: "fasole verde|fasole pastai|pastai", i: ["fasole_verde"], m: ["legume_congelate", "legume_ciorba"] },
  { w: "fasole rosie", i: ["fasole_rosie"] },
  { w: "fasole alba", i: ["fasole_alba"] },
  { w: "fasole neagra", i: ["fasole_neagra"] },
  { w: "naut", i: ["naut", "naut_uscat", "faina_naut"] },
  { w: "linte", i: ["linte", "linte_verde"] },
  { w: "linte rosie", i: ["linte"] },
  { w: "linte verde", i: ["linte_verde"] },
  { w: "legume|zarzavat|zarzavaturi", t: ["legume"] },
  { w: "leguminoase", t: ["leguminoase"] },
  { w: "amestec de legume|mix de legume|legume congelate", i: ["legume_congelate", "legume_ciorba"] },
  // fructe
  { w: "fructe|fruct", t: ["fructe"] },
  { w: "fructe de padure|fructe rosii", i: ["fructe_padure"] },
  { w: "capsuni|capsuna|cirese|cireasa|visine|visina|zmeura|mure|mura|afine|afina|coacaze", m: ["fructe_padure"] },
  { w: "avocado", i: ["avocado"] },
  { w: "lamaie|lamai|citrice|zeama de lamaie|suc de lamaie", i: ["lamaie"] },
  { w: "mar|mere", i: ["mere"] },
  { w: "para|pere", i: ["pere"] },
  { w: "banana|banane", i: ["banane"] },
  { w: "pruna|prune|prune uscate", i: ["prune_uscate"] },
  { w: "curmala|curmale", i: ["curmale"] },
  { w: "caisa|caise|caise uscate", i: ["caise_uscate"] },
  { w: "stafide|stafida|struguri", i: ["stafide"] },
  { w: "fructe uscate|fructe deshidratate", i: ["prune_uscate", "curmale", "caise_uscate", "stafide"] },
  { w: "masline|maslina", i: ["masline"] },
  // carne
  { w: "carne", t: ["carne"] },
  { w: "carne rosie", t: ["porc", "vita"] },
  { w: "porc|carne de porc", t: ["porc"] },
  { w: "vita|vitel|carne de vita|carne de vitel", t: ["vita"] },
  { w: "pui|carne de pui|pasare|carne de pasare", t: ["pui"] },
  { w: "piept|piept de pui", i: ["piept_pui"] },
  { w: "pulpe|pulpe de pui|pulpa de pui", i: ["pulpe_pui"] },
  { w: "carne tocata|tocatura", i: ["carne_vita", "carne_porc_tocata"] },
  { w: "carne tocata de porc|carne de porc tocata", i: ["carne_porc_tocata"] },
  { w: "carne tocata de vita|carne de vita tocata", i: ["carne_vita"] },
  { w: "muschi|muschi de porc|muschiulet|muschiulet de porc", i: ["muschi_porc"] },
  { w: "mezeluri|mezel", i: ["bacon", "sunca", "chorizo"] },
  { w: "sunca|jambon", i: ["sunca"] },
  { w: "bacon|costita|slanina", i: ["bacon"] },
  { w: "salam|chorizo|carnat|carnati|carnaciori", i: ["chorizo"] },
  // pește
  { w: "peste|pesti|carne de peste", t: ["peste"] },
  { w: "fructe de mare|crustacee", t: ["fructe de mare"] },
  { w: "creveti|crevete", i: ["creveti"] },
  { w: "somon", i: ["somon", "somon_afumat"] },
  { w: "somon afumat|peste afumat", i: ["somon_afumat"] },
  { w: "ton", i: ["ton_conserva"] },
  { w: "cod|peste alb", i: ["file_peste_alb"] },
  { w: "pastrav", i: ["pastrav"] },
  { w: "macrou", i: ["macrou"] },
  // lactate („lapte”, „lactate”, „lactoză” sunt regimuri, în DIET_WORDS)
  { w: "branza|brinza|branzeturi", t: ["branza"], i: ["branza_vegetala"] },
  { w: "telemea|branza telemea|feta", i: ["telemea", "telemea_fl"] },
  { w: "cascaval", i: ["cascaval", "cascaval_fl"] },
  { w: "mozzarella|mozarella", i: ["mozzarella", "mozzarella_fl"] },
  { w: "parmezan|parmigiano|grana padano", i: ["parmezan"] },
  { w: "branza de vaci|branza proaspata", i: ["branza_vaci", "branza_vaci_fl"] },
  { w: "crema de branza|branza crema", i: ["crema_branza", "crema_branza_fl"] },
  { w: "smantana|smintina", i: ["smantana_gatit", "smantana_20", "smantana_fl"] },
  { w: "iaurt|iaurturi", t: ["iaurt"] },
  { w: "iaurt grecesc", i: ["iaurt_grecesc", "iaurt_fl"] },
  { w: "unt", i: ["unt", "unt_fl"] },
  { w: "margarina", i: ["margarina"] },
  // soia și băuturi vegetale
  { w: "soia", t: ["soia"], m: ["legume_congelate", "margarina", ...BREAD, ...COLD_CUTS] },
  { w: "tofu", i: ["tofu", "tofu_afumat"] },
  { w: "sos de soia", i: ["sos_soia", "sos_soia_fg"] },
  { w: "lapte de soia|bautura de soia", i: ["bautura_soia"] },
  { w: "lapte de ovaz|bautura de ovaz", i: ["bautura_ovaz"] },
  { w: "lapte de orez|bautura de orez", i: ["bautura_orez"] },
  { w: "lapte vegetal|lapte de plante|bauturi vegetale", i: ["bautura_soia", "bautura_ovaz", "bautura_orez"] },
  { w: "lapte de cocos|lapte de nuca de cocos", i: ["lapte_cocos"] },
  { w: "cocos|nuca de cocos", t: ["cocos"] },
  { w: "lapte de migdale", i: ["migdale"] },
  // nuci și semințe
  { w: "nuci|nuca|fructe cu coaja|fructe cu coaja lemnoasa|fructe cu coaja tare|fructe oleaginoase|oleaginoase|fructe uleioase", t: ["nuci"], i: ["migdale"] },
  // „fructe seci” poate însemna și nuci, și fructe uscate: scoatem amândouă
  { w: "fructe seci", t: ["nuci"], i: ["migdale", "prune_uscate", "curmale", "caise_uscate", "stafide"] },
  { w: "miez de nuca", i: ["nuci"] },
  { w: "aluna|alune|arahida|arahide|alune de pamant", i: ["arahide", "unt_arahide"] },
  { w: "unt de arahide|pasta de arahide", i: ["unt_arahide"] },
  { w: "migdala|migdale", i: ["migdale"] },
  { w: "samanta|seminte|seminte oleaginoase", t: ["seminte"], m: ["paine", "chifle"] },
  { w: "susan|sesam|sezam", t: ["susan"], m: BREAD },
  { w: "tahini|pasta de susan", i: ["tahini"] },
  { w: "chia|seminte de chia", i: ["chia"] },
  { w: "seminte de dovleac", i: ["seminte_dovleac"] },
  { w: "seminte de floarea soarelui", m: ["paine", "chifle"] },
  // cereale
  { w: "cereale", t: ["cereale"] },
  { w: "orez", t: ["orez"] },
  { w: "ovaz|fulgi de ovaz", t: ["ovaz"] },
  { w: "paste|pasta|paste fainoase|macaroane|spaghete|spaghetti|penne|fusilli|tagliatelle", i: ["paste", "paste_fg"] },
  { w: "taitei|taietei|noodles|taitei de orez", i: ["taitei_orez"] },
  { w: "paine|piine|paini", i: ["paine", "paine_fg", "chifle", "chifle_fg", "pesmet", "pesmet_fg"] },
  { w: "chifla|chifle", i: ["chifle", "chifle_fg"] },
  { w: "pesmet", i: ["pesmet", "pesmet_fg"] },
  { w: "lipie|lipii|tortilla|tortille|wrap|wraps", i: ["lipie", "lipie_fg"] },
  { w: "faina|faina alba|faina de grau", i: ["faina", "faina_fg"] },
  { w: "faina de naut", i: ["faina_naut"] },
  { w: "gris", i: ["gris"] },
  { w: "bulgur", i: ["bulgur"] },
  { w: "malai|mamaliga|polenta", i: ["malai"] },
  { w: "mei", i: ["mei"] },
  { w: "hrisca", i: ["hrisca"] },
  { w: "praf de copt", i: ["praf_copt", "praf_copt_fg"] },
  // condimente, sosuri, uleiuri
  { w: "condiment|condimente|mirodenii", t: ["condimente"] },
  { w: "curry|pudra de curry", i: ["curry"] },
  { w: "coriandru", m: ["curry"] },
  { w: "ghimbir", i: ["ghimbir"], m: ["curry"] },
  { w: "turmeric|curcuma", i: ["curcuma"], m: ["curry"] },
  { w: "chimion|chimen", i: ["chimion"], m: ["curry"] },
  { w: "scortisoara", i: ["scortisoara"] },
  { w: "oregano", i: ["oregano"] },
  { w: "busuioc", i: ["busuioc_uscat"] },
  { w: "menta", i: ["menta"] },
  { w: "mustar|mustar de dijon|mustar clasic", i: ["mustar"], m: ["curry"] },
  { w: "picant|picanta|picante|iute|iuti", m: ["chorizo", "curry"] },
  { w: "otet", i: ["otet"] },
  { w: "bors", i: ["bors"] },
  { w: "sos|sosuri", t: ["sos"], i: ["sos_soia"] },
  { w: "ulei|uleiuri", t: ["ulei"] },
  { w: "ulei de masline", i: ["ulei_masline"] },
  { w: "floarea soarelui|ulei de floare|ulei de floarea|ulei de floarea soarelui", i: ["ulei_fs"] },
  { w: "ulei de susan", i: ["ulei_susan"] },
  { w: "zahar", i: ["zahar"] },
  { w: "miere", i: ["miere"] },
  { w: "indulcitor|indulcitori", t: ["indulcitor"] },
  { w: "conserva|conserve", t: ["conserva"] },
  { w: "congelat|congelate", t: ["congelate"], i: ["mazare", "fructe_padure"] },
  // de casă sau doar „dacă vrei” în pași: nu se cumpără
  { w: "apa|sare|piper|cimbru|rozmarin|dafin|foaie de dafin|foi de dafin|frunze de dafin|ardei iute|ardei iuti", optional: true }
];
const FOOD_INDEX = new Map(FOODS.flatMap((food) => food.w.split("|").map((word) => [word, food])));

// Cum scrie cineva în engleză → cuvântul din lista de mai sus (deci exact aceleași produse excluse)
const EN_FOODS = new Map(Object.entries({
  ceapa: "onion|red onion|yellow onion|white onion|brown onion", "ceapa verde": "spring onion|green onion|scallion", praz: "leek",
  usturoi: "garlic|garlic clove|clove of garlic", rosii: "tomato|cherry tomato|chopped tomatoes|canned tomatoes|tinned tomatoes|tomato sauce|tomato juice",
  bulion: "tomato puree", "pasta de tomate": "tomato paste", pasata: "passata|tomato passata|crushed tomatoes",
  ardei: "pepper|bell pepper|sweet pepper|capsicum|red pepper|green pepper|yellow pepper", boia: "paprika powder|sweet paprika|smoked paprika",
  castraveti: "cucumber", varza: "cabbage", "varza murata": "sauerkraut|pickled cabbage", muraturi: "pickle|pickled vegetables",
  salata: "lettuce|salad|iceberg lettuce", spanac: "spinach", broccoli: "brocoli", conopida: "cauliflower",
  dovlecel: "courgette|zucchini", dovleac: "pumpkin|squash|butternut squash", vinete: "eggplant|aubergine", ciuperci: "mushroom",
  cartofi: "potato|potatoes", "cartofi dulci": "sweet potato|sweet potatoes|yam", morcovi: "carrot", pastarnac: "parsnip",
  telina: "celery|celeriac", patrunjel: "parsley", marar: "dill", leustean: "lovage", verdeturi: "herbs|greens",
  mazare: "pea|green pea", porumb: "corn|maize|cornstarch|corn starch", "porumb dulce": "sweetcorn|sweet corn",
  malai: "cornmeal|polenta|corn flour|cornflour", fasole: "bean", "fasole verde": "green bean|string bean|french bean",
  "fasole rosie": "kidney bean|red bean|red kidney bean", "fasole alba": "white bean|cannellini bean", "fasole neagra": "black bean",
  naut: "chickpea|chick pea|garbanzo|garbanzo bean", linte: "lentil", "linte rosie": "red lentil", "linte verde": "green lentil|brown lentil",
  legume: "vegetable|veg|veggies", leguminoase: "legume|pulses|pulse", "amestec de legume": "mixed vegetables|frozen vegetables|vegetable mix",
  fructe: "fruit", "fructe de padure": "berry|berries|mixed berries|forest fruit",
  capsuni: "strawberry|cherry|raspberry|blackberry|blueberry|cranberry|currant", avocado: "avocados", lamaie: "lemon|lime|citrus|lemon juice",
  mere: "apple", pere: "pear", banane: "banana", prune: "plum|prune", curmale: "date|dates", caise: "apricot|dried apricot",
  stafide: "raisin|sultana|grape", "fructe uscate": "dried fruit", masline: "olive",
  carne: "meat", "carne rosie": "red meat", porc: "pork", vita: "beef|veal", pui: "chicken|poultry",
  "piept de pui": "chicken breast", "pulpe de pui": "chicken thigh|chicken leg|drumstick|chicken drumstick",
  "carne tocata": "mince|minced meat|ground meat", "carne tocata de porc": "minced pork|ground pork|pork mince",
  "carne tocata de vita": "minced beef|ground beef|beef mince", "muschi de porc": "pork loin|pork tenderloin|tenderloin",
  mezeluri: "cold cuts|cold meats|deli meats|deli meat|processed meat", sunca: "ham", slanina: "bacon rashers|pancetta|lard",
  salam: "sausage|salami|chorizo sausage",
  peste: "fish|oily fish", "fructe de mare": "seafood|shellfish|crustacean|sea food", creveti: "shrimp|prawn", somon: "salmon",
  "somon afumat": "smoked salmon|smoked fish", ton: "tuna", "peste alb": "white fish|cod fillet|hake", pastrav: "trout", macrou: "mackerel",
  branza: "cheese", telemea: "white cheese|brined cheese|feta cheese", cascaval: "hard cheese|cheddar|yellow cheese|kashkaval",
  parmezan: "parmesan|parmesan cheese", "branza de vaci": "cottage cheese|fresh cheese|curd cheese|quark", "crema de branza": "cream cheese",
  smantana: "cream|sour cream|cooking cream|single cream|double cream|heavy cream", iaurt: "yogurt|yoghurt",
  "iaurt grecesc": "greek yogurt|greek yoghurt", unt: "butter", margarina: "margarine",
  soia: "soy|soya", "sos de soia": "soy sauce|soya sauce", "lapte de soia": "soy milk|soya milk|soy drink",
  "lapte de ovaz": "oat milk|oat drink", "lapte de orez": "rice milk|rice drink", "lapte vegetal": "plant milk|plant drink|plant-based milk",
  "lapte de cocos": "coconut milk", cocos: "coconut", "lapte de migdale": "almond milk",
  nuci: "nut|tree nut|tree nuts", "miez de nuca": "walnut|walnut kernel", arahide: "peanut|ground nut|groundnut",
  "unt de arahide": "peanut butter", migdale: "almond", seminte: "seed", susan: "sesame|sesame seed|sesame seeds",
  "seminte de chia": "chia seed|chia seeds", "seminte de dovleac": "pumpkin seed|pumpkin seeds",
  "seminte de floarea soarelui": "sunflower seed|sunflower seeds",
  cereale: "cereal|grain|cereals", orez: "rice", ovaz: "oat|oats|oatmeal|porridge oats|rolled oats", paste: "spaghetti|macaroni|noodle pasta",
  taitei: "noodle|noodles|rice noodles", paine: "bread|loaf", chifle: "bun|roll|bread roll", pesmet: "breadcrumb|breadcrumbs",
  lipie: "flatbread|flat bread|tortillas|pita|pitta|wraps", faina: "flour|wheat flour|plain flour", "faina de naut": "chickpea flour|gram flour",
  gris: "semolina", mamaliga: "polenta porridge", mei: "millet", hrisca: "buckwheat", "praf de copt": "baking powder",
  condimente: "spice|spices|seasoning", curry: "curry powder", coriandru: "coriander|cilantro", ghimbir: "ginger", turmeric: "curcumin",
  chimion: "cumin|caraway", scortisoara: "cinnamon", busuioc: "basil", menta: "mint|peppermint", mustar: "mustard|dijon mustard",
  picant: "spicy|spicy food|hot|hot food|hot spices|chili|chilli|chili flakes|chilli flakes", otet: "vinegar", sos: "sauce",
  ulei: "oil", "ulei de masline": "olive oil|extra virgin olive oil", "floarea soarelui": "sunflower oil", "ulei de susan": "sesame oil",
  zahar: "sugar", miere: "honey", indulcitor: "sweetener", conserva: "canned|tinned|canned food|tinned food", congelat: "frozen|frozen food",
  apa: "water", sare: "salt", piper: "black pepper|peppercorn", cimbru: "thyme", rozmarin: "rosemary", dafin: "bay leaf|bay leaves|laurel",
  // regimuri
  lactoza: "lactose", lapte: "milk|dairy|casein|whey|cow milk|cows milk", gluten: "wheat|coeliac|celiac|coeliac disease|celiac disease",
  ou: "egg|egg white|egg yolk|eggs", vegan: "plant based|plant-based", post: "lent|fasting|orthodox fasting|lenten",
  "post cu peste": "fish fasting"
}).flatMap(([ro, words]) => words.split("|").map((word) => [word, ro])));
// „peanut oil”, „sesame paste”: în engleză alimentul vine înaintea preparatului
const EN_CARRIERS = new Set("oil butter milk sauce paste flour cream juice drink powder seed syrup extract stock broth flake".split(" "));

// Forma din tabel a unui cuvânt englezesc („tomatoes” → „tomato”, „berries” → „berry”)
function englishFood(phrase) {
  const forms = [phrase, phrase.replace(/ies$/, "y"), phrase.replace(/es$/, ""), phrase.replace(/s$/, "")];
  const hit = forms.find((form) => EN_FOODS.has(form));
  return hit === undefined ? null : EN_FOODS.get(hit);
}

// Formele fără articol ale primului cuvânt: „merele” → „mere”, „carnea de porc” → „carne de porc”
const ARTICLE_ENDINGS = [["ului", ""], ["lor", ""], ["ul", ""], ["le", ""], ["ua", ""], ["ii", "i"], ["ia", "ie"], ["ea", "e"], ["a", ""]];

function headForms(phrase) {
  const [head, ...rest] = phrase.split(" ");
  const cut = ARTICLE_ENDINGS.filter(([end]) => head.length > end.length + 1 && head.endsWith(end))
    .map(([end, to]) => head.slice(0, -end.length) + to);
  return [head, ...cut].map((h) => [h, ...rest].join(" "));
}

// Numele produsului (sau începutul lui), codul ori eticheta
function idsByName(phrase) {
  // „ulei de”, „lapte de” nu sunt nume: altfel ar prinde orice „Ulei de …”
  if (phrase.length < 3 || EXCLUSION_NOISE.has(phrase.split(" ").pop())) return [];
  return (appData?.ingredients || [])
    .filter((ing) => {
      const plain = (text) => normalizeText(text).replace(/\([^)]*\)/g, " ").replace(/[^a-z]+/g, " ").trim();
      const name = plain(ing.nameRo || ing.name);
      return name === phrase || name.startsWith(`${phrase} `) || ing.id.replace(/_/g, " ") === phrase ||
        (ing.tags || []).some((t) => normalizeText(t) === phrase) || (ing.nameRo !== undefined && plain(ing.name) === phrase);
    })
    .map((ing) => ing.id);
}

function ingredientsOf({ i = [], t = [] }) {
  const tagged = (appData?.ingredients || [])
    .filter((ing) => (ing.tags || []).some((x) => t.includes(normalizeText(x))))
    .map((ing) => ing.id);
  return [...i, ...tagged];
}

// Ce înseamnă o expresie: un regim, un aliment sau nimic cunoscut
function lookupFood(phrase) {
  const forms = headForms(phrase);
  for (const form of forms) {
    if (DIET_WORDS.has(form)) return { diet: DIET_WORDS.get(form) };
    if (FOOD_INDEX.has(form)) return { food: FOOD_INDEX.get(form) };
  }
  const ro = englishFood(phrase);
  if (ro) return lookupFood(ro);
  for (const form of forms) {
    const ids = idsByName(form);
    if (ids.length) return { food: { i: ids } };
  }
  return null;
}

// Un fragment („nu-mi place ceapa crudă”) → ce alimente conține; fără „diet” și „food” = necunoscut
function parseExclusion(part) {
  const tokens = part.replace(/[.!?:"'’‘“()„”«»%*\d]+/g, " ").split(/[\s-]+/).filter(Boolean);
  const filler = tokens.map(normalizeText).join(" ").match(EXCLUSION_FILLER);
  const words = tokens.slice(filler ? filler[0].trim().split(" ").length : 0);
  const w = words.map(normalizeText);
  // „proteina din lapte”, „proteine din ou” = alimentul însuși
  if (w.length > 1 && /^protein(a|e|ele|ei)?$/.test(w[0])) {
    const skip = w.length > 2 && ["de", "din", "a", "al", "ale"].includes(w[1]) ? 2 : 1;
    words.splice(0, skip);
    w.splice(0, skip);
  }
  const text = (from, to) => words.slice(from, to).join(" ");
  if (!w.length) return [];

  // 1. toată expresia, apoi fără adjectivele de la final („ciuperci deloc”, „ardei verzi”)
  for (let end = w.length; end > 0; end--) {
    const hit = lookupFood(w.slice(0, end).join(" "));
    if (hit) return [{ ...hit, word: text(0, end) }];
    if (!EXCLUSION_NOISE.has(w[end - 1]) || CONNECTORS.has(w[end - 2])) break;
  }
  // 2. „ulei de arahide” → arahide
  if (CONNECTORS.has(w[1]) && headForms(w[0]).some((form) => CARRIERS.has(form))) {
    const hit = lookupFood(w.slice(2).join(" "));
    if (hit) return [{ ...hit, word: text(2) }];
  }
  if (w.length > 1 && EN_CARRIERS.has(w[w.length - 1].replace(/s$/, ""))) {
    const hit = lookupFood(w.slice(0, -1).join(" "));
    if (hit) return [{ ...hit, word: text(0, w.length - 1) }];
  }
  // 3. mai multe alimente fără virgulă („ceapă usturoi ardei”)
  const found = [];
  const rest = [];
  for (let i = 0; i < w.length; ) {
    // „sfeclă roșie” nu înseamnă roșii: culoarea de după un cuvânt necunoscut ține de el
    const color = ["rosie", "rosii", "rosu"].includes(w[i]) && rest.includes(i - 1);
    let len = color ? 0 : Math.min(4, w.length - i);
    let hit = null;
    while (len > 0 && !(hit = lookupFood(w.slice(i, i + len).join(" ")))) len--;
    if (hit) {
      found.push({ ...hit, word: text(i, i + len), at: i, len });
      i += len;
      if (PREPARED.has(w[i])) {
        let skip = Math.min(4, w.length - i - 1);
        while (skip > 1 && !lookupFood(w.slice(i + 1, i + 1 + skip).join(" "))) skip--;
        i += 1 + Math.max(0, skip);
      }
    } else {
      // „semințe de in”: aici „in” e inul, nu „în”
      if (!EXCLUSION_NOISE.has(w[i]) || (w[i] === "in" && CONNECTORS.has(w[i - 1]))) rest.push(i);
      i++;
    }
  }
  // „supă de legume”, „pâine cu semințe”: o singură expresie, nu o listă
  const content = [...rest, ...found.map((f) => f.at)];
  const compound = w.some((t, k) =>
    CONNECTORS.has(t) && !found.some((f) => k >= f.at && k < f.at + f.len) &&
    content.some((at) => at < k) && content.some((at) => at > k));
  if (compound) return [{ word: text(0) }];
  const unknown = [];
  rest.forEach((k, n) => {
    if (n && rest[n - 1] === k - 1) unknown[unknown.length - 1] += ` ${words[k]}`;
    else unknown.push(words[k]);
  });
  return [...found, ...unknown.map((word) => ({ word }))];
}

// Descrierile de mod pomenesc carne, ouă și brânză: cu un regim activ arătăm variante neutre
const DIET_MODE_DESC = {
  economic: tr("Buget strâns: prioritate pe sațietate și cost minim per porție. Se aleg ingrediente de bază (cartofi, orez, fasole, linte, varză, mălai) și rețetele se repetă între zile ca să nu arunci bani pe pachete nefolosite."),
  mediu: tr("Combină surse accesibile de proteine cu cereale și legume, menținând varietate bună la un cost controlat."),
  complet: tr("Bugetul permite ingrediente variate și surse mai complete de nutrienți, cu repetare minimă între zile.")
};

// Alimentele din textul de economie: cele excluse nu mai apar
const STAPLES = [[tr("cartofi"), "cartofi"], [tr("orez"), "orez"], [tr("fasole"), "fasole_rosie"], [tr("linte"), "linte"], [tr("varză"), "varza"], [tr("mălai"), "malai"]];

function neutralModeDesc(mode, excluded) {
  if (mode !== "economic") return DIET_MODE_DESC[mode];
  const words = STAPLES.filter(([, id]) => !excluded.has(id)).map(([word]) => word);
  return DIET_MODE_DESC.economic.replace(/ \([^)]*\)/, words.length ? ` (${words.join(", ")})` : "");
}

// Cuvinte scrise în câmp care înseamnă un regim întreg; restul se caută în numele produselor
const DIET_WORDS = new Map(
  Object.entries({
    lactoza: ["lactoza", "lactose free"],
    lapte: ["lapte", "laptele", "laptelui", "lactate", "lactatele", "lapte de vaca", "laptelui de vaca", "cazeina", "caseina", "zer", "lactoproteine", "lactoproteina", "aplv"],
    gluten: ["gluten", "glutenul", "gluten free", "gluten din grau", "gluten de grau", "celiac", "celiaca", "celiachie", "grau"],
    ou: ["ou", "oul", "oua", "ouale", "oului", "oualor", "albus", "albusul", "galbenus", "galbenusul"],
    vegetarian: ["vegetarian", "vegetariana"],
    vegan: ["vegan", "vegana"],
    post: ["post", "tin post", "postul mare", "postul pastelui", "postul craciunului"],
    post_peste: ["post cu peste", "dezlegare la peste", "dezlegare"]
  }).flatMap(([diet, words]) => words.map((word) => [word, diet]))
);

// Afecțiuni: aplicația nu le tratează; cerem alimentele de evitat, nu „verifică scrierea”
const HEALTH_WORDS = new Set(("diabet diabetic diabetica sarcina insarcinata gravida tensiune hipertensiune hipertensiv colesterol gastrita ulcer guta reflux anemie" +
  " diabetes pregnant pregnancy hypertension pressure cholesterol gastritis gout anemia anaemia").split(" "));
// „diabet zaharat”, „colesterol mărit”: ajunge un singur cuvânt
const isHealthWord = (phrase) => normalizeText(phrase).split(/\s+/).some((w) => headForms(w).some((f) => HEALTH_WORDS.has(f)));

// Înlocuitorii fiecărui regim, în ordinea preferată
const PLANT_SWAPS = {
  lapte: ["bautura_ovaz", "bautura_soia", "bautura_orez"],
  iaurt_grecesc: ["iaurt_soia"],
  smantana_20: ["crema_vegetala"],
  smantana_gatit: ["crema_vegetala"],
  unt: ["margarina"],
  telemea: ["branza_vegetala"],
  branza_vaci: ["branza_vegetala"],
  cascaval: ["branza_vegetala"],
  mozzarella: ["branza_vegetala"],
  crema_branza: ["branza_vegetala"],
  parmezan: ["branza_vegetala"]
};
const SWAPS = {
  lactoza: {
    lapte: ["lapte_fl"],
    iaurt_grecesc: ["iaurt_fl"],
    smantana_20: ["smantana_fl"],
    smantana_gatit: ["smantana_fl"],
    unt: ["unt_fl"],
    telemea: ["telemea_fl"],
    branza_vaci: ["branza_vaci_fl"],
    cascaval: ["cascaval_fl"],
    mozzarella: ["mozzarella_fl"],
    crema_branza: ["crema_branza_fl"]
  },
  lapte: PLANT_SWAPS,
  vegan: PLANT_SWAPS,
  post: PLANT_SWAPS,
  post_peste: PLANT_SWAPS,
  gluten: {
    paine: ["paine_fg"],
    paste: ["paste_fg"],
    lipie: ["lipie_fg"],
    chifle: ["chifle_fg"],
    ovaz: ["ovaz_fg"],
    faina: ["faina_fg"],
    pesmet: ["pesmet_fg"],
    sos_soia: ["sos_soia_fg"],
    praf_copt: ["praf_copt_fg"],
    bors: ["lamaie"],
    bautura_ovaz: ["bautura_soia", "bautura_orez"]
  }
};

// Parmezanul maturat și produsele „fără lactoză” sunt bune la intoleranță.
// Chiflele fără gluten au urme de lapte (și ou, deci etichetele „oua” și „lactate”), dar fără lactoză.
const LACTOSE_FREE = new Set(["parmezan", "chifle_fg", ...Object.values(SWAPS.lactoza).flat()]);
const ANIMAL_TAGS = ["carne", "peste", "porc", "pui", "vita", "fructe de mare"];
const FISH_TAGS = ["peste", "fructe de mare"]; // la dezlegare la pește sunt permise

function blockedByDiet(ing, diet) {
  const tags = (ing.tags || []).map(normalizeText);
  const milk = tags.includes("lactate");
  const meat = tags.some((t) => ANIMAL_TAGS.includes(t));
  if (diet === "lactoza") return milk && !LACTOSE_FREE.has(ing.id);
  if (diet === "lapte") return milk;
  // praful de copt poate avea amidon din grâu, deci intră și el
  if (diet === "gluten") return tags.includes("gluten") || ing.id in SWAPS.gluten;
  if (diet === "ou") return tags.includes("oua");
  if (diet === "vegetarian") return meat;
  // Post ortodox: fără carne, lactate și ouă (mierea e permisă); la dezlegare intră și peștele
  if (diet === "post") return meat || milk || tags.includes("oua");
  if (diet === "post_peste") return milk || tags.includes("oua") || tags.some((t) => ANIMAL_TAGS.includes(t) && !FISH_TAGS.includes(t));
  return meat || milk || tags.includes("oua") || ing.id === "miere"; // vegan
}

// Regimurile bifate plus cele scrise în câmp, și produsele scoase de cuvintele scrise
function exclusionRules(prefs) {
  const diets = new Set((prefs.diets || []).filter((d) => DIETS.includes(d)));
  const excluded = new Set();
  const maybe = new Map(); // produs → cuvintele pentru care verifici eticheta
  const unknown = [];
  const health = [];
  const optional = [];
  for (const part of String(prefs.exclusions || "").normalize("NFC").split(EXCLUSION_SPLIT)) {
    for (const { diet, food, word } of parseExclusion(part)) {
      if (diet) diets.add(diet);
      else if (!food) (isHealthWord(word) ? health : unknown).push(word);
      else if (food.optional) optional.push(word);
      else {
        ingredientsOf(food).forEach((id) => excluded.add(id));
        (food.m || []).forEach((id) => {
          if (!maybe.has(id)) maybe.set(id, []);
          if (!maybe.get(id).includes(word)) maybe.get(id).push(word);
        });
      }
    }
  }
  return { diets, excluded, maybe, unknown, health, optional };
}

// Rețeta potrivită regimului (cu înlocuiri, dacă e cazul) sau null dacă nu se poate
function adaptRecipe(recipe, rules) {
  const { diets, excluded } = rules;
  const blocked = (ing) => [...diets].some((d) => blockedByDiet(ing, d));
  const ingredients = [];
  const swaps = [];
  for (const item of recipe.ingredients) {
    const ing = ingById[item.id];
    if (!ing || excluded.has(ing.id)) return null;
    let use = item;
    if (blocked(ing)) {
      const options = [...diets].flatMap((d) => SWAPS[d]?.[item.id] || []);
      const sub = options.find(
        (id) => ingById[id] && !blocked(ingById[id]) && !excluded.has(id)
      );
      if (!sub) return null;
      // În loc de borș: o lămâie la 500 ml (în jumătăți de lămâie)
      use = { id: sub, qty: item.id === "bors" ? Math.ceil(item.qty / 250) / 2 : item.qty };
      swaps.push([item.id, sub]);
    }
    const same = ingredients.find((x) => x.id === use.id);
    if (same) same.qty += use.qty;
    else ingredients.push({ ...use });
  }
  return swaps.length ? { ...recipe, ingredients, swaps } : recipe;
}

const quoteWords = (list) => tr`„${list.join(tr("”, „"))}”`;

function healthNote(health) {
  return health.length ? tr`Nu ținem cont de afecțiuni (${quoteWords(health)}). Scrie alimentele pe care le eviți.` : "";
}

// Deasupra planului: ce ai scris și nu am înțeles rămâne posibil în rețete
function exclusionWarnings(rules) {
  return [
    rules.unknown.length ? tr`Din excluderi nu am recunoscut ${quoteWords(rules.unknown)}. Verifică scrierea sau ingredientele rețetelor.` : "",
    healthNote(rules.health)
  ].filter(Boolean);
}

// Doar avertismentul: un cuvânt care nu se potrivește cu niciun produs n-ar exclude nimic
function describeExclusions(prefs) {
  const { unknown, health, optional } = exclusionRules(prefs);
  const quote = quoteWords;
  return [
    unknown.length ? tr`Nu am găsit niciun produs cu ${quote(unknown)} (verifică scrierea).` : "",
    healthNote(health),
    optional.length ? tr`Nu sunt în lista de cumpărături: ${quote(optional)} — pui doar dacă vrei.` : ""
  ].filter(Boolean).join(" ");
}

function updateDietNote() {
  const el = document.getElementById("dietUnderstood");
  if (!el) return;
  const text = describeExclusions(readFormPrefs());
  el.textContent = text;
  el.hidden = !text;
}

function labelReminder(prefs) {
  const { diets, excluded } = exclusionRules(prefs);
  const traces = [];
  if (["lactoza", "lapte", "gluten", "ou", "vegan", "post", "post_peste"].some((d) => diets.has(d))) {
    traces.push(tr("lapte"), tr("gluten"), tr("ou"));
  }
  // Produsele cu nuci sunt scoase din plan, dar urmele de pe ambalaj le știe doar eticheta
  if ([...excluded].some((id) => ingById[id]?.tags?.includes("nuci"))) traces.push(tr("nuci"), tr("arahide"));
  const parts = [];
  if (traces.length) {
    const last = traces.pop();
    parts.push(tr`Verifică eticheta fiecărui produs: unele mărci au urme de ${traces.join(", ")} sau ${last}.`);
  }
  if (diets.has("vegetarian") || diets.has("vegan")) {
    parts.push(tr("Verifică eticheta și la brânzeturi: unele (și parmezanul) sunt făcute cu cheag animal."));
  }
  return parts.join(" ");
}

// Pâinea fără gluten marca Mega are albuș de ou (verificat pe mega-image.ro), iar prețul de la Mega e al ei.
// Rețetele rămân; doar spunem ce să alegi când nu ai voie ou.
function breadNote(result) {
  const { diets } = exclusionRules(result.prefs || {});
  const noEgg = ["ou", "vegan", "post", "post_peste"].some((d) => diets.has(d));
  if (!diets.has("gluten") || !noEgg) return "";
  const hasBread = result.daySchedule.some((d) => d.slots.some((s) => s.recipe.ingredients.some((i) => i.id === "paine_fg")));
  return hasBread ? tr("Alege pâine fără gluten și fără ou (marca Mega are ou); unele au și soia.") : "";
}

// Compoziția diferă de la marcă la marcă: produsul rămâne în plan, spunem ce să verifici pe etichetă
function maybeNote(result) {
  const { maybe, excluded } = exclusionRules(result.prefs || {});
  const used = new Set(result.daySchedule.flatMap((d) => d.slots.flatMap((s) => s.recipe.ingredients.map((i) => i.id))));
  const lines = [...maybe]
    .filter(([id]) => used.has(id) && !excluded.has(id))
    .map(([id, words]) => tr`${ingById[id].name} – fără ${words.join(", ")}`);
  return lines.length ? tr`Verifică eticheta (compoziția diferă între mărci): ${lines.join("; ")}.` : "";
}

function swapsNoteHtml(recipe, rules) {
  const lines = (recipe.swaps || []).map(([from, to]) => {
    const extra = from === "bors" ? tr(" (zeamă de lămâie și apă în loc de borș)") : "";
    return `${ingById[from]?.name} → ${ingById[to]?.name}${extra}`;
  });
  const lactoseOnly = rules.diets.has("lactoza") && !["lapte", "vegan", "post", "post_peste"].some((d) => rules.diets.has(d));
  const parmesan =
    lactoseOnly && recipe.ingredients.some((i) => i.id === "parmezan")
      ? tr("Parmigiano Reggiano autentic e natural fără lactoză.")
      : "";
  if (!lines.length && !parmesan) return "";
  const swapped = lines.length ? `${tr`<strong>Înlocuiri:</strong> ${escapeHtml(lines.join("; "))}.`} ` : "";
  return `<p class="swaps-note">${swapped}${parmesan}</p>`;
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

// Cât de departe e o porție de făinoase albe și zahăr: 1 = deloc, 0 = de la 35% din calorii în sus. O porție sub ținta
// de calorii valorează mai puțin, ca să nu însemne „puțină mâncare”
function refinedFit(recipe) {
  const kcal = recipeKcal(recipe);
  if (!kcal) return 0;
  const share = (4 * carbsFrom(recipe, REFINED)) / kcal;
  const full = Math.min(1, kcal / KCAL_TARGET[recipe.mealType || "principal"]);
  return Math.max(0, 1 - share / 0.35) * full ** 1.5;
}

// Cât trage rețeta spre „Mai puțin zahăr și făină albă”: proteinele și fibrele contează ca la „Echilibrat”, iar cu cât
// porția are mai puține făinoase albe, cu atât urcă
function refinedGoal({ refinedFit, proteinPerServing, fiberPerServing }) {
  return (0.75 + Math.min(1.6, proteinPerServing * 0.018 + fiberPerServing * 0.045)) * (0.65 + 0.55 * refinedFit);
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

    let minCost = Infinity;
    for (const sid of storeIds) {
      const offer = ing.offers?.[sid];
      if (offer) minCost = Math.min(minCost, (item.qty / offer.size) * offer.price);
    }
    // Ce ai deja în casă nu costă nimic
    estCostTotal += minCost === Infinity || pantry.has(item.id) ? 0 : minCost;
  }

  const servings = recipe.servings || 1;
  const proteinPerServing = protein / servings;
  const fiberPerServing = fiber / servings;
  const estCostPerServing = estCostTotal / servings;
  const estCostForPeople = estCostPerServing * people;

  const fit = nutritionGoal === "rafinate" ? refinedFit(recipe) : 0;
  let score = 0;
  if (nutritionGoal === "rafinate") {
    score = proteinPerServing * 1.0 + fiberPerServing * 1.0 + fit * 45;
  } else if (nutritionGoal === "proteine") {
    score = proteinPerServing * 1.6 + fiberPerServing * 0.25;
  } else if (nutritionGoal === "fibre") {
    score = fiberPerServing * 3.0 + proteinPerServing * 0.25;
  } else {
    score = proteinPerServing * 1.0 + fiberPerServing * 1.6;
  }

  return {
    refinedFit: fit,
    proteinPerServing,
    fiberPerServing,
    estCostPerServing,
    estCostForPeople,
    score
  };
}

// Kcal, glucide sau grăsimi pe porție (o persoană). null dacă lipsește valoarea la vreun ingredient,
// ca să nu arătăm un total parțial
function perServing(recipe, field) {
  let total = 0;
  for (const item of recipe.ingredients) {
    const ing = ingById[item.id];
    if (typeof ing?.[field] !== "number") return null;
    total += ing[field] * (ing.unit === "buc" ? item.qty : item.qty / 100);
  }
  return total / (recipe.servings || 1);
}

function recipeKcal(recipe) {
  return perServing(recipe, "kcal");
}

function dailyKcal(slots, mealsPerDay) {
  return dailyValue(slots, mealsPerDay, "kcal");
}

// Aceeași medie pe zi ca la proteine și fibre
function dailyValue(slots, mealsPerDay, field) {
  const values = slots.map((s) => perServing(s.recipe, field));
  if (!values.length || values.includes(null)) return null;
  return values.reduce((a, b) => a + b, 0) / Math.max(0.01, slots.length / mealsPerDay);
}

// Proteine, glucide (fără fibre), grăsimi și fibre. Glucidele și grăsimile lipsesc dacă datele nu le au
function nutrientText(protein, carbs, fat, fiber) {
  return [[protein, tr("prot")], [carbs, tr("glucide")], [fat, tr("grăsimi")], [fiber, tr("fibre")]]
    .filter(([value]) => value !== null)
    .map(([value, label]) => `~${Math.round(value)}g&nbsp;${label}`)
    .join(" · ");
}

// Rotunjit la 10, ca să se vadă că e o estimare
function kcalText(value) {
  return value === null ? "" : `~${Math.round(value / 10) * 10}\u00a0kcal · `;
}

function inferTier(recipe) {
  if (recipe.tier) return recipe.tier;
  if (recipe.stats.estCostPerServing < 5.5) return "economic";
  if (recipe.stats.estCostPerServing < 10.5) return "mediu";
  return "complet";
}

/* ----- Gătit o dată pentru 2 mese: ce gătești la cină mănânci și a doua zi la prânz ----- */

// Masa care primește a doua porție din gătirea de la masa i, sau -1. Micul dejun rămâne proaspăt.
function partnerMeal(i, mealsPerDay, targetMeals) {
  const defs = getSlotDefinitions(mealsPerDay);
  const def = defs[i % defs.length];
  if (def.mealType !== "principal") return -1;
  const mains = defs.filter((d) => d.mealType === "principal");
  // cu prânz și cină se gătește dublu la cină; cu o singură masă principală, se mănâncă și mâine
  if (def !== mains[mains.length - 1]) return -1;
  const next = (Math.floor(i / mealsPerDay) + 1) * mealsPerDay + defs.indexOf(mains[0]);
  return next < targetMeals ? next : -1;
}

// Variantele pentru masa i: întâi gătit dublu (dacă se poate), apoi o singură porție
function mealGroups(i, mealsPerDay, targetMeals, batch, filled) {
  const j = batch ? partnerMeal(i, mealsPerDay, targetMeals) : -1;
  return j >= 0 && !filled[j] ? [[i, j], [i]] : [[i]];
}

/* ----- Ciorbe și supe limpezi: o oală ține mai multe zile, câte o masă pe zi ----- */

// Supele cremă și gazpacho se mănâncă proaspete: rămân la cel mult 2 mese, ca restul felurilor.
// După nume, ca să meargă și la rețetele scrise de oameni
const SOUP_NAME = /\b(ciorba|bors|supa|sopa|soupe|soup|minestrone)\b/;
const CREAM_SOUP = /\b(supa[ -]crema|crema de|cremoasa|cream of|cream soup|creamy|veloute|gazpacho)\b/;
function isPotSoup(recipe) {
  const name = normalizeText(recipe.nameRo || recipe.name);
  return (recipe.mealType || "principal") === "principal" && !recipe.proaspat && SOUP_NAME.test(name) && !CREAM_SOUP.test(name);
}

// Câte mese ține o oală: 3 pentru 1–2 persoane, 2 de la 3 în sus
const potDays = (people) => (people <= 2 ? 3 : 2);

// Mesele unei oale începute la masa i. Ca la gătitul pentru 2 mese, se face seara (sau la singura masă
// gătită) și se mănâncă apoi la prânz, în zilele următoare, cât sunt libere
function potMeals(i, mealsPerDay, targetMeals, days, filled) {
  const meals = [i];
  for (let k = partnerMeal(i, mealsPerDay, targetMeals); k >= 0 && k < targetMeals && !filled[k] && meals.length < days; k += mealsPerDay) {
    meals.push(k);
  }
  return meals;
}

// Gătirile posibile pentru o rețetă la masa i, de la cea mai mare: o ciorbă cât ține oala (cel puțin 2 mese),
// restul cât „standard” (cel mult 2 mese; cele „proaspete” doar una). pot = null când gătești la fiecare masă;
// lastResort: dacă altfel masa rămâne goală, merge și o ciorbă pentru o singură masă
function cookingOptions(recipe, standard, pot, lastResort) {
  if (pot && isPotSoup(recipe)) {
    if (lastResort) return [[pot[0]]];
    return pot.slice(1).map((_, n) => pot.slice(0, pot.length - n));
  }
  return standard.length > 1 && recipe.proaspat ? [] : [standard];
}

// Poate fi pusă rețeta într-o gătire de atâtea mese? Peste 2 intră doar o ciorbă, iar ea nu se gătește pentru una
const fitsCooking = (recipe, meals, batch) =>
  batch && isPotSoup(recipe) ? meals >= 2 : meals <= 2 && !(meals > 1 && recipe.proaspat);

// Cât cântărește o gătire la limita de repetări: o oală de ciorbă o dată, restul la fiecare masă
const repeatsOf = (recipe, meals, batch) => (batch && isPotSoup(recipe) ? 1 : meals);

// O oală de 3 mese devine găteli de cel mult 2 mese
function splitCooking(group) {
  const parts = [];
  for (let n = 0; n < group.length; n += 2) parts.push(group.slice(n, n + 2));
  for (const part of parts) {
    const id = `${part[0].day}:${part[0].slotLabel}`;
    part.forEach((s, n) => {
      if (part.length > 1) Object.assign(s, { batch: id, leftover: n > 0 });
      else {
        delete s.batch;
        delete s.leftover;
      }
    });
  }
  return parts;
}

// Scoate din gătire mesele date; cele rămase se gătesc mai departe o singură dată
function detach(group, gone) {
  const rest = group.filter((s) => !gone.includes(s));
  for (const s of gone) {
    delete s.batch;
    delete s.leftover;
  }
  if (rest.length === 1) {
    delete rest[0].batch;
    delete rest[0].leftover;
  } else rest.forEach((s, n) => (s.leftover = n > 0));
}

// Pune rețeta în mesele grupului; „batch” leagă porțiile din aceeași gătire
function fillMeals(filled, group, recipe, mealsPerDay) {
  const defs = getSlotDefinitions(mealsPerDay);
  group.forEach((k, n) => {
    filled[k] = { day: Math.floor(k / mealsPerDay) + 1, slotLabel: defs[k % defs.length].label, recipe };
    if (group.length > 1) Object.assign(filled[k], { batch: group[0], leftover: n > 0 });
  });
}

// Rețetele cu o noapte de așteptare (ex. năut la înmuiat): spunem din timp, nu când te apuci de gătit
const startsEveningBefore = (slot) => Boolean(slot.recipe.de_cu_seara) && !slot.leftover;

// Mesele grupate pe găteli: o gătire înseamnă una sau două mese
function cookings(slots) {
  const byKey = new Map();
  for (const s of slots) {
    const key = s.batch ?? s;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(s);
  }
  return [...byKey.values()];
}

// Mesele care ies din aceeași oală ca masa dată (prima e cea la care gătești)
function cookingOf(result, slot) {
  return slot.batch === undefined ? [slot] : planSlots(result).filter((s) => s.batch === slot.batch);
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

    const atHome = pantry.has(id); // ce ai deja în casă nu intră în cost
    // ce ai în cămară se scade din cantitatea de cumpărat
    const fromStock = atHome ? 0 : Math.min(neededQty, planStock[id] || 0);
    const buyQty = neededQty - fromStock;
    if (fromStock > 0 && buyQty <= 1e-6) {
      assignments[id] = { storeId: null, neededQty: 0, subtotal: 0, fromStock };
      continue;
    }

    // Costul cantității de cumpărat în fiecare magazin bifat (gramajul poate diferi între magazine)
    const quotes = storeIds.map((sid) => quoteStore(ing, sid, buyQty)).filter(Boolean);
    const minCost = Math.min(...quotes.map((q) => q.subtotal));
    const cheapest = quotes.filter((q) => q.subtotal - minCost < 0.005); // sub un ban = egalitate
    const options = cheapest.length ? cheapest : [emptyQuote(ing, storeIds[0], buyQty)];
    if (fromStock > 0) options.forEach((q) => (q.fromStock = fromStock));

    if (options.length === 1) {
      assignments[id] = options[0];
      if (!atHome) {
        lockedStores.add(options[0].storeId);
        totalCost += options[0].subtotal;
      }
    } else {
      pendingTies.push({ id, options, atHome });
    }
  }

  for (const tie of pendingTies) {
    const pick = tie.options.find((q) => lockedStores.has(q.storeId)) || tie.options[0];
    assignments[tie.id] = pick;
    if (tie.atHome) continue;
    lockedStores.add(pick.storeId);
    totalCost += pick.subtotal;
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
    usageCount,
    meals: fixedMeals = 1,
    optionsOf
  } = ctx;

  let bestCand = null;
  let bestStep = null;
  let bestValue = -1;

  let bestGroup = null;

  for (const cand of pool) {
    // cea mai mare gătire care încape în buget (o ciorbă poate ține mai puține zile)
    let group = null;
    let step = null;
    let meals = fixedMeals;
    for (const option of optionsOf ? optionsOf(cand) : [null]) {
      meals = option ? option.length : fixedMeals;
      const next = calcBasket(cand, currentCounts, storeIds, people * meals, activeStores);
      if (next.totalCost > budget + 0.001) continue;
      [group, step] = [option, next];
      break;
    }
    if (!step) continue;

    const marginalCost = Math.max(0, step.totalCost - currentCost) / meals;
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
      if (nutritionGoal === "rafinate") {
        goalFactor = refinedGoal(cand.stats);
      } else if (nutritionGoal === "proteine") {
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
      bestGroup = group;
    }
  }

  return bestCand ? { cand: bestCand, step: bestStep, group: bestGroup } : null;
}

// La prânz și cină nu intră rețete de mic dejun, nici când banii sunt puțini
// (doar dacă filtrele nu lasă niciun fel principal)
function allowedFor(mealType, candidates) {
  if (mealType !== "principal") return candidates;
  const mains = candidates.filter((c) => (c.mealType || "principal") === "principal");
  return mains.length ? mains : candidates;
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
  maxRepeatsOverride,
  batch = false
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
  const filled = [];

  // optionsOf: gătirile posibile pentru fiecare rețetă la masa asta
  // again: o ciorbă deja pusă în plan se mai poate găti doar dacă altfel masa rămâne goală
  const pickFor = (def, optionsOf, again = false) => {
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
      usageCount,
      optionsOf
    };
    const suits = (c) => optionsOf(c).length > 0 && (again || !(batch && isPotSoup(c) && usageCount[c.id]));
    // aceeași oală de ciorbă o singură dată în plan; restul în limita de repetări
    const room = (c) =>
      batch && isPotSoup(c) ? !usageCount[c.id] : (usageCount[c.id] || 0) + (optionsOf(c)[0]?.length || 1) <= maxRepeats;

    const typedUnderCap = candidates.filter(
      (c) => (c.mealType || "principal") === def.mealType && suits(c) && room(c)
    );
    const allowed = allowedFor(def.mealType, candidates).filter(suits);
    const anyUnderCap = allowed.filter(room);
    const typedAny = candidates.filter((c) => (c.mealType || "principal") === def.mealType && suits(c));

    // Confort: o rețetă nu se repetă până nu s-au folosit toate celelalte de același fel
    let leastUsed = [];
    if (mode === "complet") {
      const base = typedAny.length ? typedAny : allowed;
      const minUse = Math.min(...base.map((c) => usageCount[c.id] || 0));
      leastUsed = base.filter((c) => (usageCount[c.id] || 0) === minUse);
    }

    return (
      (leastUsed.length && chooseSlotCandidate(leastUsed, ctx)) ||
      (typedUnderCap.length && chooseSlotCandidate(typedUnderCap, ctx)) ||
      (anyUnderCap.length && chooseSlotCandidate(anyUnderCap, ctx)) ||
      (typedAny.length && chooseSlotCandidate(typedAny, ctx)) ||
      chooseSlotCandidate(allowed, ctx)
    );
  };

  for (let i = 0; i < targetMeals; i++) {
    if (filled[i]) continue; // porție dintr-o gătire de dinainte
    const def = slotDefs[i % slotDefs.length];
    const pot = batch ? potMeals(i, mealsPerDay, targetMeals, potDays(people), filled) : null;
    let pick = null;
    for (const standard of mealGroups(i, mealsPerDay, targetMeals, batch, filled)) {
      pick = pickFor(def, (c) => cookingOptions(c, standard, pot));
      if (pick) break;
    }
    pick = pick || pickFor(def, (c) => cookingOptions(c, [i], pot, true), true);
    if (!pick) break;

    fillMeals(filled, pick.group, pick.cand, mealsPerDay);
    usageCount[pick.cand.id] = (usageCount[pick.cand.id] || 0) + repeatsOf(pick.cand, pick.group.length, batch);
    currentCounts = pick.step.counts;
    currentCost = pick.step.totalCost;
    currentAssignments = pick.step.assignments;
    activeStores = pick.step.usedStores;
  }

  return {
    selectedSlots: filled.filter(Boolean),
    usageCount,
    counts: currentCounts,
    totalCost: currentCost,
    assignments: currentAssignments
  };
}

/* ----- „Post cu pește”: cine îl bifează se așteaptă să vadă pește în meniu ----- */

const hasFish = (recipe) => recipe.ingredients.some((i) => (ingById[i.id]?.tags || []).map(normalizeText).includes("peste"));

// Săptămâni de 7 zile de la prima zi a planului; ultima poate fi mai scurtă
const weekOf = (slot) => Math.floor((slot.day - 1) / 7);

// Săptămânile în care nicio masă de prânz sau cină nu are pește
function weeksWithoutFish(slots) {
  const weeks = new Map();
  for (const s of slots) {
    if (s.slotLabel === "Mic dejun") continue;
    weeks.set(weekOf(s), weeks.get(weekOf(s)) || hasFish(s.recipe));
  }
  return [...weeks.values()].filter((fish) => !fish).length;
}

// Schimbă între ele două găteli: aceleași rețete și cantități, deci aceeași listă de cumpărături
function swapCookings(a, b) {
  const [x, y] = [a[0].recipe, b[0].recipe];
  for (const s of a) s.recipe = y;
  for (const s of b) s.recipe = x;
}

const canSwapCookings = (a, b) =>
  a.length === b.length && a[0].day !== b[0].day && a[0].recipe.id !== b[0].recipe.id &&
  (a[0].slotLabel === "Mic dejun") === (b[0].slotLabel === "Mic dejun");

// De câte ori apare o rețetă a doua oară în aceeași zi
const sameDayRepeats = (slots) => slots.length - new Set(slots.map((s) => `${s.day}:${s.recipe.id}`)).size;

// Cel puțin o gătire cu pește în fiecare săptămână, dacă încape în buget. Întâi mută în săptămânile fără
// pește gătirile cu pește deja alese (aceeași listă), apoi schimbă mesele care scumpesc cel mai puțin lista.
// Unde peștele se gătește proaspăt și nu încape altfel, o gătire pentru 2 mese se desface în două.
// Întoarce false dacă există rețete cu pește, dar niciuna nu încape
function addFish(plan, { candidates, budget, people, storeIds, mealsPerDay, batch }) {
  const types = Object.fromEntries(getSlotDefinitions(mealsPerDay).map((d) => [d.label, d.mealType]));
  const fish = candidates.filter((c) => (c.mealType || "principal") === "principal" && hasFish(c));
  if (!fish.length) return true;
  const slots = plan.selectedSlots;
  // o gătire = una sau două mese
  const mainCookings = () => cookings(slots).filter((g) => types[g[0].slotLabel] === "principal");
  for (;;) {
    moveFish(slots, mainCookings()); // și după fiecare pește adăugat: poate acoperi altă săptămână
    const missing = weeksWithoutFish(slots);
    let best = null;
    for (const group of missing ? mainCookings().filter((g) => !hasFish(g[0].recipe)) : []) {
      // toată gătirea sau, la una pentru mai multe mese, doar o masă din ea (întâi ultima)
      const targets = group.length > 1 ? [group, [group[group.length - 1]], [group[0]]] : [group];
      for (const target of targets) {
        const split = target.length < group.length;
        for (const c of fish) {
          if (!fitsCooking(c, target.length, batch)) continue;
          const next = slots.map((s) => (target.includes(s) ? { ...s, recipe: c } : s));
          if (weeksWithoutFish(next) >= missing) continue;
          const counts = slotCounts(next, people);
          const basket = calcBasket(null, counts, storeIds, people, new Set());
          if (basket.totalCost > budget) continue;
          const used = plan.usageCount[c.id] || 0; // întâi un pește care nu e deja în plan
          const rank = [split ? 1 : 0, used, basket.totalCost];
          if (!best || compareRanks(rank, best.rank) < 0) best = { group, target, c, counts, basket, rank };
        }
      }
    }
    if (!best) return slots.some((s) => hasFish(s.recipe));
    if (best.target.length < best.group.length) detach(best.group, best.target);
    for (const s of best.target) s.recipe = best.c;
    Object.assign(plan, {
      counts: best.counts,
      totalCost: best.basket.totalCost,
      assignments: best.basket.assignments,
      usageCount: countRecipes(slots)
    });
  }
}

function moveFish(slots, groups) {
  for (;;) {
    const missing = weeksWithoutFish(slots);
    let best = null;
    for (const a of missing ? groups.filter((g) => hasFish(g[0].recipe)) : []) {
      for (const b of groups.filter((g) => !hasFish(g[0].recipe))) {
        if (!canSwapCookings(a, b)) continue;
        swapCookings(a, b);
        const left = weeksWithoutFish(slots);
        const repeats = sameDayRepeats(slots);
        swapCookings(a, b);
        if (left < missing && (!best || repeats < best.repeats)) best = { a, b, repeats };
      }
    }
    if (!best) return;
    swapCookings(best.a, best.b);
  }
}

/* ----- Favorite: au prioritate în planurile următoare, cât încap în buget și filtre ----- */

const compareRanks = (a, b) => a.reduce((diff, x, i) => diff || x - b[i], 0);

// Fiecare favorită permisă de filtre ia locul unei găteli de același fel, o singură dată: unde nu pune
// același ingredient principal de două ori pe zi, întâi în locul unei rețete repetate, cu cât mai puțină
// schimbare de preț. Cele gătite de curând vin la urmă
function addFavorites(plan, { candidates, budget, people, storeIds, mealsPerDay, avoid, keepFish, batch }) {
  const marked = readTaste().fav;
  const late = (c) => Number(Boolean(avoid?.has(c.id)));
  const favorites = candidates
    .filter((c) => marked.includes(c.id))
    .sort((a, b) => late(a) - late(b) || marked.indexOf(b.id) - marked.indexOf(a.id));
  if (!favorites.length) return;
  const types = Object.fromEntries(getSlotDefinitions(mealsPerDay).map((d) => [d.label, d.mealType]));
  const slots = plan.selectedSlots;
  const cap = Math.max(budget * SPEND_MAX, plan.totalCost);
  const floor = Math.min(plan.totalCost, budget * SPEND_MIN) * 0.95;

  for (const fav of favorites) {
    const usage = countRecipes(slots);
    if (usage[fav.id]) continue;
    const groups = cookings(slots);
    const kind = mainIngredient(fav);
    const kinds = new Map(slots.map((s) => [s, mainIngredient(s.recipe)]));
    let best = null;
    for (const group of groups) {
      const old = group[0].recipe;
      if (types[group[0].slotLabel] !== (fav.mealType || "principal") || marked.includes(old.id)) continue;
      if (!fitsCooking(fav, group.length, batch)) continue;
      const next = slots.map((s) => (group.includes(s) ? { ...s, recipe: fav } : s));
      if (keepFish && weeksWithoutFish(next) > weeksWithoutFish(slots)) continue;
      const counts = slotCounts(next, people);
      const basket = calcBasket(null, counts, storeIds, people, new Set());
      if (basket.totalCost > budget + 0.001) continue;
      const clash = kind && slots.some((s) => !group.includes(s) && kinds.get(s) === kind && group.some((g) => g.day === s.day));
      const rank = [
        basket.totalCost > cap + 0.001 ? 1 : 0,
        basket.totalCost < floor ? 1 : 0,
        clash ? 1 : 0,
        -usage[old.id],
        Math.abs(basket.totalCost - plan.totalCost)
      ];
      if (!best || compareRanks(rank, best.rank) < 0) best = { group, counts, basket, rank };
    }
    if (!best) continue;
    for (const s of best.group) s.recipe = fav;
    Object.assign(plan, {
      counts: best.counts,
      totalCost: best.basket.totalCost,
      assignments: best.basket.assignments,
      usageCount: countRecipes(slots)
    });
  }
}

/* ----- Echilibru în meniu: limite pe săptămână și timp de gătit pe zi ----- */

const EGGS_PER_WEEK = 7; // ouă de persoană pe săptămână
const MAIN_SHARE = 0.4; // același ingredient principal în cel mult 40% din prânzuri și cine
const COOK_MAX = 90; // minute de gătit într-o zi

const eggsPerPerson = (slots) =>
  slots.reduce((sum, s) => sum + s.recipe.ingredients.reduce((n, i) => n + (i.id === "oua" ? i.qty : 0), 0) / (s.recipe.servings || 1), 0);

const eggCap = (length) => Math.max(4, (EGGS_PER_WEEK * length) / 7);

// Cât trece fiecare săptămână peste limita de ouă (la planuri de cel mult o săptămână e destul totalul)
function eggWeeksOver(slots, days) {
  const weeks = [];
  if (days > 7) for (const s of slots) weeks[weekOf(s)] = (weeks[weekOf(s)] || 0) + eggsPerPerson([s]);
  return weeks.map((eggs, w) => Math.max(0, eggs - eggCap(Math.min(7, Math.ceil(days) - 7 * w))));
}

// Ouă peste limită: pe toată perioada și, peste o săptămână, pe fiecare săptămână în parte
const eggExcess = (slots, days) =>
  Math.max(0, eggsPerPerson(slots) - eggCap(days)) + eggWeeksOver(slots, days).reduce((sum, x) => sum + x, 0);

// Ouăle strânse într-o săptămână trec în alta cu loc: aceleași rețete, deci aceeași listă
function evenOutEggs(slots, days, keepFish) {
  if (days <= 7) return;
  const groups = cookings(slots);
  for (;;) {
    const excess = eggExcess(slots, days);
    if (excess <= 0.001) return;
    const fishless = keepFish ? weeksWithoutFish(slots) : 0;
    let best = null;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        const [a, b] = [groups[i], groups[j]];
        if (!canSwapCookings(a, b) || eggsPerPerson([a[0]]) === eggsPerPerson([b[0]])) continue;
        swapCookings(a, b);
        const left = eggExcess(slots, days);
        const ok = left < excess - 0.001 && (!keepFish || weeksWithoutFish(slots) <= fishless);
        const repeats = ok ? sameDayRepeats(slots) : 0;
        swapCookings(a, b);
        if (ok && (!best || left < best.left - 0.001 || (left <= best.left + 0.001 && repeats < best.repeats))) {
          best = { a, b, left, repeats };
        }
      }
    }
    if (!best) return;
    swapCookings(best.a, best.b);
  }
}

// Cât depășește planul limitele: ouă peste limită și mese în plus cu același ingredient principal
function overLimits(slots, types, days, kindOf) {
  const mains = slots.filter((s) => types[s.slotLabel] === "principal");
  const cap = Math.max(2, Math.ceil(mains.length * MAIN_SHARE));
  const count = {};
  for (const s of mains) {
    const kind = kindOf(s.recipe);
    if (kind) count[kind] = (count[kind] || 0) + 1;
  }
  const kinds = new Set(Object.keys(count).filter((kind) => count[kind] > cap));
  return {
    eggs: eggExcess(slots, days),
    main: [...kinds].reduce((n, kind) => n + count[kind] - cap, 0),
    kinds
  };
}

// Schimbă gătelile care duc planul peste limite cu rețete apropiate ca preț. Nu atinge favoritele, nu
// scoate peștele cerut, nu crește repetările, nu trece de 90% din buget (sau de cât era deja) și nu lasă
// bani nefolosiți în plus. Dacă ouăle tot trec peste limită, mai încearcă o dată cu tot bugetul și fără
// pragul de jos. Dacă nu se poate nici așa, limita rămâne depășită
function keepWithinLimits(plan, { candidates, budget, people, storeIds, mealsPerDay, mode, nutritionGoal, keepFish, batch }) {
  const types = Object.fromEntries(getSlotDefinitions(mealsPerDay).map((d) => [d.label, d.mealType]));
  const slots = plan.selectedSlots;
  const days = slots.length / mealsPerDay;
  const favorites = new Set(readTaste().fav);
  const repeatMax = Math.max(maxRepeatsFor(Math.ceil(days)), mostRepeated(plan));
  const cap = Math.max(budget * SPEND_MAX, plan.totalCost);
  const floor = Math.min(plan.totalCost, budget * SPEND_MIN) * 0.95;
  const kinds = new Map();
  const kindOf = (recipe) => {
    if (!kinds.has(recipe)) kinds.set(recipe, mainIngredient(recipe));
    return kinds.get(recipe);
  };
  evenOutEggs(slots, days, keepFish);
  let over = overLimits(slots, types, days, kindOf);

  // Cea mai bună rețetă care reduce depășirea, pentru o gătire (una sau mai multe mese)
  const replacement = (group, { min, max, eggsOnly }) => {
    const old = group[0].recipe;
    const meals = group.length;
    const type = types[group[0].slotLabel];
    const others = slots.filter((s) => !group.includes(s));
    const usage = countRecipes(others);
    const sameDays = others.filter((s) => group.some((g) => g.day === s.day));
    const today = new Set(sameDays.map((s) => s.recipe.id));
    const todayKinds = new Set(sameDays.map((s) => kindOf(s.recipe)));
    const otherMains = others.filter((s) => types[s.slotLabel] === "principal");
    const rest = calcBasket(null, slotCounts(others, people), storeIds, people, new Set());
    const share = ((plan.totalCost - rest.totalCost) / meals + old.stats.estCostForPeople) / 2;

    let best = null;
    for (const cand of candidates) {
      if ((cand.mealType || "principal") !== type || cand.id === old.id || today.has(cand.id)) continue;
      if (!fitsCooking(cand, meals, batch)) continue;
      if (batch && isPotSoup(cand) ? usage[cand.id] : (usage[cand.id] || 0) + meals > repeatMax) continue;
      const changed = slots.map((s) => (group.includes(s) ? { ...s, recipe: cand } : s));
      // „Post cu pește”: nicio săptămână nu rămâne fără pește din cauza schimbării
      if (keepFish && weeksWithoutFish(changed) > weeksWithoutFish(slots)) continue;
      const next = overLimits(changed, types, days, kindOf);
      if (next.eggs > over.eggs || next.main > over.main || next.eggs + next.main > over.eggs + over.main - 0.001) continue;
      if (eggsOnly && next.eggs > over.eggs - 0.001) continue;
      const basket = calcBasket(cand, rest.counts, storeIds, people * meals, rest.usedStores);
      if (basket.totalCost > max + 0.001 || basket.totalCost < min - 0.001) continue;
      const kind = kindOf(cand);
      const variety = {
        today: Boolean(kind) && todayKinds.has(kind),
        share: kind ? otherMains.filter((s) => kindOf(s.recipe) === kind).length / Math.max(1, otherMains.length) : 0
      };
      const price = ((basket.totalCost - rest.totalCost) / meals + cand.stats.estCostForPeople) / 2;
      const value = spendValue(cand, price, share, usage[cand.id] || 0, false, variety, mode, nutritionGoal);
      const slower = cand.timeMin > Math.max(old.timeMin, 60) ? 1 : 0; // nu aducem gătiri lungi în loc de una scurtă
      const rank = [slower, -value];
      if (!best || compareRanks(rank, best.rank) < 0) best = { group, cand, basket, next, rank };
    }
    return best;
  };

  // Întâi în limitele obișnuite; dacă ouăle tot trec peste, și cu rezerva de buget (niciodată peste buget)
  for (const limits of [{ min: floor, max: Math.min(cap, budget) }, { min: 0, max: budget, eggsOnly: true }]) {
    while (over.eggs + (limits.eggsOnly ? 0 : over.main) > 0.001) {
      // gătelile care contribuie la depășire: întâi cele din săptămânile cu prea multe ouă, apoi cu cele mai multe ouă
      const weekly = eggWeeksOver(slots, days);
      const inFullWeek = (g) => Number(g.some((s) => weekly[weekOf(s)] > 0));
      const guilty = cookings(slots)
        .filter((g) => !favorites.has(g[0].recipe.id) &&
          ((over.eggs > 0 && eggsPerPerson(g) > 0) || (types[g[0].slotLabel] === "principal" && over.kinds.has(kindOf(g[0].recipe)))))
        .sort((a, b) => inFullWeek(b) - inFullWeek(a) || eggsPerPerson([b[0]]) - eggsPerPerson([a[0]]));
      let pick = null;
      for (const group of guilty) if ((pick = replacement(group, limits))) break;
      if (!pick) break;
      for (const s of pick.group) s.recipe = pick.cand;
      over = pick.next;
      Object.assign(plan, {
        counts: pick.basket.counts,
        totalCost: pick.basket.totalCost,
        assignments: pick.basket.assignments,
        usageCount: countRecipes(slots)
      });
    }
  }
  evenOutEggs(slots, days, keepFish); // rețetele noi se pot împărți și mai bine pe săptămâni
}

// Mută gătelile între zile ca zilele să treacă cât mai puțin de COOK_MAX, apoi ca același fel să nu apară
// de două ori în aceeași zi. Aceleași rețete și aceleași cantități, deci aceeași listă de cumpărături;
// gătitul dublu rămâne pereche. O rețetă care singură durează mai mult rămâne, dar cât mai singură în ziua ei
function spreadCooking(slots) {
  const groups = cookings(slots);
  const kinds = new Map();
  const kindOf = (recipe) => {
    if (!kinds.has(recipe)) kinds.set(recipe, mainIngredient(recipe));
    return kinds.get(recipe);
  };
  // „over”: minutele peste COOK_MAX, la pătrat, ca depășirea să nu se adune într-o singură zi
  const score = () => {
    const days = new Map();
    for (const s of slots) {
      if (!days.has(s.day)) days.set(s.day, { recipes: [], kinds: [], min: 0 });
      const day = days.get(s.day);
      day.recipes.push(s.recipe.id);
      if (kindOf(s.recipe)) day.kinds.push(kindOf(s.recipe));
      if (!s.leftover) day.min += s.recipe.timeMin;
    }
    const total = { dups: 0, clashes: 0, over: 0, longest: 0 };
    for (const { recipes, kinds: mains, min } of days.values()) {
      total.dups += recipes.length - new Set(recipes).size;
      total.clashes += mains.length - new Set(mains).size;
      total.over += Math.max(0, min - COOK_MAX) ** 2;
      total.longest = Math.max(total.longest, min);
    }
    return total;
  };
  // Nicio mutare nu lasă o săptămână fără pește sau cu mai multe ouă peste limită
  const days = Math.max(0, ...slots.map((s) => s.day));
  const balance = () => ({ fishless: weeksWithoutFish(slots), eggs: eggExcess(slots, days) });
  const keepsBalance = (before) => {
    const after = balance();
    return after.fishless <= before.fishless && after.eggs <= before.eggs + 0.001;
  };

  let now = score();
  while (now.over > 0) {
    const before = balance();
    let best = null;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        if (!canSwapCookings(groups[i], groups[j])) continue;
        swapCookings(groups[i], groups[j]);
        const next = score();
        const better = next.dups <= now.dups && next.clashes <= now.clashes && next.longest <= now.longest &&
          next.over < now.over && (!best || next.over < best.next.over) && keepsBalance(before);
        swapCookings(groups[i], groups[j]);
        if (better) best = { i, j, next };
      }
    }
    if (!best) break;
    swapCookings(groups[best.i], groups[best.j]);
    now = best.next;
  }

  // Repetările din aceeași zi: doar mutări care nu lungesc gătitul peste COOK_MAX și nu adună același
  // ingredient principal într-o zi
  const otherWeek = (a, b) => Number(weekOf(a[0]) !== weekOf(b[0]));
  while (now.dups > 0) {
    const before = balance();
    let best = null;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        if (!canSwapCookings(groups[i], groups[j])) continue;
        swapCookings(groups[i], groups[j]);
        const next = score();
        const better = next.dups < now.dups && next.over <= now.over && next.clashes <= now.clashes && keepsBalance(before);
        swapCookings(groups[i], groups[j]);
        if (!better) continue;
        const rank = [next.dups, next.over, next.clashes, otherWeek(groups[i], groups[j]), next.longest];
        if (!best || compareRanks(rank, best.rank) < 0) best = { i, j, next, rank };
      }
    }
    if (!best) break;
    swapCookings(groups[best.i], groups[best.j]);
    now = best.next;
  }
}

/* ----- Bugetul: folosim cam 80–90% din el, cu cât mai puține repetări ----- */

const SPEND_MIN = 0.8; // sub atât mai urcăm spre rețete mai bogate
const SPEND_TARGET = 0.86; // ținta pe parcurs
const SPEND_MAX = 0.9; // restul rămâne pentru gustări și diferențe la casă
const COMPLET_FROM = 11; // lei pe porție de la care „automat” înseamnă confort

// Cu bani destui, o rețetă apare cel mult de 2 ori pe săptămână
function maxRepeatsFor(days) {
  return days <= 7 ? 2 : days <= 14 ? 3 : 4;
}

function mostRepeated(plan) {
  return Math.max(0, ...Object.values(plan.usageCount));
}

// Mese care au primit o rețetă de alt fel (ex. o mâncare de prânz la micul dejun)
function wrongMeals(plan, mealsPerDay) {
  const types = Object.fromEntries(getSlotDefinitions(mealsPerDay).map((d) => [d.label, d.mealType]));
  return plan.selectedSlots.filter((s) => (s.recipe.mealType || "principal") !== types[s.slotLabel]).length;
}

// Când filtrele (bucătării, regimuri, alimente de evitat) lasă prea puține rețete ca să stăm în
// limita de repetări, spune câte au rămas. Întoarce "" dacă repetarea nu vine din filtre
function filterLimitText(result, repeatMax) {
  if (!result.prefs?.cuisines) return "";
  const main = result.mealsPerDay === 1 ? tr("de masă principală") : tr("de prânz și cină");
  const types =
    result.mealsPerDay === 3
      ? [
          { type: "mic_dejun", label: tr("de mic dejun"), meals: result.days },
          { type: "principal", label: main, meals: result.days * 2 }
        ]
      : [{ type: "principal", label: main, meals: result.days * result.mealsPerDay }];
  const candidates = buildCandidates(result.prefs, result.nutritionGoal, result.people);
  for (const t of types) {
    const list = candidates.filter((c) => (c.mealType || "principal") === t.type);
    t.total = t.count = list.length;
  }
  // Un fel de masă fără nicio rețetă își ia mesele din celălalt
  const empty = types.find((t) => !t.count);
  if (empty) for (const t of types) if (t !== empty) t.meals += empty.meals;
  // La „O dată pentru 2 mese”, felurile care se gătesc mereu proaspăt nu intră în perechi
  const cap = maxRepeatsFor(result.days);
  // Mesele gătite totuși singure (prima și ultima din plan) pot lua orice rețetă
  const singles = result.mealsPerDay === 1 ? result.days % 2 : 2;
  for (const t of types) {
    const forTwo = result.batch && !empty && t.type === "principal";
    const usable = forTwo ? candidates.filter((c) => (c.mealType || "principal") === t.type && !c.proaspat).length : 0;
    // o gătire pentru 2 mese nu poate completa o limită impară
    const fewForPairs = usable > 0 && usable * (cap - (cap % 2)) < t.meals - singles;
    t.scarce = t.count > 0 && (fewForPairs || t.count * cap < t.meals);
    if (fewForPairs) t.count = usable;
  }
  const scarce = types.filter((t) => t.scarce);
  // La 1–2 mese pe zi, fără niciun fel principal, planul se face din rețetele de mic dejun
  const noMains = types.length === 1 && !types[0].total;
  if (!scarce.length && !noMains) return "";

  const [first, second] = scarce;
  const short = (n) => (n === 1 ? tr("una") : n < 20 ? String(n) : countWord(n, tr("rețetă"), tr("rețete")));
  const only = (n) => (n === 1 ? tr("o singură rețetă") : tr`doar ${countWord(n, tr("rețetă"), tr("rețete"))}`);
  const left = noMains
    ? tr`nu lasă nicio rețetă ${types[0].label}`
    : empty
    ? tr`nu lasă nicio rețetă ${empty.label} și lasă doar ${short(first.count)} ${first.label}`
    : tr`lasă ${only(first.count)} ${first.label}${second ? tr` și ${short(second.count)} ${second.label}` : ""}`;
  const narrowed = scarce.find((t) => t.count < t.total);
  const forTwoNote = narrowed ? tr` care ${narrowed.count === 1 ? tr("se poate") : tr("se pot")} găti pentru 2 mese` : "";
  const oneLeft = !empty && !second && first?.count === 1;

  const tips = [];
  if (!appData.cuisines.every((c) => result.prefs.cuisines.includes(c.id))) tips.push(tr("adaugă o bucătărie"));
  else if (result.prefs.exclusions) tips.push(tr("scurtează lista de alimente de evitat"));
  // Dacă toate rețetele rămase ar ajunge gătite proaspăt, opțiunea de gătit rezolvă și ea
  if (result.batch && scarce.every((t) => t.total * cap >= t.meals)) tips.push(tr("alege „La fiecare masă” la gătit"));
  const advice = tips.length ? tips.join(tr(" sau ")) : tr("cu mai puține zile se repetă mai puțin");

  const times = countWord(repeatMax, tr("dată"), tr("ori"));
  const why = oneLeft
    ? tr`Filtrele ${left}${forTwoNote}, așa că apare de ${times}.`
    : tr`Filtrele ${left}${forTwoNote}, așa că o rețetă apare de ${times}.`;
  return `${why} ${advice[0].toUpperCase()}${advice.slice(1)}.`;
}

// Bani puțini pentru varietate: căutăm cel mai mic număr de repetări care încape în 90% din buget,
// cu rețete ieftine. null dacă nu se poate mai bine decât planul dat
function variedPlan(plan, input) {
  let low = maxRepeatsFor(Math.ceil(input.targetMeals / input.mealsPerDay));
  let high = mostRepeated(plan) - 1;
  let best = null;
  while (low <= high) {
    const cap = Math.floor((low + high) / 2);
    const next = buildPlanSlots({ ...input, budget: input.budget * SPEND_MAX, mode: "economic", maxRepeatsOverride: cap });
    if (
      next.selectedSlots.length >= input.targetMeals &&
      mostRepeated(next) <= cap &&
      wrongMeals(next, input.mealsPerDay) <= wrongMeals(plan, input.mealsPerDay)
    ) {
      best = next;
      high = cap - 1;
    } else {
      low = cap + 1;
    }
  }
  return best;
}

// Ingredientul principal, ca să nu avem linte sau pui la două mese din aceeași zi
function mainIngredient(recipe) {
  const ids = recipe.ingredients.map((i) => i.id);
  const tags = ids.flatMap((id) => ingById[id]?.tags || []);
  return (
    ["pui", "porc", "vita", "peste"].find((t) => tags.includes(t)) ||
    (ids.some((id) => id.startsWith("linte")) && "linte") ||
    (ids.some((id) => /^fasole_(rosie|alba|neagra)$/.test(id)) && "fasole") ||
    (ids.some((id) => id.includes("naut")) && "naut") ||
    (recipe.ingredients.some((i) => i.id === "oua" && i.qty >= (recipe.servings || 1)) && "oua") ||
    null
  );
}

// Cât de potrivită e rețeta: obiectivul, categoria, prețul față de cât ne permitem la masa asta și varietatea
function spendValue(cand, price, share, used, sameDay, main, mode, nutritionGoal) {
  const { proteinPerServing: protein, fiberPerServing: fiber } = cand.stats;
  const goal =
    nutritionGoal === "rafinate"
      ? refinedGoal(cand.stats)
      : nutritionGoal === "proteine"
      ? 0.75 + Math.min(1.6, protein * 0.032)
      : nutritionGoal === "fibre"
      ? 0.75 + Math.min(1.6, fiber * 0.065)
      : 0.75 + Math.min(1.6, protein * 0.018 + fiber * 0.035);
  const tier = cand.resolvedTier;
  const tierBonus =
    mode === "complet"
      ? tier === "complet" ? 1.25 : tier === "mediu" ? 1.1 : 0.85
      : tier === "mediu" ? 1.15 : tier === "economic" ? 1 : 0.9;
  const ratio = price / Math.max(0.5, share);
  const fit = ratio <= 1 ? 0.4 + 0.6 * ratio : 1 / (ratio * ratio);
  // main: ingredientul principal e deja azi în meniu, sau apare des în plan
  const variety =
    (used === 0 ? 1 : used === 1 ? 0.3 : 0.12) * (sameDay ? 0.05 : 1) * (main.today ? 0.25 : 1) * (1 / (1 + 1.5 * main.share));
  // o porție mult peste ținta de calorii e frânată, ca zilele să nu sară de ~2500 kcal
  const over = (recipeKcal(cand) || 0) / (KCAL_TARGET[cand.mealType || "principal"] * 1.25);
  const kcalFit = over > 1 ? 1 / (over * over * over) : 1;
  // obiectivul cântărește dublu: banii în plus merg în mâncare mai bună, nu în mai multe pachete
  return goal * goal * tierBonus * fit * variety * kcalFit;
}

// Plan care folosește bugetul; null dacă nu poate acoperi toate mesele
function buildSpendingPlan({ budget, people, targetMeals, mealsPerDay, storeIds, candidates, mode, nutritionGoal, batch = false }) {
  const slotDefs = getSlotDefinitions(mealsPerDay);
  const maxRepeats = maxRepeatsFor(Math.ceil(targetMeals / mealsPerDay));
  const poolFor = (mealType) => {
    const allowed = allowedFor(mealType, candidates);
    const typed = allowed.filter((c) => (c.mealType || "principal") === mealType);
    return typed.length ? typed : allowed;
  };
  const typeOf = (slot) => slotDefs.find((d) => d.label === slot.slotLabel).mealType;
  const usage = {};
  const filled = [];
  const planned = () => filled.filter(Boolean);
  let basket = calcBasket(null, {}, storeIds, people, new Set());
  const mains = new Map(candidates.map((c) => [c.id, mainIngredient(c)]));
  // Pentru o gătire: ce ingrediente principale sunt deja în zilele ei și cât de des apar în tot planul
  const mainCheck = (others, days) => {
    const kinds = others.map((s) => mains.get(s.recipe.id));
    const today = new Set(others.filter((s) => days.has(s.day)).map((s) => mains.get(s.recipe.id)));
    return (cand) => {
      const main = mains.get(cand.id);
      return main ? { today: today.has(main), share: kinds.filter((k) => k === main).length / Math.max(1, others.length) } : { today: false, share: 0 };
    };
  };

  // Cea mai potrivită rețetă pentru masa de acum, fiecare cu gătirea ei (o masă, două sau o oală de ciorbă)
  const choose = (optionsOf, typed, again = false) => {
    const slots = planned();
    const share = Math.max(0, budget * SPEND_TARGET - basket.totalCost) / (targetMeals - slots.length);
    const suits = typed.filter((c) => optionsOf(c).length && (again || !(batch && isPotSoup(c) && usage[c.id])));
    // Confort: o rețetă nu se repetă până nu s-au folosit toate celelalte de același fel
    const least = mode === "complet" ? Math.min(...suits.map((c) => usage[c.id] || 0)) : null;
    const room = (c) =>
      batch && isPotSoup(c) ? !usage[c.id] : (usage[c.id] || 0) + optionsOf(c)[0].length <= maxRepeats;
    const pool = least === null ? suits.filter(room) : suits.filter((c) => (usage[c.id] || 0) === least);
    const checks = new Map(); // după zilele gătirii
    const dayCheck = (group) => {
      const days = [...new Set(group.map((k) => Math.floor(k / mealsPerDay) + 1))];
      const key = days.join();
      if (!checks.has(key)) {
        checks.set(key, {
          today: new Set(slots.filter((s) => days.includes(s.day)).map((s) => s.recipe.id)),
          mainOf: mainCheck(slots, new Set(days))
        });
      }
      return checks.get(key);
    };

    let best = null;
    for (const cand of pool) {
      const used = usage[cand.id] || 0;
      for (const group of optionsOf(cand)) {
        const meals = group.length;
        const step = calcBasket(cand, basket.counts, storeIds, people * meals, basket.usedStores);
        if (step.totalCost > budget * SPEND_MAX + 0.001) continue;
        const { today, mainOf } = dayCheck(group);
        const price = ((step.totalCost - basket.totalCost) / meals + cand.stats.estCostForPeople) / 2;
        const value = spendValue(cand, price, share, used, today.has(cand.id), mainOf(cand), mode, nutritionGoal);
        if (!best || value > best.value) best = { cand, step, value, group };
        break;
      }
    }
    // Nu mai încape nimic sub plafon: cea mai ieftină (pe masă) care încape în buget
    for (const list of [pool, suits]) {
      if (best) break;
      for (const cand of list) {
        for (const group of optionsOf(cand)) {
          const step = calcBasket(cand, basket.counts, storeIds, people * group.length, basket.usedStores);
          const each = (step.totalCost - basket.totalCost) / group.length;
          if (step.totalCost <= budget + 0.001 && (!best || each < best.each)) best = { cand, step, each, group };
        }
      }
    }
    return best;
  };

  for (let i = 0; i < targetMeals; i++) {
    if (filled[i]) continue;
    const typed = poolFor(slotDefs[i % slotDefs.length].mealType);
    const pot = batch ? potMeals(i, mealsPerDay, targetMeals, potDays(people), filled) : null;
    let best = null;
    for (const standard of mealGroups(i, mealsPerDay, targetMeals, batch, filled)) {
      best = choose((c) => cookingOptions(c, standard, pot), typed);
      if (best) break;
    }
    best = best || choose((c) => cookingOptions(c, [i], pot, true), typed, true);
    if (!best) return null;
    fillMeals(filled, best.group, best.cand, mealsPerDay);
    usage[best.cand.id] = (usage[best.cand.id] || 0) + repeatsOf(best.cand, best.group.length, batch);
    basket = best.step;
  }

  // Tot sub 80%: înlocuim pe rând cele mai ieftine găteli cu rețete mai bogate, încă nefolosite
  const order = cookings(planned()).sort((a, b) => a[0].recipe.stats.estCostForPeople - b[0].recipe.stats.estCostForPeople);
  let left = targetMeals; // mese din gătelile încă neverificate
  for (let n = 0; n < order.length && basket.totalCost < budget * SPEND_MIN; n++) {
    const group = order[n];
    const meals = group.length;
    const current = group[0].recipe;
    const price = current.stats.estCostForPeople;
    const others = planned().filter((s) => !group.includes(s));
    const rest = calcBasket(null, slotCounts(others, people), storeIds, people, basket.usedStores);
    const share = price + (budget * SPEND_TARGET - basket.totalCost) / left;
    left -= meals;
    const mainOf = mainCheck(others, new Set(group.map((s) => s.day)));
    let best = null;
    for (const cand of poolFor(typeOf(group[0]))) {
      if (usage[cand.id] || cand.stats.estCostForPeople <= price || !fitsCooking(cand, meals, batch)) continue;
      const step = calcBasket(cand, rest.counts, storeIds, people * meals, rest.usedStores);
      if (step.totalCost > budget * SPEND_MAX + 0.001 || step.totalCost <= basket.totalCost) continue;
      const value = spendValue(cand, cand.stats.estCostForPeople, share, 0, false, mainOf(cand), mode, nutritionGoal);
      if (!best || value > best.value) best = { cand, step, value };
    }
    if (!best) continue;
    usage[current.id] -= repeatsOf(current, meals, batch);
    if (!usage[current.id]) delete usage[current.id];
    usage[best.cand.id] = repeatsOf(best.cand, meals, batch);
    for (const s of group) s.recipe = best.cand;
    basket = best.step;
  }

  return { selectedSlots: planned(), usageCount: usage, counts: basket.counts, totalCost: basket.totalCost, assignments: basket.assignments };
}

function estimateMaxEconomicDays({ budget, people, mealsPerDay, storeIds, candidates, batch }) {
  const maxDaysCap = 31; // cel mai lung plan e de 30 de zile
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
    maxRepeatsOverride: Math.max(4, Math.ceil(maxMeals / 3)),
    batch
  });
  const totalMeals = ecoRun.selectedSlots.length;
  return {
    days: Math.floor(totalMeals / mealsPerDay),
    extraMeals: totalMeals % mealsPerDay,
    capped: totalMeals >= maxMeals
  };
}

// Autonomia nu poate fi mai mică decât mesele pe care planul le acoperă deja
function atLeastCovered(eco, coveredMeals, mealsPerDay) {
  if (eco.capped || eco.days * mealsPerDay + eco.extraMeals >= coveredMeals) return eco;
  return { days: Math.floor(coveredMeals / mealsPerDay), extraMeals: coveredMeals % mealsPerDay, capped: false };
}

// Tot ce influențează autonomia: setările, cămara, prețurile și rețetele ascunse
function autonomyKey(result) {
  const { storeIds, cuisines, exclusions, diets } = result.prefs;
  return JSON.stringify([dataStamp, result.budget, result.people, result.mealsPerDay, result.batch, storeIds, cuisines,
    exclusions, diets, result.stock || {}, sharedPrices, myProposals, readTaste().hidden, brandMode, myVariants, priceCity()]);
}

// Estimarea durează câteva zecimi de secundă: o refacem doar când se schimbă ceva din cele de mai sus
function updateAutonomy(result) {
  if (!result.prefs || !result.maxEco) return;
  const key = autonomyKey(result);
  if (result.ecoKey === key) return;
  const eco = withStock(result.stock, () =>
    estimateMaxEconomicDays({
      budget: result.budget,
      people: result.people,
      mealsPerDay: result.mealsPerDay,
      storeIds: result.prefs.storeIds,
      candidates: buildCandidates(result.prefs, result.nutritionGoal, result.people),
      batch: result.batch
    })
  );
  result.maxEco = atLeastCovered(eco, result.coveredMeals, result.mealsPerDay);
  result.ecoKey = key;
}

function enrichRecipe(recipe, nutritionGoal, storeIds, people) {
  const enriched = { ...recipe, stats: computeRecipeStats(recipe, nutritionGoal, storeIds, people) };
  enriched.resolvedTier = inferTier(enriched);
  return enriched;
}

/* ----- Garnituri și porții: ca o zi cu 3 mese să ajungă pe la 2000 kcal de persoană ----- */

// Cantitatea e pe porție (o persoană); „garnitura” din date.json spune ce se potrivește, în ordinea preferată
const SIDE_DISHES = {
  paine: { qty: 80, label: tr("pâine"), step: tr("Servește cu pâine.") },
  lipie: { qty: 1, label: tr("lipie"), step: tr("Încălzește lipiile într-o tigaie uscată și servește-le alături.") },
  malai: { qty: 70, label: tr("mămăligă"), step: tr("Mămăligă alături: fierbe apă cu sare (de 4 ori cât mălaiul), toarnă mălaiul în ploaie și amestecă 20–30 de minute.") },
  orez: { qty: 60, label: "orez", step: tr("Orez alături: spală-l, pune apă dublă și un praf de sare și fierbe-l acoperit, la foc mic, 12–15 minute.") },
  paste: { qty: 70, label: tr("paste"), step: tr("Paste alături: fierbe-le în apă cu sare cât scrie pe pachet.") },
  cartofi: { qty: 250, label: "cartofi", step: tr("Cartofi alături: fierbe-i în coajă în apă cu sare 20–25 de minute, apoi curăță-i.") },
  ovaz: { qty: 40, label: tr("fulgi de ovăz"), step: tr("Presară deasupra fulgii de ovăz (îi poți rumeni 3–4 minute într-o tigaie uscată).") }
};
const KCAL_TARGET = { mic_dejun: 500, principal: 750 };
const MAX_PORTION_SCALE = 1.5;
const WHOLE_ITEMS = new Set(["oua", "lipie", "lipie_fg", "chifle", "chifle_fg"]);

// Ouăle și lipiile rămân întregi, gramele se rotunjesc la 5
function roundQty(qty, id) {
  if (WHOLE_ITEMS.has(id)) return Math.max(1, Math.round(qty));
  if (ingById[id]?.unit !== "buc" && qty >= 20) return Math.round(qty / 5) * 5;
  return Math.round(qty * 10) / 10;
}

// Cantitățile de apă, lapte sau făină din pași, în română sau în engleză
// (și în engleză pot apărea rețete scrise în română, de tine sau de alții)
const STEP_VOLUME = /(\d+(?:[.,]\d+)?) (ml|litri|litru|litres|litre|l|g)(?= (?:(?:de |din )?(?:apă|apa|lapte|făină)|(?:of )?(?:the )?(?:(?:warm|hot|cold|boiling|lukewarm|salted|plant|oat|soy|rice|coconut|chickpea|gluten-free|wheat|plain) )*(?:water|milk|flour)))/g;
const LITRE_PLURAL = { litru: "litri", litri: "litri", litre: "litres", litres: "litres" };

// Apa, laptele sau făina scrise în pași cresc la fel ca ingredientele
function scaleStepAmounts(step, factor) {
  return step.replace(STEP_VOLUME, (_, number, unit) => {
    const value = Number(number.replace(",", ".")) * factor;
    if (unit === "ml" || unit === "g") return `${Math.round(value / 10) * 10} ${unit}`;
    const litres = Math.round(value * 10) / 10;
    return `${dec(litres)} ${(unit === "litru" || unit === "litre") && litres !== 1 ? LITRE_PLURAL[unit] : unit}`;
  });
}

// Pe card, apa/laptele/făina pentru câte porții gătești; de la un litru în sus se scrie în litri
function scaleStepVolumes(step, factor) {
  if (factor === 1) return step;
  return step.replace(STEP_VOLUME, (_, number, unit) => {
    const value = Number(number.replace(",", ".")) * factor;
    if (unit === "g") return `${Math.round(value / 10) * 10} g`;
    const ml = unit === "ml" ? value : value * 1000;
    if (ml < 1000) return `${Math.round(ml / 10) * 10} ml`;
    const litres = Math.round(ml / 100) / 10;
    const de = LANG === "ro" && Number.isInteger(litres) && litres >= 20 ? "de " : "";
    const one = unit === "litres" || unit === "litre" ? "litre" : "litru";
    const name = unit === "ml" || unit === "l" ? "l" : litres === 1 ? one : `${de}${LITRE_PLURAL[one]}`;
    return `${dec(litres)} ${name}`;
  });
}

// Lingurile, paharele sau bucățile numărate în pași („2 burgeri”): [singular, plural, articol, merge și pe jumătate]
const STEP_UNITS = [
  ["linguriță", "lingurițe", "o", true], ["lingură", "linguri", "o", true], ["polonic", "polonice", "un", true],
  ["pahar", "pahare", "un", true], ["felie", "felii", "o", true], ["burger", "burgeri", "un"], ["chiflă", "chifle", "o"],
  ["turtă", "turte", "o"], ["chifteluță", "chifteluțe", "o"], ["clătită", "clătite", "o"], ["bol", "boluri", "un"],
  ["sandviș", "sandvișuri", "un"], ["inel", "inele", "un"], ["biluță", "biluțe", "o"], ["omletă", "omlete", "o"],
  ["adâncitură", "adâncituri", "o"]
];
const EN_STEP_UNITS = [
  ["teaspoon", "teaspoons", "a", true], ["tablespoon", "tablespoons", "a", true], ["ladle", "ladles", "a", true],
  ["glass", "glasses", "a", true], ["slice", "slices", "a", true], ["burger", "burgers", "a"], ["bun", "buns", "a"],
  ["patty", "patties", "a"], ["pancake", "pancakes", "a"], ["bowl", "bowls", "a"],
  ["sandwich", "sandwiches", "a"], ["ring", "rings", "a"], ["ball", "balls", "a"], ["omelette", "omelettes", "an"],
  ["well", "wells", "a"]
];
const STEP_UNIT_BY_WORD = new Map((LANG === "ro" ? STEP_UNITS : EN_STEP_UNITS).flatMap((u) => [[u[0], u], [u[1], u]]));
const WORD_NUMBERS = { o: 1, un: 1, "jumătate de": 0.5, "două": 2, doi: 2, trei: 3, patru: 4, cinci: 5, "șase": 6, "șapte": 7, opt: 8, "nouă": 9, zece: 10 };
const EN_WORD_NUMBERS = { "half a": 0.5, "half an": 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const NUMBER_WORDS = LANG === "ro" ? WORD_NUMBERS : EN_WORD_NUMBERS;
// în engleză adjectivul stă înaintea cuvântului („2 thin cakes”), în română după („2 turte subțiri”)
const EN_STEP_ADJ = LANG === "ro" ? "" : "(?:thin|thick|small|large|long|flat|flattened|round|little) ";
const STEP_COUNT = new RegExp(
  `(^|[\\s(])(${Object.keys(NUMBER_WORDS).join("|")}|\\d+(?:[–-]\\d+)?) (${EN_STEP_ADJ ? `(?:${EN_STEP_ADJ})?` : ""})(${[...STEP_UNIT_BY_WORD.keys()].join("|")})(?![a-zăâîșț-])`,
  "g"
);

function countText(n, [singular, plural, article], adj = "") {
  if (n === 1) return `${adj && !/^[aeiou]/.test(adj) ? "a" : article} ${adj}${singular}`;
  if (n === 0.5) return LANG === "ro" ? `jumătate de ${singular}` : `half ${article} ${adj}${singular}`;
  // „20 de burgeri”
  const de = LANG === "ro" && Number.isInteger(n) && (n % 100 === 0 || n % 100 >= 20) ? " de" : "";
  return `${dec(n)}${de} ${adj}${plural}`;
}

function scaleStepCounts(step, factor) {
  if (factor === 1) return step;
  return step
    .replace(STEP_COUNT, (match, before, amount, adj, word, offset) => {
      // „câte 3 linguri de aluat”, „pe fiecare jumătate de chiflă” sau „o lingură în fiecare farfurie” sunt pe
      // bucată, nu se înmulțesc; în engleză „each”, „per”, „at a time”
      const clause = step.slice(offset + match.length).split(/[,.;]/)[0];
      const perPiece = LANG === "ro"
        ? /(câte|pe fiecare) $/.test(step.slice(0, offset + before.length)) || clause.includes("în fiecare")
        : /\b(each|per|every) $/.test(step.slice(0, offset + before.length)) || /^ (each|apiece)\b|\b(in each|into each|per (?!sides?\b)\w+|at a time)\b/.test(clause);
      // „in a bowl” e doar vasul; „a glass of water” e o cantitate
      const vessel = LANG === "en" && /^(a|an|one|half a|half an)$/.test(amount) && !/^ of\b/.test(clause);
      if (perPiece || vessel) return match;
      const unit = STEP_UNIT_BY_WORD.get(word);
      const scaled = amount
        .split(/[–-]/)
        .map((x) => NUMBER_WORDS[x] ?? Number(x))
        .map((x) => (unit[3] ? Math.max(0.5, Math.round(x * factor * 2) / 2) : Math.max(1, Math.round(x * factor))));
      const first = scaled.length > 1 && scaled[0] !== scaled[1] ? `${dec(scaled[0])}–` : "";
      return before + first + countText(scaled[scaled.length - 1], unit, adj);
    })
    .replace(/(aluatul în |dough into )(\d+)/g, (_, text, n) => text + Math.max(2, Math.round(n * factor)))
    .replace("un burger turtiți", "un burger turtit")
    .replace("o clătită groase", "o clătită groasă");
}

// Pașii pentru câte porții gătești de fapt (față de cele din rețetă)
function scaleStep(step, factor) {
  return scaleStepCounts(scaleStepVolumes(step, factor), factor);
}

// Dacă porția e sub țintă, crește toate cantitățile, dar cel mult de 1,5 ori
function scalePortion(recipe) {
  const kcal = recipeKcal(recipe);
  const target = KCAL_TARGET[recipe.mealType || "principal"];
  if (kcal === null || kcal >= target * 0.95) return recipe;
  const factor = Math.min(MAX_PORTION_SCALE, target / kcal);
  return {
    ...recipe,
    ingredients: recipe.ingredients.map((x) => ({ ...x, qty: roundQty(x.qty * factor, x.id) })),
    steps: recipe.steps.map((st) => scaleStepAmounts(st, factor))
  };
}

function withSide(recipe, id) {
  const side = SIDE_DISHES[id];
  const ingredients = recipe.ingredients.map((x) => ({ ...x }));
  const extra = side.qty * (recipe.servings || 1);
  const same = ingredients.find((x) => x.id === id);
  if (same) same.qty += extra;
  else ingredients.push({ id, qty: extra });
  // dacă pâinea e deja în rețetă, doar creștem cantitatea, fără pas în plus
  return { ...recipe, side: id, ingredients, steps: same ? recipe.steps : [...recipe.steps, side.step] };
}

/* ----- Făinoase albe și zahăr ----- */

// Pastele integrale, ovăzul, leguminoasele, cartofii și legumele nu intră aici
const REFINED = new Set(["paine", "paine_fg", "chifle", "chifle_fg", "lipie", "lipie_fg", "orez", "orez_risotto", "taitei_orez",
  "faina", "faina_fg", "gris", "pesmet", "pesmet_fg", "paste_fg", "zahar", "miere"]);
const SUGARS = new Set(["zahar", "miere"]);
const BREADS = new Set(["paine", "paine_fg"]);
const WET_GRAINS = new Set(["orez", "orez_risotto", "faina", "faina_fg", "gris"]); // apa și laptele din pași merg după ele
// Limite pe porție (o persoană): porțiile mărite și garniturile nu trec de ele
const MAX_REFINED = 80; // g de carbohidrați din făinoase albe și zahăr (cam 100 g de orez crud)
const MAX_BREAD = 120; // g de pâine
const MAX_SUGAR = 15; // g de zahăr sau miere (carbohidrați)
// La „Mai puțin zahăr și făină albă”, pâine, lipie sau orez alături doar dacă felul singur ar fi sub atât din calorii
const SIDE_NEEDED_BELOW = 0.8;

function carbsFrom(recipe, ids) {
  let total = 0;
  for (const item of recipe.ingredients) {
    const ing = ids.has(item.id) && ingById[item.id];
    if (ing) total += (ing.carbs || 0) * (ing.unit === "buc" ? item.qty : item.qty / 100);
  }
  return total / (recipe.servings || 1);
}

// Ingredientul adus de garnitură (la regimuri poate fi înlocuit, ex. pâine fără gluten)
function sideIngredient(recipe) {
  return recipe.swaps?.find(([from]) => from === recipe.side)?.[1] || recipe.side;
}

// Aduce porția sub limite: zahărul, apoi pâinea, apoi restul făinoaselor albe (garnitura întâi). Lipiile și chiflele
// rămân întregi
function limitRefined(recipe) {
  const servings = recipe.servings || 1;
  const ingredients = recipe.ingredients.map((x) => ({ ...x }));
  const limited = { ...recipe, ingredients };
  const down = (qty) => (qty >= 20 ? Math.floor(qty / 5) * 5 : qty >= 5 ? Math.floor(qty) : Math.floor(qty * 10) / 10);
  const shrink = (items, factor) => items.forEach((x) => (x.qty = down(x.qty * factor)));
  const of = (ids) => ingredients.filter((x) => ids.has(x.id));

  const sugar = carbsFrom(limited, SUGARS);
  if (sugar > MAX_SUGAR) shrink(of(SUGARS), MAX_SUGAR / sugar);
  const bread = of(BREADS).reduce((sum, x) => sum + x.qty, 0) / servings;
  if (bread > MAX_BREAD) shrink(of(BREADS), MAX_BREAD / bread);

  const side = sideIngredient(recipe);
  const loose = of(REFINED).filter((x) => !SUGARS.has(x.id) && !WHOLE_ITEMS.has(x.id));
  for (const items of [loose.filter((x) => x.id === side), loose]) {
    const excess = carbsFrom(limited, REFINED) - MAX_REFINED;
    const have = carbsFrom({ ...limited, ingredients: items }, REFINED);
    if (excess > 0 && have > 0) shrink(items, Math.max(0, 1 - excess / have));
  }

  // Dacă tot trece, se ia câte o lipie sau o chiflă
  for (const x of of(REFINED).filter((x) => WHOLE_ITEMS.has(x.id))) {
    while (x.qty > 1 && carbsFrom(limited, REFINED) > MAX_REFINED) x.qty -= 1;
  }

  const grams = (list) => list.filter((x) => WET_GRAINS.has(x.id)).reduce((sum, x) => sum + x.qty, 0);
  const before = grams(recipe.ingredients);
  const ratio = before ? grams(ingredients) / before : 1;
  if (ratio < 1) {
    const risotto = /^risotto/i.test(recipe.nameRo || recipe.name);
    const soaks = /orez|făin|griș|\brice|flour|semolina/i; // cu \b: „orice” nu e „rice”
    limited.steps = recipe.steps.map((st) => (risotto || soaks.test(st) ? scaleStepAmounts(st, ratio) : st));
  }
  return limited;
}

// Rețeta cu prima garnitură care trece de filtre și de condiția cerută; null dacă nu există
function withAllowedSide(recipe, rules, accept = () => true) {
  for (const id of recipe.garnitura || []) {
    const ready = SIDE_DISHES[id] && adaptRecipe(withSide(recipe, id), rules);
    if (ready && accept(ready)) return ready;
  }
  return null;
}

// La „Mai puțin zahăr și făină albă”: întâi o garnitură din afara lor (paste integrale, cartofi, mămăligă, ovăz),
// altfel felul singur, dacă ajunge; null = garnitura obișnuită
function lighterSide(recipe, rules) {
  const whole = withAllowedSide(recipe, rules, (ready) => !REFINED.has(sideIngredient(ready)));
  if (whole) return whole;
  const plain = adaptRecipe(recipe, rules);
  const enough = KCAL_TARGET[recipe.mealType || "principal"] * SIDE_NEEDED_BELOW;
  return plain && recipeKcal(limitRefined(scalePortion(plain))) >= enough ? plain : null;
}

// Rețeta gata de plan: cu garnitura permisă de filtre, porția ajustată și sub limite; null dacă filtrele o scot
function prepareRecipe(recipe, rules, goal) {
  const ready =
    (goal === "rafinate" && lighterSide(recipe, rules)) || withAllowedSide(recipe, rules) || adaptRecipe(recipe, rules);
  // rețetele oamenilor rămân cu cantitățile confirmate de ei
  return ready && (ready.source ? ready : limitRefined(scalePortion(ready)));
}

const QUICK_MIN = 30; // „Rapid” bifat singur: doar rețete gata în atâtea minute, din orice bucătărie

// „Rapid” singur nu e o bucătărie, ci un filtru de timp; bifat cu altele, rămâne o bucătărie ca ele
function inChosenCuisines(recipe, cuisines) {
  if (cuisines.length === 1 && cuisines[0] === "rapid") return recipe.timeMin <= QUICK_MIN;
  return cuisines.includes(recipe.cuisine);
}

// Rețetele care trec de filtre (bucătării, regimuri și excluderi, fără cele ascunse), cu înlocuirile făcute
function buildCandidates(prefs, nutritionGoal, people) {
  const rules = exclusionRules(prefs);
  const hidden = new Set(readTaste().hidden);
  return appData.recipes
    .filter((r) => inChosenCuisines(r, prefs.cuisines) && !hidden.has(r.id) && !extrasNeeded(r).length)
    .filter((r) => !(r.extras?.length && hasDietRules(rules)))
    .map((r) => prepareRecipe(r, rules, nutritionGoal))
    .filter(Boolean)
    .map((r) => enrichRecipe(r, nutritionGoal, prefs.storeIds, people));
}

const STORE_MIN_SAVING = 10; // lei: pentru o economie mai mică nu merită un magazin în plus (suma apare și în Ghid, index.html)

const cheapestQuote = (ing, storeIds, qty) =>
  storeIds.map((sid) => quoteStore(ing, sid, qty)).filter(Boolean).sort((a, b) => a.subtotal - b.subtotal)[0];

// Un magazin care aduce sub STORE_MIN_SAVING economie iese de pe listă: produsele lui se iau din
// celelalte, cât timp totalul rămâne în 90% din buget (restul e rezerva de la casă). Pentru sub
// 2 lei în plus e de ajuns să rămână în buget
const extraLimit = (extra, budget) => (extra < 2 ? budget : budget * SPEND_MAX);

const storesToVisit = (assignments) =>
  [...new Set(Object.entries(assignments).filter(([id, a]) => a.storeId && !pantry.has(id)).map(([, a]) => a.storeId))];

function fewerStores(plan, budget, storeIds) {
  const basket = dropStores(plan, budget);
  return betterStores(basket, budget, storeIds) || basket;
}

// Scoate magazinele pe rând, întâi pe cel care aduce cea mai mică economie
function dropStores({ assignments, totalCost }, budget) {
  const result = { ...assignments };
  let total = totalCost;
  for (;;) {
    const used = storesToVisit(result);
    let best = null;
    for (const storeId of used.length > 1 ? used : []) {
      const others = used.filter((s) => s !== storeId);
      const moves = [];
      let extra = 0;
      for (const [id, a] of Object.entries(result)) {
        if (a.storeId !== storeId) continue;
        const quote = cheapestQuote(ingById[id], others, a.neededQty);
        if (!quote) extra = Infinity;
        else {
          if (!pantry.has(id)) extra += quote.subtotal - a.subtotal;
          moves.push([id, a.fromStock ? { ...quote, fromStock: a.fromStock } : quote]);
        }
      }
      if (extra < STORE_MIN_SAVING && total + extra <= Math.max(extraLimit(extra, budget), total) + 0.005 && (!best || extra < best.extra)) {
        best = { moves, extra };
      }
    }
    if (!best) return { assignments: result, totalCost: total };
    for (const [id, quote] of best.moves) result[id] = quote;
    total += best.extra;
  }
}

// Scoase pe rând, magazinele pot ascunde o variantă mai bună: toate combinațiile cu cel mult tot atâtea
// magazine, unde fiecare magazin în plus „costă” STORE_MIN_SAVING. Întoarce null dacă nu găsește una
function betterStores({ assignments, totalCost }, budget, storeIds) {
  const count = storesToVisit(assignments).length;
  let best = null;
  let bestScore = totalCost + STORE_MIN_SAVING * count;
  for (let mask = 1; mask < 1 << storeIds.length; mask++) {
    const stores = storeIds.filter((_, k) => mask & (1 << k));
    if (stores.length > count) continue;
    const moved = {};
    let total = 0;
    const complete = Object.entries(assignments).every(([id, a]) => {
      if (!a.storeId) return (moved[id] = a); // vine toată din cămară
      const quote = cheapestQuote(ingById[id], stores, a.neededQty);
      if (!quote) return false;
      moved[id] = a.fromStock ? { ...quote, fromStock: a.fromStock } : quote;
      if (!pantry.has(id)) total += quote.subtotal;
      return true;
    });
    const extra = total - totalCost;
    if (!complete || (extra > 0 && total > Math.max(extraLimit(extra, budget), totalCost) + 0.005)) continue;
    const score = total + STORE_MIN_SAVING * storesToVisit(moved).length;
    if (score < bestScore - 0.005) {
      best = { assignments: moved, totalCost: total };
      bestScore = score;
    }
  }
  return best;
}

// Lista pe magazine și categorii, din alocarea fiecărui produs
function buildStoreGroups(assignments) {
  const groupsMap = new Map();
  for (const [id, info] of Object.entries(assignments)) {
    const ing = ingById[id];
    if (!info.storeId) continue; // totul vine din cămară: nu se cumpără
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
      packSize: info.packSize,
      bulk: info.bulk,
      unitPrice: info.unitPrice,
      packs: info.packs,
      subtotal: info.subtotal,
      ...(info.fromStock ? { fromStock: info.fromStock } : {})
    });
  }

  return [...groupsMap.values()]
    .map((g) => ({
      ...g,
      categories: groupItemsByCategory(g.items)
    }))
    .sort((a, b) => b.subtotal - a.subtotal);
}

function nutrientAverages(slots, mealsPerDay) {
  const days = Math.max(0.01, slots.length / mealsPerDay);
  return {
    avgProteinPerDay: slots.reduce((sum, s) => sum + s.recipe.stats.proteinPerServing, 0) / days,
    avgFiberPerDay: slots.reduce((sum, s) => sum + s.recipe.stats.fiberPerServing, 0) / days
  };
}

function runPlanner(prefs, avoid) {
  const budget = Number(prefs.budget);
  const people = Math.floor(Number(prefs.people));
  const days = Math.floor(Number(prefs.days));
  const mealsPerDay = Math.floor(Number(prefs.mealsPerDay));
  const budgetMode = ["auto", "economic", "mediu", "complet"].includes(prefs.budgetMode)
    ? prefs.budgetMode
    : "auto";
  const goalChoice = ["auto", "proteine", "fibre", "rafinate", "echilibrat"].includes(prefs.nutritionGoal)
    ? prefs.nutritionGoal
    : "auto";

  if (!Number.isFinite(budget) || budget <= 0) {
    return { error: tr("Introdu un buget valid în lei (mai mare decât 0).") };
  }
  if (!Number.isFinite(people) || people < 1) {
    return { error: tr("Numărul de persoane trebuie să fie cel puțin 1.") };
  }
  if (!Number.isFinite(days) || days < 1 || days > 30) {
    return { error: tr("Numărul de zile trebuie să fie între 1 și 30.") };
  }
  if (![1, 2, 3].includes(mealsPerDay)) {
    return { error: tr("Alege 1, 2 sau 3 mese pe zi.") };
  }
  if (!prefs.storeIds.length) {
    return { error: tr("Bifează cel puțin un magazin.") };
  }
  if (!prefs.cuisines.length) {
    return { error: tr("Bifează cel puțin un tip de bucătărie.") };
  }

  // „Automat”: la buget mic mai multe proteine, altfel „Echilibrat” (mult mai multe fibre, proteine destule)
  const budgetPerPortion = budget / (people * days * mealsPerDay);
  const nutritionGoal = goalChoice !== "auto" ? goalChoice : budgetPerPortion < CHEAP_PORTION ? "proteine" : "echilibrat";
  const candidates = buildCandidates(prefs, nutritionGoal, people);

  if (!candidates.length) {
    return {
      emptyReason:
        tr("Nicio rețetă nu rămâne disponibilă după filtre. Încearcă să bifezi mai multe bucătării, să scurtezi lista de excluderi sau să debifezi un regim.")
    };
  }

  // Rețetele din meniurile recente nu intră în alegere; autonomia se calculează însă cu toate
  const filtered = avoid ? candidates.filter((c) => !avoid.has(c.id)) : candidates;
  const choices = filtered.length ? filtered : candidates;

  const targetMeals = days * mealsPerDay;
  const budgetPerPersonDay = budget / (people * days);

  const autoMode = budgetPerPortion < CHEAP_PORTION ? "economic" : budgetPerPortion >= 14 ? "complet" : "mediu";
  let mode = budgetMode === "auto" ? autoMode : budgetMode;

  const batch = prefs.batch !== "1"; // implicit: o gătire pentru 2 mese
  const planInput = { budget, people, targetMeals, mealsPerDay, storeIds: prefs.storeIds, candidates: choices, nutritionGoal, batch };
  let plan = null;
  let cheap = null;
  if (budgetMode !== "economic") {
    // Dacă și varianta cea mai ieftină consumă aproape tot, bugetul chiar e strâns: rămâne ca înainte
    cheap = buildPlanSlots({ ...planInput, mode: "economic" });
    if (cheap.selectedSlots.length >= targetMeals && cheap.totalCost < budget * SPEND_MIN) {
      const spendMode = budgetMode !== "auto" ? budgetMode : budgetPerPortion >= COMPLET_FROM ? "complet" : "mediu";
      plan = buildSpendingPlan({ ...planInput, mode: spendMode });
      if (plan) mode = spendMode;
    }
  }
  plan = plan || (mode === "economic" && cheap) || buildPlanSlots({ ...planInput, mode });
  // La buget mic, aceeași rețetă poate ieși de 7 ori: încercăm un plan mai variat
  if (budgetMode === "auto" && cheap?.selectedSlots.length >= targetMeals) {
    const varied = variedPlan(plan, planInput);
    if (varied) {
      plan = varied;
      mode = "economic";
    }
  }

  // Rețetele de mai sus sunt alese ca și cum n-ai avea nimic în cămară, deci meniul nu depinde de ea.
  // Cămara intră în alegere doar când banii nu ajung pentru toate mesele
  const have = stockQty();
  const stocked = Object.keys(have).length > 0;
  if (stocked && plan.selectedSlots.length < targetMeals) {
    const helped = withStock(have, () => buildPlanSlots({ ...planInput, mode }));
    if (helped.selectedSlots.length > plan.selectedSlots.length) plan = helped;
  }
  const fishDiet = exclusionRules(prefs).diets.has("post_peste");
  let noFish = fishDiet && !addFish(plan, { candidates: choices, budget, people, storeIds: prefs.storeIds, mealsPerDay, batch });
  addFavorites(plan, { candidates, budget, people, storeIds: prefs.storeIds, mealsPerDay, avoid, keepFish: fishDiet, batch });
  if (plan.selectedSlots.length >= targetMeals) {
    keepWithinLimits(plan, { candidates: choices, budget, people, storeIds: prefs.storeIds, mealsPerDay, mode, nutritionGoal, keepFish: fishDiet, batch });
  } else {
    // Bani pentru mai puține mese: rețetele rămân, dar ouăle se împart pe săptămâni (aceeași listă)
    evenOutEggs(plan.selectedSlots, plan.selectedSlots.length / mealsPerDay, fishDiet);
  }
  spreadCooking(plan.selectedSlots);
  noFish = noFish && !plan.selectedSlots.some((s) => hasFish(s.recipe));
  let { assignments, totalCost } = plan;
  if (stocked) {
    const preferred = new Set(Object.values(assignments).map((a) => a.storeId).filter(Boolean));
    ({ assignments, totalCost } = withStock(have, () => calcBasket(null, plan.counts, prefs.storeIds, people, preferred)));
  }
  ({ assignments, totalCost } = fewerStores({ assignments, totalCost }, budget, prefs.storeIds));

  const maxEco = atLeastCovered(withStock(have, () =>
    estimateMaxEconomicDays({
      budget,
      people,
      mealsPerDay,
      storeIds: prefs.storeIds,
      candidates,
      batch
    })
  ), plan.selectedSlots.length, mealsPerDay);

  if (!plan.selectedSlots.length) {
    // Doar rețetele care pot fi prima masă, ca suma anunțată să nu contrazică mesajul
    const eligible = allowedFor(getSlotDefinitions(mealsPerDay)[0].mealType, candidates);
    const minCost = withStock(have, () =>
      Math.min(...eligible.map((c) => calcBasket(c, {}, prefs.storeIds, people, new Set()).totalCost))
    );
    const hint = ["romanesc", "rapid", "mediteranean"].every((id) => prefs.cuisines.includes(id))
      ? tr("Mărește bugetul.")
      : tr("Mărește bugetul sau încearcă să bifezi și bucătăriile Românesc / Rapid / Mediteranean.");
    return {
      tooSmall: true,
      emptyReason: tr`${formatLei(budget)} nu ajung nici pentru o masă completă (${countWord(people, tr("persoană"), tr("persoane"))}, pachete întregi). Cea mai ieftină opțiune din bucătăriile bifate costă estimativ ${formatLei(minCost)}. ${hint}`
    };
  }

  const coveredMeals = plan.selectedSlots.length;
  const coveredDays = Math.floor(coveredMeals / mealsPerDay);
  const coveredExtraMeals = coveredMeals % mealsPerDay;
  const effectiveDaysForAvg = coveredMeals / mealsPerDay;

  const { avgProteinPerDay, avgFiberPerDay } = nutrientAverages(plan.selectedSlots, mealsPerDay);
  const storeGroups = buildStoreGroups(assignments);

  const dayMap = new Map();
  for (const slot of plan.selectedSlots) {
    if (!dayMap.has(slot.day)) dayMap.set(slot.day, []);
    dayMap.get(slot.day).push(slot);
  }
  const daySchedule = [...dayMap.entries()].map(([day, slots]) => ({ day, slots }));

  const result = {
    daySchedule,
    usageCount: plan.usageCount,
    storeGroups,
    stock: have, // cămara din care s-a calculat lista
    fromStock: stockTaken(assignments),
    totalCost,
    budget,
    people,
    days,
    mealsPerDay,
    targetMeals,
    coveredMeals,
    coveredDays,
    coveredExtraMeals,
    budgetPerPersonDay,
    actualCostPerPersonDay: totalCost / (people * Math.max(0.01, effectiveDaysForAvg)),
    remainingBudget: Math.max(0, budget - totalCost),
    avgProteinPerDay,
    avgFiberPerDay,
    mode,
    budgetMode,
    nutritionGoal,
    goalChoice,
    batch,
    maxEco,
    multiStoreSelected: prefs.storeIds.length > 1,
    noFish, // „Post cu pește” la un buget la care peștele nu încape
    at: Date.now(), // când a fost făcut planul
    // Filtrele cu care s-a calculat planul, pentru „Schimbă rețeta”
    prefs: { storeIds: prefs.storeIds, cuisines: prefs.cuisines, exclusions: prefs.exclusions, diets: prefs.diets || [], brand: Boolean(prefs.brand) }
  };
  result.ecoKey = autonomyKey(result);
  return result;
}

/* ----- „Schimbă rețeta” ----- */

function planSlots(result) {
  return result.daySchedule.flatMap((d) => d.slots);
}

// De câte ori apare fiecare rețetă în mesele date
function countRecipes(slots) {
  const usage = {};
  // o oală de ciorbă se numără o dată, nu la fiecare masă din ea
  for (const s of slots) if (!(s.leftover && isPotSoup(s.recipe))) usage[s.recipe.id] = (usage[s.recipe.id] || 0) + 1;
  return usage;
}

// Cantitățile cerute de mesele date
function slotCounts(slots, people) {
  const counts = {};
  for (const s of slots) {
    const scale = people / (s.recipe.servings || 1);
    for (const item of s.recipe.ingredients) counts[item.id] = (counts[item.id] || 0) + item.qty * scale;
  }
  return counts;
}

function planBasket(result, slots) {
  const usedStores = new Set(result.storeGroups.map((g) => g.storeId));
  return withStock(result.stock, () =>
    calcBasket(null, slotCounts(slots, result.people), result.prefs.storeIds, result.people, usedStores)
  );
}

// Reface lista, totalurile și mediile din mesele planului
function recomputePlan(result) {
  const slots = planSlots(result);
  const { assignments } = fewerStores(planBasket(result, slots), result.budget, result.prefs.storeIds);
  result.storeGroups = buildStoreGroups(assignments);
  result.fromStock = stockTaken(assignments);
  result.usageCount = countRecipes(slots);
  result.swapped = slots.some((s) => s.original);
  Object.assign(result, nutrientAverages(slots, result.mealsPerDay));
  updateTotals(result);
  if (result.shopped) applyShopping(result); // alte mese, alte resturi
  updateAutonomy(result);
}

// Altă rețetă pentru o gătire (una sau două mese): același tip, aceleași filtre, în buget
function swapRecipe(result, slot, mealType) {
  const group = cookingOf(result, slot);
  const others = planSlots(result).filter((s) => !group.includes(s));
  const usage = countRecipes(others);
  const basket = planBasket(result, others);
  const ctx = {
    currentCounts: basket.counts,
    currentCost: basket.totalCost,
    storeIds: result.prefs.storeIds,
    people: result.people,
    activeStores: basket.usedStores,
    budget: Math.max(result.budget, result.totalCost), // dacă ești deja peste buget, nu urcăm mai mult
    targetCostPerMeal: result.targetMeals > 0 ? result.budget / result.targetMeals : result.budget,
    mode: result.mode,
    nutritionGoal: result.nutritionGoal,
    ignoreGoal: false,
    usageCount: usage,
    meals: group.length
  };
  const different = buildCandidates(result.prefs, result.nutritionGoal, result.people).filter((c) => c.id !== slot.recipe.id);
  let all = different.filter((c) => fitsCooking(c, group.length, result.batch));
  if (!all.length && group.length === 1) all = different; // nimic altceva pentru o masă: merge și o ciorbă
  const ofType = (type) => all.filter((c) => (c.mealType || "principal") === type);
  let pool = ofType(mealType);
  if (!pool.length) pool = ofType(slot.recipe.mealType || "principal");

  const best = (list) => (list.length ? withStock(result.stock, () => chooseSlotCandidate(list, ctx)) : null);
  const seen = new Set(slot.seen || []);
  const recent = recentRecipes().all;
  const fav = new Set(readTaste().fav);
  // Întâi o favorită, apoi rețete nevăzute la masa asta, de preferat care nu sunt deja în plan
  const choose = (list) => {
    const found =
      best(list.filter((c) => fav.has(c.id) && !seen.has(c.id) && !usage[c.id])) ||
      best(list.filter((c) => !seen.has(c.id) && !usage[c.id] && !recent.has(c.id))) ||
      best(list.filter((c) => !seen.has(c.id) && !usage[c.id])) ||
      best(list.filter((c) => !seen.has(c.id)));
    if (found) return found;
    const again = best(list.filter((c) => !usage[c.id])) || best(list);
    if (again) seen.clear(); // le-ai văzut pe toate: o luăm de la capăt
    return again;
  };
  // „Post cu pește”: dacă fără masa asta săptămâna rămâne fără pește, întâi alt pește
  const fishWeeks = new Set(others.filter((o) => o.slotLabel !== "Mic dejun" && hasFish(o.recipe)).map(weekOf));
  const needsFish = result.prefs.diets?.includes("post_peste") && slot.slotLabel !== "Mic dejun" &&
    group.some((g) => !fishWeeks.has(weekOf(g)));
  const pick = (needsFish && choose(pool.filter(hasFish))) || choose(pool);
  if (!pick) {
    if (group.length <= 2) return false;
    // Nicio altă ciorbă: oala se împarte în găteli de cel mult 2 mese, fiecare cu altă rețetă
    const before = group.map(({ batch, leftover }) => ({ batch, leftover }));
    const done = splitCooking(group).map((part) => swapRecipe(result, part[0], mealType));
    if (done.some(Boolean)) return true;
    group.forEach((s, n) => Object.assign(s, before[n])); // nimic de pus: oala rămâne întreagă
    return false;
  }

  const original = slot.original || slot.recipe.id;
  const list = [...seen.add(slot.recipe.id).add(pick.cand.id)];
  for (const s of group) {
    s.original = original;
    s.seen = list;
    s.recipe = pick.cand;
    if (s.recipe.id === original) delete s.original;
  }
  recomputePlan(result);
  return true;
}

function revertRecipe(result, slot) {
  const found = appData.recipes.find((r) => r.id === slot.original);
  const recipe = found && prepareRecipe(found, exclusionRules(result.prefs), result.nutritionGoal);
  if (!recipe) return;
  if (readTaste().hidden.includes(slot.original)) setTaste(slot.original); // anulează și „Nu-mi place”
  const back = enrichRecipe(recipe, result.nutritionGoal, result.prefs.storeIds, result.people);
  for (const s of cookingOf(result, slot)) {
    s.recipe = back;
    delete s.original;
    delete s.seen;
  }
  // masa scoasă dintr-o oală se întoarce în ea, cu tot cu restul oalei, dacă restul nu s-a schimbat între timp
  if (slot.rejoin) {
    const { batch, recipe } = slot.rejoin;
    const rest = planSlots(result).filter((s) => s.batch === batch && s !== slot && s.recipe.id === recipe);
    if (rest.length) {
      Object.assign(slot, { batch, leftover: false });
      for (const s of rest) {
        s.recipe = back;
        s.leftover = true;
        delete s.original;
        delete s.seen;
      }
    }
    delete slot.rejoin;
  }
  recomputePlan(result);
}

// „Nu-mi place”: rețeta iese din toate mesele și nu mai e aleasă. false dacă vreo masă n-are altceva
function hideRecipe(result, slot) {
  const id = slot.recipe.id;
  setTaste(id, "hidden");
  const types = Object.fromEntries(getSlotDefinitions(result.mealsPerDay).map((d) => [d.label, d.mealType]));
  const stuck = new Set();
  let next;
  while ((next = planSlots(result).find((s) => s.recipe.id === id && !stuck.has(s)))) {
    if (!swapRecipe(result, next, types[next.slotLabel] || "principal")) cookingOf(result, next).forEach((s) => stuck.add(s));
  }
  return !stuck.size;
}

// O rețetă a unui om, ștearsă între timp, rămâne în planul salvat până o schimbi
const isUserRecipe = (id) => /^(u|com)_/.test(id);

// Rețetele păstrate arată la fel cu regulile de acum (excluderi, regim, porții)?
function recipesStillMatch(result) {
  const byId = Object.fromEntries(appData.recipes.map((r) => [r.id, r]));
  const rules = exclusionRules(result.prefs);
  const key = (recipe) => recipe.ingredients.map((i) => `${i.id}:${i.qty}`).join();
  return planSlots(result).every((s) => {
    if (!byId[s.recipe.id]) return isUserRecipe(s.recipe.id);
    const now = prepareRecipe(byId[s.recipe.id], rules, result.nutritionGoal);
    return now && key(now) === key(s.recipe);
  });
}

// După date noi: aceleași mese, cu prețurile și rețetele de acum
function rebuildPlan(result) {
  const byId = Object.fromEntries(appData.recipes.map((r) => [r.id, r]));
  const slots = planSlots(result);
  if (!result.prefs) return false;
  const rules = exclusionRules(result.prefs);
  const fresh = slots.map((s) =>
    byId[s.recipe.id]
      ? prepareRecipe(byId[s.recipe.id], rules, result.nutritionGoal)
      : isUserRecipe(s.recipe.id) ? s.recipe : null
  );
  if (!fresh.every(Boolean)) return false;
  slots.forEach((s, i) => {
    s.recipe = enrichRecipe(fresh[i], result.nutritionGoal, result.prefs.storeIds, result.people);
  });
  delete result.ecoKey; // rețetele se pot fi schimbat: autonomia se reface
  recomputePlan(result);
  return true;
}

function wireRecipeSwap() {
  document.getElementById("results").addEventListener("click", (e) => {
    const btn = e.target.closest(".swap-btn, .revert-btn, .fav-btn, .hide-btn");
    if (!btn || !lastResult) return;
    const day = Number(btn.dataset.day);
    const index = Number(btn.dataset.slot);
    const slot = lastResult.daySchedule.find((d) => d.day === day)?.slots[index];
    if (!slot) return;
    const anchor = `.swap-btn[data-day="${day}"][data-slot="${index}"]`;
    const top = document.querySelector(anchor).getBoundingClientRect().top;
    const key = `${day}-${index}`;
    lastResult.prefs = lastResult.prefs || readFormPrefs();
    lastSwapKey = noAltKey = tasteNote = fishGoneKey = "";
    myRecipeNote = placingRecipe = "";
    const fishless = weeksWithoutFish(planSlots(lastResult));
    if (btn.classList.contains("fav-btn")) {
      const on = !readTaste().fav.includes(slot.recipe.id);
      setTaste(slot.recipe.id, on ? "fav" : null);
      if (on) tasteNote = key;
    } else if (btn.classList.contains("hide-btn")) {
      if (hideRecipe(lastResult, slot)) lastSwapKey = key;
      else noAltKey = key;
    } else if (btn.classList.contains("revert-btn")) {
      revertRecipe(lastResult, slot);
      lastSwapKey = key;
    } else if (swapRecipe(lastResult, slot, getSlotDefinitions(lastResult.mealsPerDay).find((d) => d.label === slot.slotLabel)?.mealType || "principal")) {
      lastSwapKey = key;
    } else {
      noAltKey = key;
    }
    if (lastSwapKey && !btn.classList.contains("revert-btn") && lastResult.prefs.diets?.includes("post_peste") &&
        weeksWithoutFish(planSlots(lastResult)) > fishless) fishGoneKey = key;
    redraw();
    // Rămâi la cardul apăsat, chiar dacă lista de deasupra și-a schimbat înălțimea
    window.scrollBy(0, document.querySelector(anchor).getBoundingClientRect().top - top);
  });
}

// Textul de la butonul „i” de lângă „Rămas din buget”
function budgetInfoHtml(result) {
  // Comparăm în bani (19,999999 înseamnă 20,00). La plan incomplet, banii rămași nu sunt un buget liber:
  // pur și simplu nu ajung pentru încă o masă
  const free =
    Math.round(result.remainingBudget * 100) >= FREE_BUDGET_MIN * 100 && result.coveredMeals >= result.targetMeals;
  return free
    ? tr("<strong>Buget liber:</strong> sumă rămasă intenționat pentru gustări, pofte sau mici diferențe de preț la raft.")
    : tr("Pot exista diferențe de preț la raft.");
}

function wireBudgetInfo() {
  document.getElementById("results").addEventListener("click", (e) => {
    const btn = e.target.closest(".info-btn");
    if (!btn) return;
    budgetInfoOpen = !budgetInfoOpen;
    btn.setAttribute("aria-expanded", String(budgetInfoOpen));
    document.getElementById("budgetInfo").hidden = !budgetInfoOpen;
  });
}

// „3 zile”, dar „30 de zile”: de la 20 în sus se pune „de”
function countWord(n, one, many) {
  if (n === 1) return `1 ${one}`;
  return `${n}${LANG === "ro" && n >= 20 && (n % 100 === 0 || n % 100 >= 20) ? " de" : ""} ${many}`;
}

function tooSmallHtml(text) {
  return `<div class="card notice too-small"><strong>${tr`Buget prea mic`}</strong><p>${escapeHtml(text)}</p></div>`;
}

// Sub jumătate din mese nu mai e o mică lipsă: spunem sus că bugetul e prea mic (lista rămâne dedesubt)
function tooSmallText(result) {
  if (result.coveredMeals * 2 >= result.targetMeals) return "";
  const coverage = formatCoverageShort(result.coveredDays, result.coveredExtraMeals);
  const people = countWord(result.people, tr("persoană"), tr("persoane"));
  const advice = result.days === 1 ? tr("Mărește bugetul.") : tr("Mărește bugetul sau micșorează numărul de zile.");
  return tr`${formatLei(result.budget)} ajung doar pentru ${coverage} ${askedText(result.days)} (${people}). ${advice}`;
}

function askedText(days) {
  return days === 1 ? tr("din ziua cerută") : tr`din cele ${countWord(days, tr("zi"), tr("zile"))} cerute`;
}

function formatCoverageShort(days, extraMeals) {
  const meals = extraMeals > 0 ? countWord(extraMeals, tr("masă"), tr("mese")) : "";
  if (!days && meals) return meals; // fără „0 zile + 1 masă”
  return [countWord(days, tr("zi"), tr("zile")), meals].filter(Boolean).join(" + ");
}

/* ----- Datele zilelor: „Ziua 1” e ziua în care ai făcut planul sau, dacă ai apăsat după, „Am făcut cumpărăturile” ----- */

function dayDate(result, day) {
  const start = result.shopped?.at ?? result.at;
  if (!start) return null; // planurile salvate mai demult nu au dată: rămân „Ziua 1”
  const date = new Date(start);
  date.setHours(12, 0, 0, 0); // la prânz, ca schimbarea orei să nu mute ziua
  date.setDate(date.getDate() + day - 1);
  return date;
}

// „Luni, 29 dec.”
function dayName(result, day) {
  const date = dayDate(result, day);
  if (!date) return tr`Ziua ${day}`;
  const text = date.toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "short" });
  return text[0].toUpperCase() + text.slice(1);
}

const isToday = (date) => Boolean(date) && date.toDateString() === new Date().toDateString();

/* ----- Filele „Cumpărături” și „Meniu” ----- */

let activeTab = "shop";
let shownDay = ""; // ziua pentru care e pus „Azi”

const TAB_IDS = { shop: ["tabShop", "panelShop"], menu: ["tabMenu", "panelMenu"] };

function tabButtonHtml(name, label) {
  const [tabId, panelId] = TAB_IDS[name];
  return `<button type="button" role="tab" id="${tabId}" aria-controls="${panelId}" aria-selected="${activeTab === name}">${label}</button>`;
}

function showTab(name) {
  activeTab = name;
  for (const [key, [tabId, panelId]] of Object.entries(TAB_IDS)) {
    document.getElementById(tabId)?.setAttribute("aria-selected", String(key === name));
    const panel = document.getElementById(panelId);
    if (panel) panel.hidden = key !== name;
  }
  // în „Meniu” mergi direct la ziua de azi (dacă nu e prima); altfel, la începutul filei dacă ai trecut de el
  const today = name === "menu" ? document.querySelector("#results .day-block.today:not(:first-child)") : null;
  scrollUnderTabs(today || document.getElementById(TAB_IDS[name][1]), Boolean(today));
}

function scrollUnderTabs(element, always) {
  const tabs = document.querySelector("#results .tabs");
  if (!tabs || !element) return;
  const gap = element.getBoundingClientRect().top - tabs.offsetHeight - 8;
  if (always || gap < 0) window.scrollBy(0, gap);
}

function wireTabs() {
  document.getElementById("results").addEventListener("click", (e) => {
    const tab = e.target.closest("[role=tab]");
    if (tab) showTab(tab.id === TAB_IDS.menu[0] ? "menu" : "shop");
  });
}

// „gătit aseară” / „gătit ieri” / „gătit acum 2 zile” pentru porțiile din aceeași oală
function leftoverText(result, slot) {
  const [cook] = cookingOf(result, slot);
  const ago = slot.day - cook.day;
  if (ago > 1) return tr`gătit acum ${countWord(ago, tr("zi"), tr("zile"))}`;
  return cook.slotLabel === "Cină" && ago === 1 ? tr("gătit aseară") : tr("gătit ieri");
}

// Câte găteli ies din tot planul, când se gătește pentru 2 mese
function cookingNote(result) {
  const slots = planSlots(result);
  if (!slots.some((s) => s.leftover)) return "";
  const cooks = slots.filter((s) => !s.leftover).length;
  const times = cooks === 1 ? tr("o dată") : tr`de ${countWord(cooks, tr("oră"), tr("ori"))}`;
  return `\n      <p class="muted" style="margin: 6px 0 0;">${tr`Gătești ${times} pentru ${countWord(slots.length, tr("masă"), tr("mese"))}.`}</p>`;
}

// Cât ar costa lista de acum dacă o iei toată dintr-un singur magazin
function oneStoreHtml(result) {
  if (groupsToBuy(result).length < 2) return "";
  const items = listItems(result).filter((i) => !pantry.has(i.id));
  const totals = (result.prefs?.storeIds || [])
    .map((storeId) => {
      const quotes = items.map((i) => quoteStore(ingById[i.id], storeId, i.neededQty));
      return quotes.every(Boolean) && { storeId, total: quotes.reduce((sum, q) => sum + q.subtotal, 0) };
    })
    .filter(Boolean)
    .sort((a, b) => a.total - b.total);
  if (!totals.length) return "";
  const parts = totals.map((t) => `<span>${escapeHtml(storeById[t.storeId]?.name || t.storeId)} ${formatLei(t.total)}</span>`);
  return `<p class="one-store">${tr`Dacă iei totul dintr-un singur loc: ${parts.join(" · ")}`}</p>`;
}

/* ----- Produse proprii pe listă (detergent, hârtie): nu intră în bugetul de mâncare ----- */

let own = [];

function loadOwn() {
  const saved = readStored(OWN_KEY);
  own = (Array.isArray(saved) ? saved : []).filter((p) => typeof p?.name === "string" && typeof p.id === "string");
  dropOldOwn();
}

// Cele bifate în altă zi înseamnă cumpărate: dispar
function dropOldOwn() {
  const today = new Date().toDateString();
  own = own.filter((p) => !p.done || p.done === today);
}

function saveOwn() {
  writeStored(OWN_KEY, own.length ? own : null);
}

function addOwn(name) {
  const clean = name.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!clean) return;
  own.push({ id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: clean, done: "" });
  saveOwn();
}

function ownHtml() {
  const rows = own
    .map((p) => {
      const id = escapeHtml(p.id);
      const name = escapeHtml(p.name);
      return `
        <li class="shop-item own-item${p.done ? " in-cart" : ""}">
          <input type="checkbox" class="cart-box own-check" id="own-${id}" data-own="${id}" aria-label="${tr`Pus în coș: ${name}`}"${p.done ? " checked" : ""} />
          <div class="shop-info"><label class="shop-label" for="own-${id}"><strong>${name}</strong></label></div>
          <button type="button" class="link-btn own-remove" data-own="${id}" aria-label="${tr`Șterge: ${name}`}">${tr`Șterge`}</button>
        </li>`;
    })
    .join("");
  return `
    <div class="own-products">
      <strong>${tr`Produse proprii`}</strong> <span class="muted">${tr`· nu intră în total`}</span>
      ${rows ? `<ul class="shop-list">${rows}</ul>` : ""}
      <div class="own-add">
        <input type="text" id="ownInput" maxlength="60" placeholder="${tr`ex. detergent, hârtie`}" autocomplete="off" enterkeyhint="done" aria-label="${tr`Produs de adăugat pe listă`}" />
        <button type="button" id="ownAddBtn" class="btn-secondary">${tr`Adaugă`}</button>
      </div>
    </div>`;
}

// Doar ce mai e de cumpărat, scurt, pentru cine merge la magazin
function sendListText(result) {
  const lines = [tr("🛒 Listă de cumpărături")];
  let total = 0;
  for (const g of groupsToBuy(result)) {
    const items = g.categories.flatMap((c) => c.items).filter((i) => !isInCart(i));
    if (!items.length) continue;
    lines.push("", `${g.storeName}:`);
    for (const i of items) {
      total += i.subtotal;
      lines.push(`- ${listName(i.id)}: ${i.bulk ? listQty(i.neededQty, i.id) : packText(i)}`);
    }
  }
  if (total) lines.push("", tr`Total estimat: ${formatLei(total)}`);
  const separate = planExtras(result);
  if (separate.length) lines.push("", tr("De cumpărat separat:"), ...separate.map(([text]) => `- ${text}`));
  const extra = own.filter((p) => !p.done);
  if (extra.length) lines.push("", tr("Altele:"), ...extra.map((p) => `- ${p.name}`));
  if (lines.length === 1) lines.push("", tr("Nu mai e nimic de cumpărat."));
  const notes = [labelReminder(result.prefs || {}), breadNote(result), maybeNote(result)].filter(Boolean);
  if (notes.length) lines.push("", ...notes.map((n) => `⚠ ${n}`));
  return lines.join("\n");
}

const SHARE_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4l4 4M6 11H5v10h14V11h-1"/></svg>`;

// Prin fereastra de partajare a telefonului (Mesaje, WhatsApp); altfel se copiază
function shareList() {
  if (!lastResult) return;
  const text = sendListText(lastResult);
  const copy = () =>
    copyText(text, () => {
      const note = document.querySelector(".send-note");
      if (!note) return;
      note.textContent = tr("Lista e copiată: lipește-o într-un mesaj sau pe WhatsApp.");
      note.hidden = false;
    });
  if (!navigator.share) return copy();
  // închiderea ferestrei de partajare nu e o eroare
  navigator.share({ text }).catch((err) => err?.name === "AbortError" || copy());
}

// Formularul se strânge într-un rând: „400 lei · 4 persoane · 7 zile · Schimbă”. Până la primul plan, în loc
// de rând e un card cu cifrele exemplului (gri, „ex.”) și butonul mare „Începe planul”. Formularul rămâne
// deschis până alegi orașul, la erori și când banii nu ajung nici pentru jumătate din mese
function updatePlanLine() {
  showSaving();
  const line = document.getElementById("planLine");
  const first = !loadPrefs(); // nicio setare salvată: încă n-ai calculat nimic
  const shown = lastResult || (first ? readFormPrefs() : null); // la prima folosire nu există listă: ce scrie în formular
  const ready = Boolean(shown && (first || !cityMissing()) && !(lastResult && tooSmallText(lastResult)));
  line.hidden = !ready;
  document.getElementById("plannerForm").classList.toggle("collapsed", ready && !planFormOpen);
  const start = first && !planFormOpen;
  line.classList.toggle("start", start);
  const button = document.getElementById("planToggleBtn");
  button.className = start ? "btn-primary" : "btn-secondary";
  button.textContent = planFormOpen ? tr("Închide") : first ? tr("Începe planul") : tr("Schimbă");
  button.setAttribute("aria-expanded", String(planFormOpen));
  if (!ready) return;
  const text = document.getElementById("planLineText");
  text.textContent = [
    `${dec(Number(shown.budget))} lei`,
    countWord(Number(shown.people), tr("persoană"), tr("persoane")),
    countWord(Number(shown.days), tr("zi"), tr("zile"))
  ].join(" · ");
  const city = document.createElement("span"); // pe rândul lui, ca să nu rupă primul rând
  city.className = "plan-city";
  city.textContent = cityName(priceCity());
  text.append(city);
  if (exampleForm) {
    const ex = document.createElement("span"); // dispare (din CSS) de cum schimbi un câmp
    ex.className = "plan-ex";
    ex.textContent = tr("ex.: ");
    text.prepend(ex);
  }
}

// Telefonul ține pagina în fundal și o aduce înapoi cum ai lăsat-o: formularul se strânge la loc, ca la o
// pornire nouă. Excepție: la prima folosire, cât completezi și încă n-ai calculat
const AWAY_MS = 60000; // o ieșire scurtă din aplicație nu închide nimic
function closePlanForm() {
  if (!planFormOpen || !(loadPrefs() || exampleForm)) return;
  planFormOpen = false;
  updatePlanLine();
}

function setExampleForm(on) {
  exampleForm = on;
  document.getElementById("plannerForm").classList.toggle("example", on);
  document.getElementById("planLine").classList.toggle("example", on);
}

// După primul plan ai ce păstra: apar „Salvare / restaurare date” și, în Safari, sfatul despre ecranul principal
function showSaving() {
  if (!loadPrefs()) return;
  document.getElementById("backupBox").hidden = false;
  if (!isHomeScreenApp()) showInstallHint();
}

// Prima intrare: nicio listă până apeși „Calculează planul”. Sus rămân cifrele de exemplu, gri; aici doar ce ai de făcut
function showStartScreen() {
  writeStored(PLAN_KEY, null); // exemplul salvat pe telefon de versiunile dinainte
  const hint = tr("Apasă „Începe planul”, pune cifrele tale, alege orașul și apasă „Calculează planul”.");
  document.getElementById("results").innerHTML = `<p class="start-hint">${hint}</p>`;
  updatePlanLine();
  updateBlockedNote();
}

function renderResults(result) {
  drawResults(result);
  updateBlockedNote();
}

function drawResults(result) {
  const container = document.getElementById("results");
  lastResult = result.storeGroups ? result : null;
  if (lastResult) updateTotals(lastResult);
  updatePlanLine();
  writeStored(PLAN_KEY, lastResult && { stamp: dataStamp, result: lastResult });

  if (result.error) {
    container.innerHTML = `<div class="card notice">${escapeHtml(result.error)}</div>`;
    return;
  }
  if (result.emptyReason) {
    container.innerHTML = result.tooSmall
      ? tooSmallHtml(result.emptyReason)
      : `<div class="card notice">${escapeHtml(result.emptyReason)}</div>`;
    // fără rețete din cauza celor ascunse: le poți readuce de aici
    if (readTaste().hidden.length) container.innerHTML += `<div class="card">${tasteBoxHtml()}</div>`;
    return;
  }

  const lowSpend = result.budgetMode === "auto" && result.mode === "mediu" &&
    result.budget / (result.people * result.targetMeals) < CHEAP_PORTION;
  const meta = lowSpend ? LOW_SPEND_META : MODE_META[result.mode];
  const modeOrigin = result.budgetMode === "auto" ? tr("ales automat") : tr("ales manual");
  const goalLabel = (NUTRITION_LABELS[result.nutritionGoal] || result.nutritionGoal) +
    (result.goalChoice === "auto" ? tr(" · ales automat") : "");
  const persLabel = result.people === 1 ? tr("1 pers.") : tr`${result.people} pers.`;
  const isShort = result.coveredMeals < result.targetMeals;
  // „Te încadrezi bine” doar când chiar te încadrezi: altfel ar contrazice avertismentul de dedesubt
  const modeLabel = result.mode === "complet" && (isShort || result.totalCost > result.budget + 0.005)
    ? tr("Confort · mese echilibrate") : meta.label;
  const maxEcoText = !result.maxEco.capped
    ? formatCoverageShort(result.maxEco.days, result.maxEco.extraMeals)
    : result.maxEco.days > 30 ? tr("peste 30 de zile") : tr`${result.maxEco.days}+ zile`; // planurile vechi se opreau la 21

  const linesForCopy = [
    tr`Listă cumpărături (${persLabel}, ${formatCoverageShort(result.coveredDays, result.coveredExtraMeals)} · ${result.mealsPerDay} mese/zi)`,
    tr`Mod buget: ${modeLabel} (${modeOrigin})`,
    tr`Obiectiv: ${goalLabel}`,
    tr`Total estimat: ${formatLei(result.totalCost)} (${formatLei(result.actualCostPerPersonDay)}/pers./zi)`,
    ...(basePricesText() ? [basePricesText()] : [])
  ];
  dropOldOwn();
  const toBuy = groupsToBuy(result);
  for (const g of toBuy) {
    linesForCopy.push("", `🛒 ${g.storeName} (${formatLei(g.subtotal)})`);
    for (const c of g.categories) {
      linesForCopy.push(`  [${c.name} — ${formatLei(c.subtotal)}]`);
      for (const i of c.items) {
        const bought = i.bulk ? "" : packText(i);
        const used = listQty(i.neededQty, i.id);
        const qty = i.bulk
          ? tr`${used} la kg (${formatLei(i.unitPrice)}/kg)`
          : bought.endsWith(")") ? tr`${bought}, folosești ${used}` : tr`${bought} (folosești ${used})`;
        const extra = i.fromStock ? tr` + ${listQty(i.fromStock, i.id)} din cămară` : "";
        linesForCopy.push(`  ${isInCart(i) ? "✓" : "-"} ${listName(i.id)}: ${qty}${extra} — ${formatLei(i.subtotal)}`);
      }
    }
  }
  const separate = planExtras(result).map(([text, names]) => tr`  - ${text} (pentru ${names})`);
  if (separate.length) linesForCopy.push("", tr("De cumpărat separat (fără preț):"), ...separate);
  if (own.length) linesForCopy.push("", tr("Produse proprii:"), ...own.map((p) => `  ${p.done ? "✓" : "-"} ${p.name}`));
  const taken = takenFromStock(result);
  if (taken.length) {
    const names = taken.map(([id, qty]) => `${listName(id)} (${listQty(qty, id)})`).join(", ");
    linesForCopy.push("", tr`Din cămară (nu cumperi): ${names}`);
  }
  const atHome = listItems(result).filter((i) => pantry.has(i.id));
  if (atHome.length) {
    const names = atHome.map((i) => `${listName(i.id)} (${listQty(i.neededQty + (i.fromStock || 0), i.id)})`).join(", ");
    linesForCopy.push("", tr`Ai deja în casă (nu intră în total): ${names}`);
  }
  linesForCopy.push("", tr("Nu le-am pus pe listă (presupunem că le ai): apă, sare, piper și cimbru."));
  const rules = exclusionRules(result.prefs || {});
  const reminder = labelReminder(result.prefs || {});
  if (reminder) linesForCopy.push(reminder);
  const bread = breadNote(result);
  if (bread) linesForCopy.push(bread);
  const variable = maybeNote(result);
  if (variable) linesForCopy.push(variable);
  const unclear = exclusionWarnings(rules);
  unclear.forEach((text) => linesForCopy.push(`⚠ ${text}`));
  linesForCopy.push("", tr("Plan pe zile:"));
  for (const d of result.daySchedule) {
    const dayStr = d.slots
      .map((s) => `${tr(s.slotLabel)}: ${s.recipe.name}${s.leftover ? ` (${leftoverText(result, s)})` : ""}${startsEveningBefore(s) ? tr(" (începe de cu seară)") : ""}`)
      .join(" | ");
    linesForCopy.push(`- ${dayName(result, d.day)}: ${dayStr}`);
  }
  lastShoppingText = linesForCopy.join("\n");

  const buyItems = toBuy.flatMap((g) => g.categories.flatMap((c) => c.items));
  const inCartCount = buyItems.filter(isInCart).length;
  const cartBarHtml = buyItems.length
    ? `<div class="cart-bar">
        <span>${tr`În coș: ${inCartCount} din ${buyItems.length}`}</span>
        ${inCartCount ? `<button type="button" id="clearCartBtn" class="link-btn">${tr`Șterge bifele`}</button>` : ""}
      </div>`
    : `<p class="muted">${taken.length ? tr("Ai deja tot ce cere planul, în casă sau în cămară.") : tr("Ai deja în casă tot ce cere planul.")}</p>`;

  const groupsHtml = toBuy
    .map(
      (g) => `
      <div class="store-group">
        <div class="store-group-head">
          <div class="store-name-wrap">
            ${getStoreLogo(g.storeId)}
            <span>${escapeHtml(g.storeName)}${basePricesHtml()}</span>
          </div>
          <span class="store-subtotal">${formatLei(g.subtotal)}</span>
        </div>
        <div class="shop-cats">
          ${g.categories
            .map(
              (c) => `
              <details class="shop-cat" data-key="${g.storeId}|${c.id}" open>
                <summary class="shop-cat-head">
                  <span class="shop-cat-title">
                    <span>${escapeHtml(c.name)}</span>
                    <span class="shop-cat-chevron" aria-hidden="true"></span>
                  </span>
                </summary>
                <ul class="shop-list">
                  ${c.items.map((i) => shopItemHtml(g.storeId, i)).join("")}
                </ul>
              </details>`
            )
            .join("")}
        </div>
      </div>`
    )
    .join("");

  const taste = readTaste();
  // Dacă nicio zi nu e azi (plan vechi sau din viitor), prima rămâne deschisă
  const hasToday = result.daySchedule.some((d) => isToday(dayDate(result, d.day)));
  const scheduleHtml = result.daySchedule
    .map((d, dayIndex) => {
      const today = isToday(dayDate(result, d.day));
      const dayBody = `<div class="recipes-wrap">
          ${d.slots
            .map((slot, slotIndex) => {
              const r = slot.recipe;
              const cuisineLabel = cuisineById[r.cuisine]?.name || r.cuisine;
              const tierLabel = TIER_LABELS[r.resolvedTier] || "";
              const repeats = result.usageCount[r.id] || 1;
              const cooking = cookingOf(result, slot);
              const double = cooking.length > 1;
              const meals = double && !slot.leftover ? cooking.length : 1;
              const scale = (result.people / (r.servings || 1)) * meals;
              // fără pereche, eticheta cu repetările rămâne doar la „La fiecare masă”
              const pill = slot.leftover
                ? leftoverText(result, slot)
                : double
                ? tr`gătești pt. ${meals} mese`
                : !result.batch && repeats > 1
                ? tr`apare de ${countWord(repeats, tr("dată"), tr("ori"))} în meniu`
                : "";
              const ingList = r.ingredients
                .map((item) => {
                  const ing = ingById[item.id];
                  return ing ? `${escapeHtml(ing.name)} (${formatQty(item.qty * scale, ing.unit)})` : "";
                })
                .filter(Boolean)
                .join(", ");
              const stepsHtml = r.steps.map((st) => `<li>${escapeHtml(scaleStep(st, scale))}</li>`).join("");
              // în engleză zilele se scriu cu majusculă
              const cookedOn = !dayDate(result, d.day)
                ? tr`în Ziua ${cooking[0].day}`
                : LANG === "ro" ? dayName(result, cooking[0].day).toLowerCase() : `on ${dayName(result, cooking[0].day)}`;
              const cookedAt = escapeHtml(tr(cooking[0].slotLabel).toLowerCase());
              const body = slot.leftover
                ? `<p>${cooking.indexOf(slot) > 1
                    ? tr`Încă o porție din ce ai gătit ${cookedOn} (${cookedAt}). O scoți din frigider și o încălzești, dacă se mănâncă caldă.`
                    : tr`A doua porție din ce ai gătit ${cookedOn} (${cookedAt}). O scoți din frigider și o încălzești, dacă se mănâncă caldă.`}</p>`
                : `<p>${tr`<strong>Ingrediente (${persLabel}${double ? tr` × ${meals} mese` : ""}):</strong> ${ingList}`}</p>
                  ${double ? `<p class="muted">${cooking.length > 2
                    ? tr("Restul oalei pune-l la frigider în cel mult 2 ore și încălzește doar porția pe care o mănânci.")
                    : tr`Porția pentru ${cooking[1].slotLabel === "Prânz" ? tr("mâine la prânz") : tr("mâine")} pune-o la frigider în cel mult 2 ore.`}</p>` : ""}
                  ${r.extras?.length ? `<p>${tr`<strong>De cumpărat separat:</strong> ${r.extras.map(escapeHtml).join(", ")} (rețeta e pentru ${countWord(r.servings, tr("porție"), tr("porții"))}). Nu intră în preț și calorii.`}</p>` : ""}
                  ${swapsNoteHtml(r, rules)}
                  <ol>${stepsHtml}</ol>`;
              const key = `${d.day}-${slotIndex}`;
              const target = `data-day="${d.day}" data-slot="${slotIndex}"`;
              const original = slot.original && appData.recipes.find((x) => x.id === slot.original);
              const isFav = taste.fav.includes(r.id);
              const note = [
                noAltKey === key ? tr("Nu există altă rețetă care să încapă în buget și filtre.") : "",
                fishGoneKey === key ? tr("Săptămâna asta nu mai are pește: nicio altă rețetă cu pește nu încape.") : "",
                tasteNote === key ? tr("Favorită: are prioritate în planurile următoare.") : "",
                original ? tr`În loc de „${escapeHtml(original.name)}”${taste.hidden.includes(original.id) ? tr(" (ascunsă)") : ""}` : "",
                lastSwapKey === key ? tr`total listă ${formatLei(result.totalCost)}` : ""
              ]
                .filter(Boolean)
                .join(" · ");

              return `
              <div class="recipe-slot">
              <details class="recipe-card" data-key="${key}">
                <summary>
                  <div class="slot-label">${escapeHtml(tr(slot.slotLabel))}${pill ? ` · <span class="repeat-pill">${pill}</span>` : ""}</div>
                  <div class="recipe-head">
                    <span class="recipe-title">${escapeHtml(r.name)}</span>
                    <span class="badge">${escapeHtml(cuisineLabel)}</span>
                  </div>
                  <div class="muted">
                    ${startsEveningBefore(slot) ? `<strong>${tr("începe de cu seară")}</strong> · ` : ""}${tierLabel ? `${escapeHtml(tierLabel)} · ` : ""}${r.timeMin} min${recipeKcal(r) === null ? "" : tr` · ${kcalText(recipeKcal(r)).replace(" · ", "")} per pers.`}${r.side ? tr` · cu ${SIDE_DISHES[r.side].label}` : ""}${r.swaps ? tr(" · adaptată") : ""}
                  </div>
                </summary>
                <div class="recipe-body">
                  <p class="muted nutri-line">${tr`Pe persoană: ${nutrientText(r.stats.proteinPerServing, perServing(r, "carbs"), perServing(r, "fat"), r.stats.fiberPerServing)}`}</p>
                  ${body}
                </div>
              </details>
              <div class="swap-row">
                <button type="button" class="link-btn swap-btn" ${target}>${tr`↻ Schimbă rețeta${!double ? "" : cooking.length > 2 ? tr` (toate cele ${cooking.length} mese)` : tr(" (ambele mese)")}`}</button>
                <button type="button" class="link-btn fav-btn" ${target} aria-pressed="${isFav}">${tr`${isFav ? "♥" : "♡"} Favorită`}</button>
                <button type="button" class="link-btn hide-btn" ${target}>${tr`✕ Nu-mi place`}</button>
                ${original ? `<button type="button" class="link-btn revert-btn" ${target}>${tr`Revino la inițială`}</button>` : ""}
                ${note ? `<div class="muted swap-note">${note}</div>` : ""}
              </div>
              </div>`;
            })
            .join("")}
        </div>`;
      if (today) {
        return `
      <div class="day-block today">
        <div class="day-head">${dayName(result, d.day)} <span class="today-badge">${tr`Azi`}</span></div>
        ${dayBody}
      </div>`;
      }
      const dishes = d.slots
        .map((slot) => `<span>${escapeHtml(slot.recipe.name)}</span>${startsEveningBefore(slot) ? `<span>↳ ${tr("începe de cu seară")}</span>` : ""}`)
        .join("");
      return `
      <details class="day-block day-fold" data-keep="day-${d.day}"${!hasToday && dayIndex === 0 ? " open" : ""}>
        <summary><span class="day-head"><span class="fold-chevron" aria-hidden="true"></span>${dayName(result, d.day)}</span><span class="day-dishes">${dishes}</span></summary>
        ${dayBody}
      </details>`;
    })
    .join("");

  const tooSmall = tooSmallText(result);
  const shortfallHtml = isShort && !tooSmall
    ? `<div class="shortfall-note">${tr`Atenție: cu bugetul și filtrele curente acoperi <strong>${escapeHtml(formatCoverageShort(result.coveredDays, result.coveredExtraMeals))}</strong> (${result.coveredMeals}/${result.targetMeals} mese) ${askedText(result.days)}.`}</div>`
    : "";

  const overBudget = result.totalCost - result.budget;
  const overBudgetHtml =
    overBudget > 0.005
      ? `<div class="shortfall-note">${tr`${result.swapped ? tr("Cu rețetele alese") : tr("Cu prețurile actualizate")}, lista depășește bugetul cu <strong>${formatLei(overBudget)}</strong>. Apasă „Calculează planul” pentru rețete care încap.`}</div>`
      : "";

  const lowProtein = result.mealsPerDay >= 2 && result.avgProteinPerDay < 50;
  const proteinWarnHtml = lowProtein
    ? `<div class="shortfall-note">${tr`Proteinele sunt sub 50 g pe zi de persoană (reperul de pe etichete). Ajută un buget mai mare${result.nutritionGoal === "proteine" ? "" : tr(" sau obiectivul „Mai multe proteine”")}.`}</div>`
    : "";
  const nutriHint =
    result.mealsPerDay >= 2 && result.avgFiberPerDay < 18
      ? tr("Aport estimat sub pragul optim — tipic pentru bugetele foarte strânse.")
      : tr("Aport estimat pe mesele planificate.");

  const repeatMax = Math.max(0, ...Object.values(result.usageCount));
  // Întâi filtrele: când ele lasă prea puține rețete, un buget mai mare nu schimbă nimic
  const repeatNote =
    repeatMax > maxRepeatsFor(result.days)
      ? filterLimitText(result, repeatMax) ||
        (result.budgetMode === "auto"
          ? tr`La acest buget nu încape mai multă varietate: o rețetă apare de ${countWord(repeatMax, tr("dată"), tr("ori"))}. Cu un buget mai mare primești mai multe rețete diferite.`
          : "")
      : "";
  const repeatHtml = repeatNote ? `<p class="muted" style="margin: 6px 0 0;">${escapeHtml(repeatNote)}</p>` : "";

  const fishNote = result.noFish && !planSlots(result).some((s) => hasFish(s.recipe))
    ? `<p class="muted fish-note" style="margin: 6px 0 0;">${tr`La acest buget peștele nu încape; cu un buget mai mare apare în meniu.`}</p>`
    : "";

  container.innerHTML = `
    ${tooSmall ? tooSmallHtml(tooSmall) : ""}
    ${unclear.map((text) => `<div class="card notice exclusion-warn">⚠ ${escapeHtml(text)}</div>`).join("")}
    <div class="card summary-grid">
      <span>${tr`Total <strong class="big-val">${formatLei(result.totalCost)}</strong>`}</span>
      <span>${tr`Rămân <strong class="big-val accent">${formatLei(result.remainingBudget)}</strong>`}<button type="button" class="info-btn" aria-label="${tr`Informații despre suma rămasă`}" aria-controls="budgetInfo" aria-expanded="${budgetInfoOpen}">i</button></span>
      <p id="budgetInfo" class="budget-info"${budgetInfoOpen ? "" : " hidden"}>${budgetInfoHtml(result)}</p>
      ${oneStoreHtml(result)}
    </div>

    <div class="card mode-card ${meta.cls}">
      <details class="plan-info" data-keep="plan-info">
        <summary><span class="mode-badge">${escapeHtml(modeLabel)}</span><span class="plan-more">${tr`Detalii`}</span></summary>
        <p class="mode-desc">${escapeHtml((rules.diets.size || rules.excluded.size) && !lowSpend ? neutralModeDesc(result.mode, rules.excluded) : meta.desc)}</p>
        <div class="mode-meta-row">
          <span>${tr`<strong>Mese acoperite:</strong> ${result.coveredMeals} / ${result.targetMeals}`}</span>
          <span>${tr`<strong>Cost real/pers./zi:</strong> ${formatLei(result.actualCostPerPersonDay)}`}</span>
          <span>${tr`<strong>Buget:</strong> ${formatLei(result.budgetPerPersonDay)}/pers./zi · mod ${modeOrigin}`}</span>
          <span>${tr`<strong>Obiectiv nutrițional:</strong> ${escapeHtml(goalLabel)}`}</span>
          <span>${tr`<strong>Nutrienți estimați/pers./zi:</strong> ${kcalText(dailyKcal(planSlots(result), result.mealsPerDay))}${nutrientText(result.avgProteinPerDay, dailyValue(planSlots(result), result.mealsPerDay, "carbs"), dailyValue(planSlots(result), result.mealsPerDay, "fat"), result.avgFiberPerDay)}`}</span>
          <span>${tr`<strong>Autonomie maximă (mod economie):</strong> ~${escapeHtml(maxEcoText)}`}</span>
        </div>
        <p class="muted" style="margin: 6px 0 0;">${escapeHtml(nutriHint)}</p>
        <p class="muted" style="margin: 6px 0 0;">${tr`Porțiile țintesc ~500 kcal la mic dejun și ~750 la prânz și cină${result.nutritionGoal === "rafinate" ? tr("; pâinea, lipiile sau orezul alături apar doar unde e nevoie") : tr(" (cu garnitură)")}.`}</p>${cookingNote(result)}
      </details>
      ${shortfallHtml}
      ${overBudgetHtml}
      ${proteinWarnHtml}
      ${repeatHtml}
      ${fishNote}
    </div>

    <div class="tabs" role="tablist" aria-label="${tr`Alege ce vezi`}">
      ${tabButtonHtml("shop", tr("Cumpărături"))}
      ${tabButtonHtml("menu", tr("Meniu"))}
    </div>

    <div class="card" id="panelShop" role="tabpanel" aria-labelledby="tabShop"${activeTab === "shop" ? "" : " hidden"}>
      <div class="card-header">
        <h2>${tr`Listă de cumpărături`}</h2>
        <button type="button" id="copyListBtn" class="link-btn">${tr`Copiază`}</button>
      </div>
      <button type="button" id="sendListBtn" class="btn-primary send-list-btn">${tr`${SHARE_ICON}Trimite lista`}</button>
      <p class="muted send-note" hidden></p>
      ${reminder ? `<p class="diet-reminder">⚠ ${escapeHtml(reminder)}</p>` : ""}
      ${bread ? `<p class="diet-reminder">⚠ ${escapeHtml(bread)}</p>` : ""}
      ${variable ? `<p class="diet-reminder">⚠ ${escapeHtml(variable)}</p>` : ""}
      ${recentAskHtml(result)}
      ${pantryAskHtml(result)}
      ${cartBarHtml}
      ${fromStockHtml(result)}
      ${groupsHtml}
      ${pantryHtml(result)}
      ${extrasHtml(result)}
      ${ownHtml()}
      ${shoppedHtml(result)}
      ${receiptHtml(result)}
      ${stockBoxHtml()}
      <p class="muted footnote">${tr`<strong>Nu le-am pus pe listă (presupunem că le ai):</strong> apă, sare, piper și cimbru. Apasă pe un preț ca să-l actualizezi: trimiți o propunere spre aprobare.${
        result.storeGroups.some((g) => g.items.some((i) => i.bulk)) ? tr(" Produsele la kg sunt calculate pe cantitatea exactă.") : ""
      }${
        pricesSyncFailed && !pricesBlocked ? tr(" <strong>Nu am putut prelua acum prețurile comune</strong>; folosesc ultimele salvate pe telefon.") : ""
      }`}</p>
    </div>

    <div id="panelMenu" role="tabpanel" aria-labelledby="tabMenu"${activeTab === "menu" ? "" : " hidden"}>
    <div class="card" id="planCard">
      <div class="card-header">
        <h2>${tr`Plan pe zile (${persLabel})`}</h2>
        <button type="button" id="newMenuBtn" class="btn-secondary">${tr`↻ Alt meniu`}</button>
      </div>
      ${menuNote ? `<p class="muted menu-note">${escapeHtml(menuNote)}</p>` : ""}
      <div class="days-wrap">${scheduleHtml}</div>
      ${tasteBoxHtml()}
    </div>
    ${myRecipesHtml(result)}
    </div>
  `;
  shownDay = new Date().toDateString();

  document.getElementById("copyListBtn")?.addEventListener("click", copyShoppingList);
  document.getElementById("sendListBtn")?.addEventListener("click", shareList);
}

function copyShoppingList() {
  const btn = document.getElementById("copyListBtn");
  const done = () => {
    if (!btn) return;
    btn.textContent = tr("Copiat!");
    setTimeout(() => {
      btn.textContent = tr("Copiază");
    }, 1500);
  };

  copyText(lastShoppingText, done);
}

function copyText(text, done, failed) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => fallbackCopy(text, done, failed));
  } else {
    fallbackCopy(text, done, failed);
  }
}

function fallbackCopy(text, onDone, onFail = () => showError(tr("Nu am putut copia automat lista în clipboard."))) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    if (!document.execCommand("copy")) throw new Error("copy");
    onDone();
  } catch {
    onFail();
  }
  document.body.removeChild(ta);
}

// Jos de tot: trimite doar linkul aplicației, prin fereastra de partajare a telefonului; altfel îl copiază
function wireShareApp() {
  const msg = document.getElementById("shareAppMsg");
  const say = (text) => {
    msg.textContent = text;
    msg.hidden = !text;
  };
  document.getElementById("shareAppBtn").addEventListener("click", () => {
    say("");
    const url = new URL("./", location.href).href; // fără „index.html” și fără ce e după „?”
    const copy = () =>
      copyText(
        url,
        () => say(tr("Linkul e copiat: lipește-l într-un mesaj sau pe WhatsApp.")),
        () => say(tr`Linkul aplicației: ${url}`)
      );
    if (!navigator.share) return copy();
    // doar linkul: cu „text” pe lângă, „Copiază” de pe iPhone poate lua textul fără link.
    // Închiderea ferestrei de partajare nu e o eroare.
    navigator.share({ title: "Chibzuit", url }).catch((err) => err?.name === "AbortError" || copy());
  });
}

function updateSelectionCounters() {
  const storesChecked = document.querySelectorAll('input[name="store"]:checked').length;
  const storesTotal = document.querySelectorAll('input[name="store"]').length;
  const storesCountEl = document.getElementById("storesCount");
  if (storesCountEl) storesCountEl.textContent = `${storesChecked}/${storesTotal}`;

  // Peste 3 magazine apare doar un sfat; bifatul rămâne liber
  const storeWarning = document.getElementById("storeWarning");
  if (storeWarning) {
    storeWarning.hidden = storesChecked <= 3;
    const warningCount = document.getElementById("storeWarningCount");
    if (warningCount) warningCount.textContent = storesChecked;
  }

  const cuisinesChecked = document.querySelectorAll('input[name="cuisine"]:checked').length;
  const cuisinesTotal = document.querySelectorAll('input[name="cuisine"]').length;
  const cuisinesCountEl = document.getElementById("cuisinesCount");
  if (cuisinesCountEl) cuisinesCountEl.textContent = `${cuisinesChecked}/${cuisinesTotal}`;

  const dietsCountEl = document.getElementById("dietsCount");
  if (dietsCountEl) {
    dietsCountEl.textContent = `${document.querySelectorAll('input[name="diet"]:checked').length}/${DIETS.length}`;
  }
  updateMoreSummary();
}

// Sub „Mai multe opțiuni” scrie ce e ales acolo, ca să nu fie nimic ascuns
function updateMoreSummary() {
  const box = document.getElementById("moreSummary");
  if (!box) return;
  const field = (id) => document.getElementById(id);
  const stores = [...document.querySelectorAll('input[name="store"]:checked')].map((el) => storeById[el.value]?.name || el.value);
  const cuisines = [...document.querySelectorAll('input[name="cuisine"]:checked')].map((el) => cuisineById[el.value]?.name || el.value);
  const allCuisines = document.querySelectorAll('input[name="cuisine"]').length;
  const meals = Number(field("mealsPerDay").value);
  const storeText = stores.length > 2 ? countWord(stores.length, tr("magazin"), tr("magazine")) : stores.join(", ") || tr("niciun magazin");
  const parts = [
    countWord(meals, tr("masă"), tr("mese")),
    stores.length > 3 ? `⚠ ${storeText}` : storeText,
    cuisines.length === allCuisines
      ? tr("toate bucătăriile")
      : cuisines.length === 1
      ? cuisines[0]
      : cuisines.length
      ? countWord(cuisines.length, tr("bucătărie"), tr("bucătării"))
      : tr("nicio bucătărie")
  ];
  for (const id of ["budgetMode", "nutritionGoal"]) {
    if (field(id).value !== "auto") parts.push(field(id).selectedOptions[0].text);
  }
  if (field("batch").value === "1") parts.push(tr("gătit la fiecare masă"));
  if (field("brand").checked) parts.push(tr("de marcă"));
  box.textContent = parts.join(" · ");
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

  populateCities();
  document.getElementById("budget").value = prefs?.budget ?? 150;
  document.getElementById("people").value = prefs?.people ?? 2;
  document.getElementById("days").value = prefs?.days ?? 3;
  document.getElementById("mealsPerDay").value = String(prefs?.mealsPerDay ?? 2);
  for (const id of ["budgetMode", "nutritionGoal"]) {
    const select = document.getElementById(id);
    select.value = prefs?.[id] ?? "auto";
    if (select.selectedIndex < 0) select.value = "auto"; // o valoare necunoscută nu oprește aplicația
  }
  const batchSelect = document.getElementById("batch");
  if (batchSelect) batchSelect.value = prefs?.batch ?? "2";
  document.getElementById("exclusions").value = prefs?.exclusions ?? "";
  const diets = prefs?.diets || [];
  document.querySelectorAll('input[name="diet"]').forEach((el) => {
    el.checked = diets.includes(el.value);
  });
  document.getElementById("brand").checked = Boolean(prefs?.brand);
  updateDietNote();

  updateSelectionCounters();
  requestAnimationFrame(updateAllCarouselEdges);
}

function populateCities() {
  const select = document.getElementById("city");
  if (!select) return;
  const county = (name) => (name ? ` (${LANG === "ro" ? name : plainName(name)})` : "");
  select.innerHTML = [`<option value="" disabled>${escapeHtml(tr("Alege orașul"))}</option>`]
    .concat(CITIES.map(([id, , c]) => `<option value="${id}">${escapeHtml(cityName(id) + county(c))}</option>`))
    .join("");
  select.value = cityId;
}

const cityMissing = () => !cityId && Boolean(document.getElementById("city"));

// Fără oraș nu calculăm și nu trimitem prețuri: arătăm câmpul
function askCity() {
  planFormOpen = true;
  updatePlanLine();
  const error = document.getElementById("cityError");
  error.textContent = tr("Alege orașul în care faci cumpărăturile.");
  error.hidden = false;
  const select = document.getElementById("city");
  select.focus({ preventScroll: true });
  select.scrollIntoView({ behavior: "smooth", block: "center" });
}

function chooseCity(value) {
  const first = !cityId;
  cityId = cityName(value) ? value : "";
  writeStored(CITY_KEY, cityId || null);
  document.getElementById("cityError").hidden = true;
  if (first && cityId) moveOwnPrices(cityId);
  planFormOpen = true; // formularul rămâne deschis cât alegi
  sharedPrices = loadCachedPrices();
  applySharedPrices();
  refreshDisplayedPrices();
  updatePlanLine();
  syncSharedPrices().then((changed) => changed && refreshDisplayedPrices());
}

// Prețurile tale salvate înainte să ai oraș sunt din orașul pe care îl alegi prima dată
function moveOwnPrices(city) {
  if (city === CAPITAL) return;
  setMyVariants(
    Object.fromEntries(Object.entries(myVariants).map(([key, v]) => [key.split("__").length === 2 ? `${city}__${key}` : key, v]))
  );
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
    goalV: 2, // de aici încolo „proteine” salvat înseamnă că l-ai ales
    batch: document.getElementById("batch")?.value ?? "2",
    storeIds,
    exclusions: document.getElementById("exclusions").value,
    diets: [...document.querySelectorAll('input[name="diet"]:checked')].map((el) => el.value),
    cuisines,
    brand: document.getElementById("brand").checked
  };
}

function wireControls() {
  document.getElementById("city")?.addEventListener("change", (e) => chooseCity(e.target.value));
  document.getElementById("brand")?.addEventListener("change", flashBrandHint);
  document.getElementById("stores")?.addEventListener("change", updateSelectionCounters);
  document.getElementById("cuisines")?.addEventListener("change", updateSelectionCounters);
  // „De post” și „Post cu pește” sunt variante: rămâne bifată cea apăsată ultima
  document.getElementById("diets")?.addEventListener("change", (e) => {
    const other = { post: "post_peste", post_peste: "post" }[e.target.value];
    if (other && e.target.checked) document.querySelector(`input[name="diet"][value="${other}"]`).checked = false;
  });
  document.getElementById("diets")?.addEventListener("change", updateSelectionCounters);
  document.getElementById("exclusions")?.addEventListener("input", updateDietNote);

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

  for (const id of ["mealsPerDay", "budgetMode", "nutritionGoal", "batch", "brand"]) {
    document.getElementById(id)?.addEventListener("change", updateMoreSummary);
  }
  // cât e pliat, rândurile cu pastile nu au lățime: marginea se calculează la deschidere
  document.getElementById("moreOptions")?.addEventListener("toggle", updateAllCarouselEdges);
}

/* ----- Copia de siguranță și îndemnul „pe ecranul principal” ----- */

// Doar datele tale: parolele, sesiunile, codul telefonului și cache-ul de prețuri nu intră în copie
const BACKUP_KEYS = [PREFS_KEY, CART_KEY, PANTRY_KEY, PLAN_KEY, STOCK_KEY, RECENT_KEY, HISTORY_KEY, OWN_KEY, TASTE_KEY, RECEIPTS_KEY, VARIANT_KEY, MY_RECIPES_KEY, CITY_KEY];
const HINT_KEY = "cos_retete_indemn_v1"; // îndemnul de instalare a fost închis
let pendingBackup = null; // copia aleasă, până confirmi încărcarea

function isIOS() {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isHomeScreenApp() {
  return navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}

function backupText() {
  const data = {};
  for (const key of BACKUP_KEYS) {
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  return JSON.stringify({ app: "chibzuit", version: 1, savedAt: new Date().toISOString(), data });
}

function showBackupMsg(text) {
  const box = document.getElementById("backupMsg");
  box.textContent = text;
  box.hidden = !text;
}

async function saveBackup() {
  document.getElementById("backupBox").open = true;
  document.getElementById("backupConfirm").hidden = true;
  const name = `chibzuit-copie-${new Date().toLocaleDateString("sv-SE")}.json`;
  const file = new File([backupText()], name, { type: "application/json" });
  // Pe iPhone, meniul de partajare are „Salvează în Fișiere”
  if (isIOS() && navigator.canShare?.({ files: [file] })) {
    showBackupMsg(tr("Alege „Salvează în Fișiere”, ca s-o găsești mai târziu."));
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      if (err.name === "AbortError") return showBackupMsg("");
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  showBackupMsg(tr`Am salvat fișierul „${name}” (de obicei în Descărcări).`);
}

// O copie poate veni și de la altcineva: nu are voie să aducă bucăți de pagină (HTML) în aplicație.
// „<3” sau „< 30 lei” trec; se refuză „<” urmat de literă, „/”, „!”, „?” sau de nimic.
function hasMarkup(value) {
  if (typeof value === "string") return /<(?=$|[a-z!/?])/i.test(value);
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(([key, item]) => hasMarkup(key) || hasMarkup(item));
}

function readBackup(text) {
  const backup = JSON.parse(text);
  if (backup?.app !== "chibzuit" || !backup.data) throw new Error("alt fișier");
  const keys = BACKUP_KEYS.filter((key) => typeof backup.data[key] === "string");
  if (!keys.length) throw new Error("fără date");
  if (keys.some((key) => hasMarkup(JSON.parse(backup.data[key])))) throw new Error("conținut nepermis");
  return backup;
}

async function pickBackup(input) {
  const file = input.files[0];
  if (!file) return;
  pendingBackup = null;
  document.getElementById("backupConfirm").hidden = true;
  showBackupMsg("");
  try {
    pendingBackup = readBackup(await file.text());
  } catch {
    return showBackupMsg(tr("Fișierul acesta nu e o copie Chibzuit. Datele au rămas cum erau."));
  }
  const when = formatDate(pendingBackup.savedAt);
  document.getElementById("backupQuestion").textContent =
    tr`Înlocuiești datele de pe acest telefon cu cele din copia${when ? tr` din ${when}` : ""}?`;
  document.getElementById("backupConfirm").hidden = false;
}

function restoreBackup() {
  if (!pendingBackup) return;
  try {
    for (const key of BACKUP_KEYS) {
      const value = pendingBackup.data[key];
      if (typeof value === "string") localStorage.setItem(key, value);
      else if (key !== CITY_KEY) localStorage.removeItem(key); // o copie mai veche, fără oraș, îl păstrează pe cel de acum
    }
  } catch {
    return showBackupMsg(tr("Telefonul nu lasă aplicația să salveze datele (poate e navigare privată)."));
  }
  location.reload();
}

function wireBackup() {
  const input = document.getElementById("backupFile");
  const choose = () => {
    const box = document.getElementById("backupBox");
    box.hidden = false; // de pe ecran poți încărca o copie și înainte de primul plan
    box.open = true;
    input.value = "";
    input.click();
  };
  for (const id of ["backupSaveBtn", "installBackupBtn"]) document.getElementById(id).addEventListener("click", saveBackup);
  for (const id of ["backupLoadBtn", "installLoadBtn"]) document.getElementById(id).addEventListener("click", choose);
  input.addEventListener("change", () => pickBackup(input));
  document.getElementById("backupYesBtn").addEventListener("click", restoreBackup);
  document.getElementById("backupNoBtn").addEventListener("click", () => {
    pendingBackup = null;
    document.getElementById("backupConfirm").hidden = true;
  });
  document.getElementById("installDismissBtn").addEventListener("click", () => {
    writeStored(HINT_KEY, true);
    document.getElementById("installHint").hidden = true;
  });
}

// Doar pe iPhone/iPad, până apeși „Am înțeles”. În Safari, după primul plan; în aplicația de pe ecran,
// care are datele ei, doar la prima deschidere, ca să aduci copia din Safari
function showInstallHint() {
  if (!isIOS() || readStored(HINT_KEY)) return;
  const home = isHomeScreenApp();
  document.getElementById("installText").textContent = home
    ? tr("Ai deja datele în Safari? Salvează acolo o copie și încarc-o aici: lista și cămara din Safari nu vin singure.")
    : tr("În Safari, datele se pot șterge dacă nu intri cam o săptămână. Pune aplicația pe ecranul principal: Partajare (pătratul cu săgeată; uneori în meniul „…”) → „Adaugă pe ecranul principal”. Acolo pornește goală, deci salvează întâi o copie și încarc-o.");
  document.getElementById("installBackupBtn").hidden = home;
  document.getElementById("installLoadBtn").hidden = !home;
  document.getElementById("installHint").hidden = false;
}

// După „Calculează planul” rezultatul apare sus pe ecran
function showResults() {
  document.activeElement?.blur?.(); // închide tastatura
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  // cu formularul strâns, planul e chiar sus
  if (document.getElementById("plannerForm").classList.contains("collapsed")) window.scrollTo({ top: 0, behavior });
  else document.getElementById("results").scrollIntoView({ behavior, block: "start" });
}

/* ----- Butonul cu 3 linii: „Despre”, ghidul și sfaturile ----- */
function wireInfoDrawer() {
  const dialog = document.getElementById("infoDrawer");
  const button = document.getElementById("infoBtn");
  const sections = [...dialog.querySelectorAll("details")];
  let closing = 0;

  const close = () => {
    if (!dialog.open || closing) return;
    dialog.classList.add("closing");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closing = setTimeout(() => dialog.close(), still ? 250 : 300); // după animația de ieșire din index.html
  };

  button.addEventListener("click", () => {
    if (dialog.open) return;
    dialog.showModal();
    button.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("drawer-open");
  });
  dialog.addEventListener("close", () => {
    clearTimeout(closing);
    closing = 0;
    dialog.classList.remove("closing");
    button.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("drawer-open");
  });
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Escape
  dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); }); // atingere în afara ferestrei
  document.getElementById("infoClose").addEventListener("click", close);
  // o singură secțiune deschisă odată
  sections.forEach((s) => s.addEventListener("toggle", () => {
    if (s.open) sections.forEach((other) => { if (other !== s) other.open = false; });
  }));
}

/* ----- „Contact / Feedback” din meniu: mesajul ajunge doar la admin ----- */

const FEEDBACK_URL = `${DOCS_URL}/feedbackMessages`;
const FEEDBACK_MIN = 5;
let feedbackDraft = null; // { key, id, at, maybeSent }: la o reîncercare, același mesaj ajunge o singură dată

// Orașul, limba și versiunea aplicației: ajută la înțeles un mesaj despre o problemă
async function feedbackState() {
  let version = "";
  try {
    version = (await caches.keys()).map((k) => /^buget-mancare-(v\d+)$/.exec(k)?.[1]).filter(Boolean).pop() || "";
  } catch {}
  const where = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "pwa" : "browser";
  return [cityId || "fără oraș", LANG, version, where].filter(Boolean).join(" · ").slice(0, 120);
}

async function sendFeedback(message, contact) {
  const key = `${message}\n${contact}`;
  if (feedbackDraft?.key !== key) {
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, "0")).join("");
    feedbackDraft = { key, id, at: new Date().toISOString(), maybeSent: false };
  }
  const draft = feedbackDraft;
  const fields = {
    message: { stringValue: message },
    createdAt: { timestampValue: draft.at },
    read: { booleanValue: false },
    appState: { stringValue: await feedbackState() }
  };
  if (contact) fields.contact = { stringValue: contact };
  let res;
  try {
    res = await requestJson(`${FEEDBACK_URL}?documentId=${draft.id}&key=${FIREBASE_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields })
    });
  } catch (err) {
    if (err.name === "AbortError") draft.maybeSent = true; // plecat, dar fără răspuns la timp
    throw err;
  }
  // 409: exista deja. 403 după un răspuns pierdut: tot „exista deja”, fiindcă altcineva nu-l poate rescrie
  if (!res.ok && res.status !== 409 && !(res.status === 403 && draft.maybeSent)) {
    if (res.status >= 500) draft.maybeSent = true;
    throw new Error(`HTTP ${res.status}`);
  }
  feedbackDraft = null;
}

function wireFeedback() {
  const form = document.getElementById("feedbackForm");
  if (!form) return;
  const text = form.querySelector("#feedbackText");
  const contact = form.querySelector("#feedbackContact");
  const button = form.querySelector("#feedbackSend");
  const status = form.querySelector("#feedbackStatus");
  const say = (message, isError) => {
    status.textContent = message;
    status.hidden = !message;
    status.classList.toggle("error", Boolean(isError));
  };
  const busy = (on) => {
    button.disabled = text.readOnly = contact.readOnly = on;
    button.textContent = on ? tr("Se trimite…") : tr("Trimite");
  };
  form.addEventListener("input", () => say(""));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (button.disabled) return; // mesajul e deja pe drum
    const message = text.value.trim();
    if ([...message].length < FEEDBACK_MIN) {
      say(tr("Scrie cel puțin 5 caractere."), true);
      return text.focus();
    }
    busy(true);
    say("");
    try {
      await sendFeedback(message, contact.value.trim());
      form.reset();
      say(tr("Mesaj trimis, mersi!"));
    } catch (err) {
      say(
        refusedByBlocker(err)
          ? tr("Nu am putut trimite mesajul. Dacă ai un blocant de reclame, oprește-l pentru acest site și redeschide aplicația.")
          : err.message === "HTTP 403"
            ? tr("Baza de date nu a primit mesajul (regulile din Firebase).")
            : tr("Nu s-a trimis. Verifică internetul și încearcă din nou."),
        true
      );
    } finally {
      busy(false);
    }
  });
}

async function planFromForm() {
  hideError();
  if (await isAdminCode(document.getElementById("budget").value)) return revealAdmin();
  if (cityMissing()) return askCity();
  const prefs = readFormPrefs();
  savePrefs(prefs);
  await syncBeforePlanning();
  // o mică pauză, ca ecranul să apuce să arate „Calculez…”
  await new Promise((resolve) => setTimeout(resolve, 30));
  const previous = lastResult;
  // Dacă zilele planului vechi au cam trecut, probabil l-ai gătit: acum alegem altceva
  const cooked = Boolean(previous?.at && !previous.shopped && Date.now() - previous.at >= Math.max(2, previous.days - 1) * DAY_MS);
  setBrandMode(prefs.brand);
  if (cooked) rememberMenu(previous);
  askAboutPantry(Boolean(previous?.shopped));
  // Ai cerut un plan nou: cel vechi nu mai rămâne pe ecran nici când cel nou nu iese (atunci apare doar motivul)
  const next = planWithMemory(prefs);
  // Plan nou în altă zi sau după „Am făcut cumpărăturile” înseamnă alte cumpărături: bifele vechi se șterg
  if (previous?.shopped || (cart.day && cart.day !== new Date().toDateString())) clearCart();
  lastSwapKey = noAltKey = tasteNote = fishGoneKey = "";
  myRecipeNote = placingRecipe = "";
  budgetInfoOpen = false;
  menuNote = "";
  activeTab = "shop";
  planFormOpen = !next.storeGroups; // dacă nu a ieșit, formularul rămâne la vedere: ai ce schimba
  renderResults(next);
  if (next.storeGroups) countPlan(); // fără să țină pe loc ecranul
  refreshAdmin();
  if (!prefs.storeIds.length || !prefs.cuisines.length) document.getElementById("moreOptions").open = true;
  showResults();
}

/* ----- „Rețetele mele”: le scrii tu, iar după aprobare le primesc toți ----- */

const MEAL_TYPES = { principal: tr("Prânz / cină"), mic_dejun: tr("Mic dejun") };
const RECIPE_STATUS = {
  approved: tr("Aprobată: o primesc toți"),
  waiting: tr("În așteptare la admin"),
  unsent: tr("Netrimisă încă, reîncerc automat"),
  local: tr("Doar pe telefonul tău")
};

const hasKey = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const $id = (id) => document.getElementById(id);
const randomHex = (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
const daysSince = (iso) => (Date.now() - Date.parse(iso)) / 86400000;

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// O rețetă scrisă de un om: doar câmpurile știute, în limitele lor; altfel null
function cleanRecipe(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const { mealType, cuisine, servings, timeMin } = raw;
  const ingredients = Array.isArray(raw.ingredients) ? raw.ingredients : [];
  const whole = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
  const valid = (i) => i && hasKey(ingById, i.id) && typeof i.qty === "number" && i.qty > 0 && i.qty <= 100000;
  if (!name || name.length > 80 || !hasKey(MEAL_TYPES, mealType) || cuisine === "rapid" || !hasKey(cuisineById, cuisine)) return null;
  if (!whole(servings, 50) || !whole(timeMin, 600) || !ingredients.length || ingredients.length > 40 || !ingredients.every(valid)) return null;
  const texts = (list, length) =>
    (Array.isArray(list) ? list : []).filter((t) => typeof t === "string" && t.trim() && t.length <= length).slice(0, 20).map((t) => t.trim());
  return {
    name,
    mealType,
    cuisine,
    servings,
    timeMin,
    ingredients: ingredients.map((i) => ({ id: i.id, qty: i.qty })),
    extras: texts(raw.extras, 80),
    steps: texts(raw.steps, 300),
    garnitura: (Array.isArray(raw.garnitura) ? raw.garnitura : []).filter((id) => hasKey(SIDE_DISHES, id)).slice(0, 6),
    ...(raw.proaspat === true && { proaspat: true }) // se gătește proaspăt: nu intră la „o dată pentru 2 mese”
  };
}

// Ce trebuie cumpărat în afara aplicației; ce e „(opțional)” nu contează
const extrasNeeded = (recipe) => (recipe.extras || []).filter((t) => !/\((opțional|optional)\)/i.test(t));

// Caloriile unei rețete scrise de om: ingredientele ei și garnitura aleasă, pe persoană (ca în meniu)
function estimatedKcal(recipe) {
  const side = recipe.garnitura?.[0];
  return recipeKcal(SIDE_DISHES[side] ? withSide({ ...recipe, steps: [] }, side) : recipe);
}

const kcalPerPerson = (value) => tr`${kcalText(value).replace(" · ", "")} per pers.`;

// Ce e scris de mână la „separat” nu poate fi verificat la alergii și regim
const hasDietRules = (rules) => Boolean(rules.diets.size || rules.excluded.size || rules.health.length || rules.unknown.length);

// Rețeta unui om în forma celorlalte: cantitățile rămân cele confirmate de el
function toAppRecipe(recipe, id, source) {
  return {
    ...recipe,
    id,
    source,
    steps: recipe.steps.length ? recipe.steps : [tr("Gătește după rețeta ta; cantitățile de mai sus sunt pentru porțiile din plan.")],
    garnitura: recipe.garnitura.length ? recipe.garnitura : undefined
  };
}

// Rețetele de bază, cele aprobate de admin și ale tale (copia ta are prioritate)
function mergeRecipes() {
  const mine = new Set(myRecipes.map((r) => `com_${r.id}`));
  appData.recipes = [
    ...baseRecipes,
    ...Object.entries(sharedRecipes).filter(([id]) => !mine.has(id)).map(([id, r]) => toAppRecipe(r, id, "comune")),
    ...myRecipes.map(({ id, at, sentAt, local, ...r }) => toAppRecipe(r, id, "mine"))
  ];
}

function loadMyRecipes() {
  const saved = readStored(MY_RECIPES_KEY);
  myRecipes = (Array.isArray(saved) ? saved : []).flatMap((r) => {
    if (!r || !/^u_[a-z0-9]+$/.test(r.id)) return [];
    // un produs scos din aplicație nu trebuie să-ți șteargă toată rețeta
    const clean = cleanRecipe({ ...r, ingredients: (r.ingredients || []).filter((i) => i && hasKey(ingById, i.id)) });
    return clean ? [{ id: r.id, at: r.at, sentAt: r.sentAt || "", local: Boolean(r.local), ...clean }] : [];
  });
  sharedRecipes = parseSharedRecipes(readStored(SHARED_RECIPES_CACHE_KEY)?.fields);
}

const saveMyRecipes = () => writeStored(MY_RECIPES_KEY, myRecipes.length ? myRecipes : null);

/* ----- Trimiterea la admin și rețetele aprobate (Firebase) ----- */

function parseSharedRecipes(fields) {
  const recipes = {};
  for (const [id, value] of Object.entries(fields || {})) {
    const recipe = /^com_[A-Za-z0-9_]+$/.test(id) ? cleanRecipe(parseJson(value?.stringValue)) : null;
    if (recipe) recipes[id] = recipe;
  }
  return recipes;
}

// true = lista aprobată s-a schimbat
function setSharedRecipes(fields) {
  writeStored(SHARED_RECIPES_CACHE_KEY, { at: Date.now(), fields });
  const next = parseSharedRecipes(fields);
  if (JSON.stringify(next) === JSON.stringify(sharedRecipes)) return false;
  sharedRecipes = next;
  mergeRecipes();
  return true;
}

function recipeStatus(recipe) {
  if (hasKey(sharedRecipes, `com_${recipe.id}`)) return "approved";
  if (recipe.local || (recipe.sentAt && daysSince(recipe.sentAt) >= RECIPE_WAIT_DAYS)) return "local";
  return recipe.sentAt ? "waiting" : "unsent";
}

const submissionUrl = (id) => `${SUBMITTED_URL}/${encodeURIComponent(`${deviceToken()}__${id}`)}?key=${FIREBASE_API_KEY}`;

// La admin pleacă doar titlul, rețeta și data
async function putSubmission(mine, at) {
  const { id, at: created, sentAt, local, ...recipe } = mine;
  const { ok, status, data } = await requestJson(submissionUrl(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: {
        titlu: { stringValue: recipe.name },
        reteta: { stringValue: JSON.stringify(recipe) },
        at: { timestampValue: at }
      }
    })
  });
  if (!ok || !data.name) throw new Error(`HTTP ${status}`);
}

// Rețetele netrimise (fără net) pleacă data viitoare
async function sendMyRecipes() {
  if (sendingRecipes) return false;
  sendingRecipes = true;
  let sent = false;
  try {
    let next;
    while ((next = myRecipes.find((r) => !r.sentAt && !r.local))) {
      const at = new Date().toISOString();
      await putSubmission(next, at);
      next.sentAt = at;
      sent = true;
      saveMyRecipes();
    }
  } catch {
    // fără net sau baza de date refuză: rămân netrimise
  }
  sendingRecipes = false;
  return sent;
}

async function findDecidedRecipes() {
  const checks = myRecipes.filter((r) => recipeStatus(r) === "waiting").map(async (r) => {
    try {
      const { status, data } = await requestJson(submissionUrl(r.id), { cache: "no-store" });
      return status === 404 && data.error?.status === "NOT_FOUND" ? r : null;
    } catch {
      return null; // fără internet: rămâne în așteptare
    }
  });
  return (await Promise.all(checks)).filter(Boolean);
}

async function fetchSharedRecipes() {
  try {
    const { ok, status, data } = await requestJson(`${RECIPES_URL}?key=${FIREBASE_API_KEY}`, { cache: "no-store" });
    if (status === 404 && data.error?.status === "NOT_FOUND") return {};
    return ok && data.name ? data.fields || {} : null;
  } catch {
    return null;
  }
}

// Întâi ce a decis adminul, apoi lista aprobată: la aprobare rețeta se scrie înainte de ștergere
async function syncRecipes() {
  const decided = await findDecidedRecipes();
  const age = Date.now() - (readStored(SHARED_RECIPES_CACHE_KEY)?.at || 0);
  if (!decided.length && age >= 0 && age < RECIPES_REFRESH_MS) return false;
  const fields = await fetchSharedRecipes();
  if (!fields) return false;
  let changed = setSharedRecipes(fields);
  for (const r of decided.filter((x) => myRecipes.includes(x) && !hasKey(sharedRecipes, `com_${x.id}`))) {
    r.local = true; // respinsă sau expirată: rămâne doar la tine
    changed = true;
  }
  if (changed) saveMyRecipes();
  return changed;
}

function onRecipesChanged() {
  redraw();
  if (document.body.classList.contains("admin-view")) renderRecipeQueue();
}

/* ----- Ce ingrediente propunem după titlu: din rețete care există, nimic inventat ----- */

// Regula: pașii se preiau doar de la același fel (supă cu supă, piure cu piure), cu același ingredient principal.
// Ce doar seamănă rămâne la „Sau:”. Dacă nu avem felul, punem doar ingredientele, fără pași.

// Cuvinte care nu spun ce fel e („sarmale ca la mama acasă”)
const TITLE_FILLER = new Set(
  ("de cu si la in din pe ca a al ale o un reteta retete casa mea mele mamei bunicii bunica mama traditionala traditional traditionale simpla simplu rapida rapid buna bun bune gustoasa gustos acasa stil dupa sau mancare fel pentru" +
    " with and the an of on my mum mums mom moms grandma grandmas classic simple quick easy good tasty homemade home style recipe recipes dish food from for or").split(" ")
);
const TITLE_SYNONYMS = {
  tocan: "tocanit", sarmalut: "sarmal", parjoal: "chiftel", chiftelut: "chiftel", vacut: "vit", vitel: "vit", gulyas: "gulas",
  bolonez: "bolognes", bolognez: "bolognes", spaghett: "spaghet", moussak: "musac",
  musak: "musac", beuf: "boeuf", oua: "ou", chicken: "pui", pork: "porc", shaorm: "shawarm"
};
// Felul în sine nu e un ingredient („salată de boeuf” nu cere salată verde)
const DISH_WORDS = new Set(
  "ciorb sup tocanit friptur pizz placint chiftel sarmal musac pilaf risott omlet clatit budinc tart curry chil gulas papricas ostropel zacusc chec prajitur lasagn burger wrap sandvis salat crem sos piur gratin rulad snitel".split(" ")
);
const SWEET_DISHES = new Set(["chec", "prajitur", "clatit", "omlet", "budinc"]);
const GROUND_DISHES = new Set(["chiftel", "sarmal", "musac", "lasagn", "burger"]);
const CUT_FOR = { pui: "piept_pui", porc: "muschi_porc", vita: "vita_bucati", carne: "muschi_porc", chicken: "piept_pui", pork: "muschi_porc", beef: "vita_bucati", meat: "muschi_porc" };
const GROUND_FOR = { porc: "carne_porc_tocata", vita: "carne_vita", carne: "carne_porc_tocata", pork: "carne_porc_tocata", beef: "carne_vita", meat: "carne_porc_tocata" };
// Ce produs punem când spui doar felul de aliment („brânză” nu înseamnă brânză vegetală)
const USUAL_FOR = { branza: "telemea", cheese: "cascaval", legume: "legume_congelate", vegetable: "legume_congelate", vegetables: "legume_congelate", fructe: "mere", fruit: "mere", fruits: "mere" };
// Bucăți pe care nu le avem printre produse: nu punem în locul lor pieptul sau mușchiul
const NOT_SOLD = new Set(["ficat", "pipot", "inim", "aripioar", "arip", "liver", "wing", "gizzard", "heart"]);
const ANIMALS = new Set(["pui", "porc", "vita", "curcan", "chicken", "pork", "beef", "turkey"]);
const CREAM_WORDS = new Set(["crem", "cream", "creamy"]);
const PROTEIN_TAGS = ["carne", "peste", "leguminoase", "soia"];
const TITLE_BANNED = { vegan: ["carne", "peste", "lactate", "oua"], vegetarian: ["carne", "peste"] };
const RESTRICTION_WORDS = /\b(de post|post|vegana?|vegetariana?|veggie|fara carne|lenten|fasting|meatless|meat free)\b/g;
// Carne pe care nu o avem: „burger de curcan” nu primește burgerul de vită
const OTHER_MEAT = new Set(["curcan", "turkey", "rat", "duck", "miel", "lamb", "iepur", "rabbit", "vanat", "venison"]);
// Feluri numite altfel, dar care sunt același lucru (borșul e ciorbă, macaroanele sunt paste)
const SAME_KIND = {
  bors: "ciorb", soup: "sup", iahn: "tocanit", yahn: "tocanit", stew: "tocanit", spaghet: "past", penn: "past",
  macaroan: "past", macaron: "past", meatball: "chiftel", koft: "chiftel", polpett: "chiftel", cheeseburger: "burger",
  hamburger: "burger", salad: "salat", sandwich: "sandvis", omelett: "omlet", pancak: "clatit", crep: "clatit",
  crepes: "clatit", porridg: "terci", bowl: "bol", goulash: "gulas"
};
// Cuvinte care arată limba: în română felul e primul („supă de linte”), în engleză la urmă („lentil soup”)
const RO_LINKS = new Set(["de", "cu", "la", "din", "si", "pe", "fara"]);
const EN_LINKS = new Set(["with", "and", "of", "on", "style"]);
const EN_ENDINGS = new Set("soup stew salad sandwich cake pancake pancakes meatballs patties porridge rice curry burger bowl toast pie omelette".split(" "));

const isProtein = (id) => (ingById[id]?.tags || []).some((t) => PROTEIN_TAGS.includes(t));
const plainTitle = (text) => normalizeText(text).replace(/[^a-z]+/g, " ").trim();

function stemWord(word) {
  if (word === "mici") return word; // micii nu sunt „mic dejun”
  if (word === "brownie" || word === "brownies") return "brownie"; // nu „brown”, ca în „hash browns”
  // pluralul englezesc: „meatballs” = „meatball”, „potatoes” = „potato”
  const single = LANG === "en" && word.length > 3 ? word.replace(/ies$/, "y").replace(/oes$/, "o").replace(/([^s])s$/, "$1") : word;
  let stem = single.length > 4 ? single.replace(/(urilor|urile|ului|ul)$/, "") : single;
  while (stem.length > 3 && /[aeiu]$/.test(stem)) stem = stem.slice(0, -1);
  return hasKey(TITLE_SYNONYMS, stem) ? TITLE_SYNONYMS[stem] : stem;
}

const titleWords = (text) => plainTitle(text).split(" ").filter((w) => w && !TITLE_FILLER.has(w)).map(stemWord);
// Aceleași feluri, numite în engleză
for (const w of "soup stew roast pizza pie meatball roll moussaka pilaf risotto omelette pancake pudding tart curry chili chilli goulash paprikash salad cream sauce puree gratin roulade schnitzel burger wrap sandwich cake lasagne lasagna".split(" ")) DISH_WORDS.add(stemWord(w));
for (const w of "cake pancake omelette pudding".split(" ")) SWEET_DISHES.add(stemWord(w));
for (const w of "meatball roll moussaka lasagne lasagna burger".split(" ")) GROUND_DISHES.add(stemWord(w));
// Cuvinte care numesc felul; pot fi și alimente (paste), de aceea sunt separate de DISH_WORDS
const HEAD_WORDS = new Set([
  ...DISH_WORDS,
  ..."bol bowl dejun platou terci porridge toast quesadilla tacos burrito noodles patty patties fritter paste pasta spaghete spaghetti penne macaroane meatballs kofta polpette iahnie biryani ostropel tagine".split(" ").map(stemWord)
]);
// Aici al doilea cuvânt e felul: „mic dejun”, „burger bowl”, „American goulash”
const COMPOUND_HEADS = new Set(["bowl", "dejun", "goulash", "gulas", "burrito"].map(stemWord));

// Același lucru scris altfel: „mâncare de” = tocăniță, „piept de pui” = pui (bucata rămâne cerută), „ochiuri” = ouă
const dishText = (text) =>
  plainTitle(String(text).replace(/ı/g, "i")) // „Karnıyarık” are un i fără punct
    .replace(/\bpeste noapte\b/g, "noapte") // „ovăz peste noapte” nu e cu pește
    .replace(/\bmancare de\b/g, "tocanita de")
    .replace(/\bsour ((?:[a-z]+ )?)soup\b/g, "$1ciorba")
    .replace(/\b(piept|pulpe|pulpa|aripioare|muschiulet|muschi|cotlet|ceafa|copanele) (?:de )?(pui|porc|curcan|vita)\b/g, "$2 $1")
    .replace(/\b(vacuta|vitel)\b/g, "vita")
    .replace(/\b(?:oua )?ochiuri\b/g, "oua ochiuri")
    .replace(/^porridge$/, "oat porridge") // în engleză, „porridge” simplu e de ovăz
    .replace(/\s+/g, " ")
    .trim();

function isEnglishText(tokens) {
  if (tokens.some((t) => RO_LINKS.has(t))) return false;
  if (tokens.some((t) => EN_LINKS.has(t) || (!FOOD_INDEX.has(t) && englishFood(t)))) return true;
  return tokens.length > 1 && EN_ENDINGS.has(tokens[tokens.length - 1]);
}

const FOOD_CACHE = new Map();
// Produsele pentru un aliment; ouăle și laptele sunt și regimuri, dar într-un titlu sunt alimente
function foodIds(phrase) {
  if (!FOOD_CACHE.has(phrase)) {
    const found = lookupFood(phrase);
    const food = found?.diet === "ou" ? { i: ["oua"] } : found?.diet === "lapte" ? { i: ["lapte"] } : found?.food;
    FOOD_CACHE.set(phrase, food && !food.optional ? ingredientsOf(food).filter((id) => hasKey(ingById, id)) : []);
  }
  return FOOD_CACHE.get(phrase);
}

// Alimentele numite într-un titlu sau nume („chiftele de linte” → linte), cu produsele care le acoperă
function titleFoods(cleaned) {
  const words = cleaned.split(" ").filter(Boolean);
  const foods = [];
  for (let i = 0; i < words.length; i++) {
    if (TITLE_FILLER.has(words[i])) continue;
    for (let length = Math.min(3, words.length - i); length > 0; length--) {
      if (TITLE_FILLER.has(words[i + length - 1])) continue;
      const phrase = words.slice(i, i + length).join(" ");
      if (length === 1 && DISH_WORDS.has(stemWord(phrase))) break;
      const ids = foodIds(phrase);
      if (!ids.length) continue;
      foods.push({ word: words[i + length - 1], stem: stemWord(words[i]), ids, at: i, length });
      i += length - 1;
      break;
    }
  }
  return foods;
}

// Ce fel e și care e ingredientul principal, într-un titlu sau într-un nume de rețetă
const DISH_CACHE = new Map();
function parseDish(text) {
  if (DISH_CACHE.has(text)) return DISH_CACHE.get(text);
  const plain = dishText(text);
  const tokens = plain.split(" ").filter(Boolean);
  const stems = tokens.map((t) => (TITLE_FILLER.has(t) ? "" : stemWord(t)));
  const foods = titleFoods(plain);
  const foodAt = (i) => foods.find((f) => f.at <= i && i < f.at + f.length);
  const english = isEnglishText(tokens);
  let head = stems.findIndex(Boolean);
  if (english) {
    // felul e ultimul dinaintea lui „with” („chicken soup with…”)
    let end = tokens.findIndex((t) => t === "with" || t === "in" || t === "on");
    // „chicken and mushrooms” = „chicken with mushrooms”; „chicken and rice soup” rămâne supă
    const and = tokens.indexOf("and");
    if (end === -1 && and > 0 && foodAt(and - 1) && !stems.slice(and).some((s) => HEAD_WORDS.has(s))) end = and;
    const before = end === -1 ? stems : stems.slice(0, end);
    const last = (test) => before.reduce((found, s, i) => (s && test(s, i) ? i : found), -1);
    const found = [last((s) => HEAD_WORDS.has(s)), last((s, i) => foodAt(i)), last(() => true)].find((i) => i !== -1);
    if (found !== undefined) head = found;
  } else if (COMPOUND_HEADS.has(stems[head + 1])) head += 1;
  // principalul vine după fel („supă de linte”); în engleză poate sta înainte („lentil soup”)
  const others = foods.filter((f) => f !== foodAt(head));
  const modifier = english ? others.find((f) => f.at < head) : undefined;
  const main = modifier || others.find((f) => f.at > head) || null;
  const parsed = {
    text: plain,
    words: stems.filter(Boolean),
    extra: stems.filter((s, i) => s && !foodAt(i)), // cuvintele care nu sunt alimente („cuptor”, „umplut”)
    foods,
    head: stems[head] || "",
    headFood: foodAt(head),
    known: head >= 0 && (HEAD_WORDS.has(stems[head]) || Boolean(foodAt(head))), // „paella” nu e nici fel, nici aliment
    main,
    strict: Boolean(main) && (main === modifier || tokens[main.at - 1] === "de") // „de X” cere exact X
  };
  DISH_CACHE.set(text, parsed);
  return parsed;
}

const kindOf = (word) => (hasKey(SAME_KIND, word) ? SAME_KIND[word] : word);
const hasWord = (dish, word) => dish.words.some((w) => kindOf(w) === kindOf(word));
const sameWords = (a, b) => a.length === b.length && a.every((w) => b.includes(w));
const overlaps = (a, b) => a.ids.some((id) => b.ids.includes(id));
const within = (a, b) => a.ids.every((id) => b.ids.includes(id));
const isVeg = (food) => food.stem === "legum" || food.stem === "vegetabl";
// numele spune ce ai cerut: „telemea” pentru „brânză”, „linte” pentru „linte roșie”; dar „legume” nu înseamnă „roșii”
const covered = (asked, got) => within(got, asked) || (within(asked, got) && !isVeg(got));
// „de legume” cere chiar legume, nu doar mazăre sau cartofi
const sameMain = (asked, got) => Boolean(got) && covered(asked, got) && (isVeg(got) || !isVeg(asked));
// amândouă încep cu un aliment, nu cu un fel („chicken thighs” și „chicken legs”)
const foodHeads = (asked, name) =>
  Boolean(asked.headFood && name.headFood) && !HEAD_WORDS.has(asked.head) && !HEAD_WORDS.has(name.head);
// carne, pește… din numele rețetei, pe care titlul nu le cere
const hasSurprise = (asked, name, tags) =>
  name.foods.some((f) => f.ids.every((id) => (ingById[id].tags || []).some((t) => tags.includes(t))) && !asked.foods.some((g) => overlaps(f, g)));

// Cât de bine se potrivește un nume cu titlul: 1 = același fel, 2 = felul mai general, 3 = doar seamănă, null = deloc
function matchLevel(asked, name) {
  const hasAll = asked.extra.every((w) => hasWord(name, w)) && asked.foods.every((f) => name.foods.some((g) => covered(f, g)));
  const sameDish =
    !asked.known || kindOf(asked.head) === kindOf(name.head) ||
    (foodHeads(asked, name) && covered(asked.headFood, name.headFood));
  const sameMainFood = !asked.known || !asked.strict || sameMain(asked.main, name.main);
  const surprise = asked.main && hasSurprise(asked, name, asked.strict ? ["carne", "peste"] : ["carne", "peste", "leguminoase"]);
  // „fried eggs” nu e „eggs with … fried onion”
  const torn = /\bfried eggs?\b/.test(asked.text) && !/\bfried eggs?\b/.test(name.text);
  if (sameDish && sameMainFood && !surprise && !torn) {
    if (hasAll) return 1;
    if (asked.words.some((w) => OTHER_MEAT.has(w))) return null;
    // „ciorbă de fasole” pentru „ciorbă de fasole cu costiță”
    if (name.words.length && name.words.every((w) => hasWord(asked, w)) && name.foods.every((f) => asked.foods.some((g) => covered(g, f)))) return 2;
  }
  return hasAll ? 3 : null;
}

// Numele străine au și explicația în română: „Psari plaki: pește la cuptor” → ambele
function nameParts(name) {
  const inside = [...String(name).matchAll(/\(([^)]*)\)/g)].map((m) => m[1].trim()).filter((t) => t.includes(" ") && !/^(cu|with|sos) /i.test(t));
  return [...String(name).replace(/\([^)]*\)/g, " ").split(/[:/]/), ...inside].filter((part) => part.trim());
}

// Toate felurile din care putem porni: ale oamenilor, baza de feluri obișnuite, rețetele aplicației
function titleCandidates() {
  const data = (r) => ({
    mealType: r.mealType || "principal",
    cuisine: r.cuisine === "rapid" ? "romanesc" : r.cuisine, // „rapid” nu e în lista de bucătării: salvarea nu mergea
    servings: r.servings,
    timeMin: r.timeMin,
    ingredients: r.ingredients.map(({ id, qty }) => ({ id, qty })),
    extras: r.extras || [],
    garnitura: r.garnitura || [],
    steps: r.steps || [],
    ...(r.proaspat && { proaspat: true })
  });
  const byId = Object.fromEntries(baseRecipes.map((r) => [r.id, r]));
  const list = [];
  // key = numele românesc: la egalitate alege aceeași rețetă în ambele limbi
  const add = (priority, name, recipe, names) =>
    list.push({ priority, name, key: recipe.nameRo || name, data: data(recipe), full: parseDish(name), names: names.flatMap(nameParts).map(parseDish) });
  for (const r of [...Object.values(sharedRecipes), ...myRecipes]) add(0, r.name, r, [r.name]);
  for (const dish of appData.feluri || []) {
    const recipe = dish.recipe ? byId[dish.recipe] : null;
    if (!dish.recipe) add(1, dish.name, { ...dish, steps: [] }, [dish.name, ...dish.aliases]);
    // doar la numele felului; numele rețetei îl acoperă rețeta însăși, mai jos
    else if (recipe) add(1, recipe.name, recipe, [dish.name, ...dish.aliases]);
  }
  for (const r of baseRecipes) add(2, r.name, r, r.nameRo ? [r.name, r.nameRo] : [r.name]);
  return list;
}

// Potrivirile, de la cea mai bună: chiar numele (0), apoi matchLevel. La egalitate: rețetele oamenilor, cele care
// numesc felul cu același cuvânt („macaroane”, nu doar „paste”), baza de feluri, apoi cea mai simplă
function rankMatches(asked, pool) {
  const order = (a, b) =>
    a.level - b.level || Math.min(a.priority, 1) - Math.min(b.priority, 1) || b.sameHead - a.sameHead || a.priority - b.priority ||
    b.literal - a.literal || b.main - a.main || a.meat - b.meat || a.cream - b.cream ||
    a.candidate.full.words.length - b.candidate.full.words.length || a.size - b.size || a.candidate.key.localeCompare(b.candidate.key, "ro");
  const found = pool.flatMap((candidate) => {
    // numele întreg contează doar dacă e scris exact; felul se citește din părțile lui
    const matches = [candidate.full, ...candidate.names]
      .map((name, i) => ({
        candidate,
        priority: candidate.priority,
        level: sameWords(name.words, asked.words) ? 0 : i === 0 ? null : matchLevel(asked, name),
        literal: asked.words.filter((w) => name.words.includes(w)).length,
        // același cuvânt, sau același produs spus altfel („thighs” = „legs”)
        sameHead: name.head === asked.head || (foodHeads(asked, name) && sameWords(asked.headFood.ids, name.headFood.ids)) ? 1 : 0,
        main: asked.main && name.main && covered(asked.main, name.main) ? 1 : 0,
        // nu din start cu pește sau fructe de mare; la un singur cuvânt, nici cu carne („omletă” nu e cu șuncă)
        meat: hasSurprise(asked, candidate.full, asked.words.length === 1 ? ["carne", "peste"] : ["peste"]) ? 1 : 0,
        // „supă de linte” nu e din start supă cremă
        cream: kindOf(asked.head) === "sup" && !asked.words.some((w) => CREAM_WORDS.has(w)) && candidate.full.words.some((w) => CREAM_WORDS.has(w)) ? 1 : 0,
        size: name.words.length
      }))
      .filter((m) => m.level !== null);
    return matches.sort(order).slice(0, 1);
  });
  const seen = new Set();
  return found.sort(order).filter((m) => !seen.has(m.candidate.name) && seen.add(m.candidate.name));
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
}

const qtyPerServing = (list, id) =>
  median(list.flatMap((c) => c.data.ingredients.filter((i) => i.id === id).map((i) => i.qty / c.data.servings)));

function pickFood(food, dish) {
  const preferred = hasKey(USUAL_FOR, food.word) ? USUAL_FOR[food.word] : (GROUND_DISHES.has(dish) ? GROUND_FOR : CUT_FOR)[food.word];
  return food.ids.includes(preferred) ? preferred : food.ids.find((id) => !/_(fg|fl)$/.test(id)) || food.ids[0];
}

// Fără rețeta exactă: ce se pune în mai mult de jumătate din felurile de același tip, plus ce ai numit
function usualIngredients(pool, asked) {
  const { head } = asked;
  const notSold = asked.words.some((w) => NOT_SOLD.has(w));
  // „pulpe de pui” = doar pulpe, nu și piept; „ficat de pui” = nici piept, nici pulpe
  const foods = asked.foods.filter(
    (f) => !(notSold && ANIMALS.has(f.word)) && !asked.foods.some((g) => g.ids.length < f.ids.length && within(g, f))
  );
  const similar = DISH_WORDS.has(head) ? pool.filter((c) => c.names.some((n) => kindOf(n.head) === kindOf(head))) : [];
  // dacă ai numit tu proteina (sau una pe care nu o avem), nu punem alta în locul ei
  const namedProtein = notSold || asked.words.some((w) => OTHER_MEAT.has(w)) || foods.some((f) => f.ids.some(isProtein));
  const counts = {};
  similar.forEach((c) => new Set(c.data.ingredients.map((i) => i.id)).forEach((id) => (counts[id] = (counts[id] || 0) + 1)));
  const usual = similar.length >= 2
    ? Object.keys(counts).filter((id) => counts[id] > similar.length / 2 && !(namedProtein && isProtein(id)))
    : [];
  const ids = [...usual];
  for (const food of foods) if (!ids.some((id) => food.ids.includes(id))) ids.push(pickFood(food, head));
  const servings = 4;
  const ingredients = ids.map((id) => {
    const each = (similar.length && qtyPerServing(similar, id)) || qtyPerServing(pool, id) || (ingById[id].unit === "buc" ? 1 : 100);
    return { id, qty: roundQty(each * servings, id) };
  });
  return { ingredients, kind: usual.length ? "usual" : ids.length ? "title" : "none" };
}

// Propunerea pentru un titlu: același fel, dacă îl avem; altfel doar ingredientele
function suggestRecipe(title) {
  const plain = plainTitle(title);
  // iahnia e fără carne, dacă n-o numești tu („iahnie cu cârnați”)
  const restriction = /\b(post|vegana?|lenten|fasting)\b/.test(plain) ? "vegan" : /\b(vegetariana?|veggie|fara carne|meatless|meat free|iahnie|iahnia)\b/.test(plain) ? "vegetarian" : "";
  const asked = parseDish(plain.replace(RESTRICTION_WORDS, " "));
  const { words, foods } = asked;
  // ce ai numit în titlu rămâne permis („de post cu pește”)
  const named = new Set(foods.flatMap((f) => f.ids.flatMap((id) => ingById[id].tags || [])));
  const banned = (TITLE_BANNED[restriction] || []).filter((t) => !named.has(t));
  const pool = titleCandidates().filter(
    (c) => !c.data.ingredients.some((i) => (ingById[i.id]?.tags || []).some((t) => banned.includes(t)))
  );

  const covers = (c, food) =>
    c.data.ingredients.some((i) => food.ids.includes(i.id)) || c.data.garnitura.some((id) => food.ids.includes(id));
  // cu toate cuvintele în nume („tortilla spaniolă”) trece oricum; altfel rețeta trebuie să aibă alimentele din titlu
  const matches = (words.length ? rankMatches(asked, pool) : []).filter(
    (m) => m.literal === words.length || foods.every((f) => covers(m.candidate, f))
  );

  const fromMatch = ({ candidate: c }) => {
    // garnitura numită în titlu trece prima
    const wanted = c.data.garnitura.filter((id) => foods.some((f) => f.ids.includes(id)));
    return {
      ...c.data,
      name: c.name,
      sourceName: c.name,
      kind: "match",
      ingredients: c.data.ingredients.map((i) => ({ ...i })),
      garnitura: [...wanted, ...c.data.garnitura.filter((id) => !wanted.includes(id))],
      alternatives: []
    };
  };
  const ready = matches.filter((m) => m.level < 3);
  const close = matches.filter((m) => m.level === 3);
  if (ready.length) return { ...fromMatch(ready[0]), alternatives: [...ready.slice(1), ...close].slice(0, 2).map(fromMatch) };

  const { ingredients, kind } = words.length ? usualIngredients(pool, asked) : { ingredients: [], kind: "none" };
  return {
    name: "",
    sourceName: "",
    kind,
    mealType: SWEET_DISHES.has(asked.head) ? "mic_dejun" : "principal",
    cuisine: "romanesc",
    servings: 4,
    timeMin: 45,
    ingredients,
    extras: [],
    garnitura: [],
    steps: [],
    alternatives: close.slice(0, 2).map(fromMatch)
  };
}

/* ----- Fereastra „Rețeta ta” ----- */

const SOURCE_TEXT = {
  match: (s) => tr`Am pornit de la „${s.name}”. Corectează ce e diferit la tine.`,
  usual: () => tr("Nu avem felul ăsta: am pus ce se folosește de obicei la cele asemănătoare. Verifică bine."),
  title: () => tr("Nu avem felul ăsta: am pus doar ce spune titlul. Adaugă restul."),
  none: () => tr("Nu avem felul ăsta. Adaugă tu ingredientele.")
};

function showRecipeText(id, text) {
  const box = $id(id);
  box.textContent = text;
  box.hidden = !text;
}

function openRecipeDialog() {
  draft = null;
  draftOptions = [];
  $id("recipeForm").reset();
  $id("recipeDraft").hidden = true;
  $id("recipeClose").hidden = false;
  showRecipeText("recipeNameError", "");
  showRecipeText("recipeError", "");
  $id("recipeDialog").showModal();
  $id("recipeName").focus();
}

function proposeRecipe() {
  const name = $id("recipeName").value.trim();
  showRecipeText("recipeNameError", name ? "" : tr("Scrie numele felului."));
  if (!name) return;
  const main = suggestRecipe(name);
  draftOptions = [main, ...main.alternatives];
  loadSuggestion(main);
}

// Ce propune aplicația intră în fereastră, de unde corectezi
function loadSuggestion(s) {
  draft = {
    base: { servings: s.servings, ingredients: s.ingredients },
    items: s.ingredients.map((i) => ({ ...i })),
    extras: [...s.extras],
    garnitura: s.garnitura,
    proaspat: s.proaspat,
    edited: false
  };
  $id("recipeServings").value = s.servings;
  $id("recipeTime").value = s.timeMin;
  $id("recipeMeal").value = s.mealType;
  $id("recipeCuisine").value = s.cuisine;
  $id("recipeSide").value = s.garnitura[0] || "";
  $id("recipeSteps").value = s.steps.join("\n");
  $id("recipeSource").textContent = SOURCE_TEXT[s.kind](s);
  $id("recipeAlts").innerHTML = draftOptions
    .map((o, i) => (o === s ? "" : `<button type="button" class="link-btn recipe-alt" data-i="${i}">${o.name ? tr`Sau: ${escapeHtml(o.name)}` : tr("Sau: fără pași, doar ingredientele")}</button>`))
    .join("");
  $id("recipeChecked").checked = false;
  showRecipeText("recipeError", "");
  renderDraftRows();
  renderDraftExtras();
  $id("recipeDraft").hidden = false;
  $id("recipeClose").hidden = true; // jos sunt „Anulează” și „Salvează”
  // caseta cu pași cât tot textul: altfel confirmi pași pe care nu-i vezi
  const stepsBox = $id("recipeSteps");
  stepsBox.style.height = "auto";
  stepsBox.style.height = `${stepsBox.scrollHeight + 2}px`;
}

function renderDraftRows() {
  $id("recipeItems").innerHTML = draft.items
    .map((item) => {
      const ing = ingById[item.id];
      const name = escapeHtml(ing.name);
      const value = item.qty > 0 ? dec(item.qty) : "";
      return `<li data-id="${escapeHtml(item.id)}">
        <span class="ri-name">${name}</span>
        <input type="text" inputmode="decimal" autocomplete="off" value="${value}" aria-label="${tr`Cantitate: ${name}`}" />
        <span class="ri-unit">${escapeHtml(unitLabel(ing.unit))}</span>
        <button type="button" class="ri-remove" aria-label="${tr`Scoate: ${name}`}">×</button>
      </li>`;
    })
    .join("");
  showDraftKcal();
}

function renderDraftExtras() {
  $id("recipeExtras").innerHTML = draft.extras
    .map((text, i) => `<li><span class="ri-name">${escapeHtml(text)}</span>
      <button type="button" class="ri-remove" data-i="${i}" aria-label="${tr`Scoate: ${escapeHtml(text)}`}">×</button></li>`)
    .join("");
  showDraftKcal();
}

// Caloriile estimate sub ingrediente. Cât lipsește o cantitate, nu arătăm o cifră prea mică
function showDraftKcal() {
  const servings = Number($id("recipeServings").value);
  if (!draft || !Number.isInteger(servings) || servings < 1 || servings > 50) return showRecipeText("recipeKcalLine", "");
  if (!draft.items.length || !draft.items.every((i) => i.qty > 0 && i.qty <= 100000)) {
    return showRecipeText("recipeKcalLine", tr("Completează ingredientele și cantitățile ca să vezi caloriile estimate."));
  }
  const value = estimatedKcal({ ingredients: draft.items, servings, garnitura: [$id("recipeSide").value] });
  const extras = draft.extras.length ? tr(", fără ce cumperi separat") : "";
  showRecipeText("recipeKcalLine", value === null ? "" : tr`Estimare din ingrediente: ${kcalPerPerson(value)}` + extras);
}

// Alt număr de porții: cantitățile propuse cresc la fel, dacă nu le-ai corectat
function rescaleDraft() {
  const servings = Number($id("recipeServings").value);
  if (!draft || draft.edited || !Number.isInteger(servings) || servings < 1 || servings > 50) return;
  // schimbăm doar valorile: o listă refăcută ar scoate din pagină câmpul pe care tocmai apeși
  for (const item of draft.items) {
    const base = draft.base.ingredients.find((b) => b.id === item.id);
    if (!base) continue;
    item.qty = roundQty((base.qty * servings) / draft.base.servings, item.id);
    const input = $id("recipeItems").querySelector(`li[data-id="${item.id}"] input`);
    if (input) input.value = dec(item.qty);
  }
}

function addExtra() {
  const input = $id("recipeExtra");
  const text = input.value.trim().slice(0, 80);
  if (!draft || !text || draft.extras.length >= 20) return;
  draft.extras.push(text);
  input.value = "";
  renderDraftExtras();
}

function saveRecipeDraft() {
  if (!draft) return;
  addExtra(); // ce e scris și neadăugat intră și el
  const fail = (text) => showRecipeText("recipeError", text);
  const name = $id("recipeName").value.trim();
  const servings = Number($id("recipeServings").value);
  const timeMin = Number($id("recipeTime").value);
  const steps = $id("recipeSteps").value.split("\n").map((t) => t.trim()).filter(Boolean);
  if (!name) return fail(tr("Scrie numele felului."));
  if (!Number.isInteger(servings) || servings < 1 || servings > 50) return fail(tr("Porțiile: un număr întreg între 1 și 50."));
  if (!Number.isInteger(timeMin) || timeMin < 1 || timeMin > 600) return fail(tr("Timpul: între 1 și 600 de minute."));
  if (!draft.items.length) return fail(tr("Adaugă cel puțin un ingredient."));
  const empty = draft.items.find((i) => !(i.qty > 0 && i.qty <= 100000));
  if (empty) return fail(tr`Completează cantitatea la „${ingById[empty.id].name}”.`);
  if (steps.length > 20 || steps.some((t) => t.length > 300)) return fail(tr("Cel mult 20 de pași, fiecare de cel mult 300 de caractere."));
  if (!$id("recipeChecked").checked) return fail(tr("Bifează „Am verificat ingredientele, cantitățile și pașii”."));
  const side = $id("recipeSide").value;
  const recipe = cleanRecipe({
    name,
    servings,
    timeMin,
    mealType: $id("recipeMeal").value,
    cuisine: $id("recipeCuisine").value,
    ingredients: draft.items,
    extras: draft.extras,
    steps,
    garnitura: side === (draft.garnitura[0] || "") ? draft.garnitura : side ? [side] : [],
    proaspat: draft.proaspat
  });
  if (!recipe || JSON.stringify(recipe).length > 3900) return fail(tr("Rețeta e prea lungă: scurtează pașii."));
  myRecipes = [{ id: `u_${randomHex(8)}`, at: new Date().toISOString(), sentAt: "", local: false, ...recipe }, ...myRecipes];
  saveMyRecipes();
  mergeRecipes();
  $id("recipeDialog").close();
  placingRecipe = "";
  myRecipeNote = tr`„${recipe.name}” e salvată. Apasă „Pune în meniu” ca s-o gătești.`;
  redraw();
  sendMyRecipes().then((sent) => sent && redraw());
}

/* ----- Cardul „Rețetele mele” din Meniu ----- */

const slotType = (result, slot) =>
  getSlotDefinitions(result.mealsPerDay).find((d) => d.label === slot.slotLabel)?.mealType || "principal";

// Mesele unde poate intra: de azi înainte, de același tip (a doua porție urmează gătirea)
function placeOptions(result, recipe) {
  const today = new Date().setHours(0, 0, 0, 0);
  const meals = result.daySchedule.flatMap((d) =>
    d.slots
      .map((slot, index) => ({ day: d.day, index, slot }))
      .filter(({ slot }) => !slot.leftover && slot.recipe.id !== recipe.id && slotType(result, slot) === recipe.mealType)
  );
  const upcoming = meals.filter(({ day }) => {
    const date = dayDate(result, day);
    return !date || date.getTime() >= today;
  });
  return upcoming.length ? upcoming : meals;
}

function placeHtml(result, recipe) {
  const options = placeOptions(result, recipe);
  if (!options.length) {
    const what = recipe.mealType === "mic_dejun" ? tr("mic dejun (alege 3 mese în „Schimbă”)") : tr("prânz sau cină");
    return `<p class="muted mr-chooser">${tr`Nu am alt loc: planul de acum nu are ${what}.`}</p>`;
  }
  return `<div class="mr-chooser">
    <select class="mr-slot" aria-label="${tr`La ce masă?`}">${options
      .map(({ day, index, slot }) =>
        `<option value="${day}-${index}">${escapeHtml(tr`${dayName(result, day)} · ${tr(slot.slotLabel)} (acum: ${slot.recipe.name})`)}</option>`)
      .join("")}</select>
    <button type="button" class="btn-primary mr-put" data-id="${escapeHtml(recipe.id)}">${tr`Pune`}</button>
  </div>`;
}

function myRecipesHtml(result) {
  const rows = myRecipes
    .map((r) => {
      const status = recipeStatus(r);
      const left = status === "waiting" ? Math.min(RECIPE_WAIT_DAYS, Math.ceil(RECIPE_WAIT_DAYS - daysSince(r.sentAt))) : 0;
      const id = escapeHtml(r.id);
      const kcal = estimatedKcal(r);
      const facts = `${r.timeMin} min${kcal === null ? "" : ` · ${kcalPerPerson(kcal)}`}${r.extras.length ? tr(" (fără ce cumperi separat)") : ""}`;
      return `
      <li>
        <div class="mr-info">
          <strong>${escapeHtml(r.name)}</strong>
          <div class="muted"><span class="mr-status">${RECIPE_STATUS[status]}${left ? tr` (mai are ${countWord(left, tr("zi"), tr("zile"))})` : ""}</span> · ${countWord(r.servings, tr("porție"), tr("porții"))} · ${MEAL_TYPES[r.mealType]}</div>
          <div class="muted">${facts}</div>
        </div>
        <div class="mr-actions">
          <button type="button" class="btn-secondary mr-plan" data-id="${id}" aria-expanded="${placingRecipe === r.id}">${tr`Pune în meniu`}</button>
          ${status === "approved" ? "" : `<button type="button" class="link-btn mr-delete" data-id="${id}">${tr`Șterge`}</button>`}
        </div>
        ${placingRecipe === r.id ? placeHtml(result, r) : ""}
      </li>`;
    })
    .join("");
  return `
    <div class="card" id="myRecipesCard">
      <div class="card-header">
        <h2>${tr`Rețetele mele`}</h2>
        <button type="button" id="addRecipeBtn" class="btn-secondary">${tr`+ Rețeta mea`}</button>
      </div>
      ${myRecipeNote ? `<p class="muted menu-note">${escapeHtml(myRecipeNote)}</p>` : ""}
      ${rows ? `<ul id="myRecipes" class="my-recipes">${rows}</ul>` : `<p class="muted">${tr`Scrie numele unui fel: îți propunem ingredientele, le corectezi și îl pui în meniu.`}</p>`}
    </div>`;
}

function putMyRecipe(result, key, id) {
  const [day, index] = key.split("-").map(Number);
  const slot = result.daySchedule.find((d) => d.day === day)?.slots[index];
  const recipe = appData.recipes.find((r) => r.id === id);
  placingRecipe = "";
  if (!slot || !recipe) return redraw();
  result.prefs = result.prefs || readFormPrefs();
  const rules = exclusionRules(result.prefs);
  const ready = prepareRecipe(recipe, rules, result.nutritionGoal);
  lastSwapKey = noAltKey = tasteNote = fishGoneKey = "";
  if (!ready) {
    myRecipeNote = tr`„${recipe.name}” nu se potrivește cu excluderile sau regimul tău.`;
    return redraw();
  }
  const pick = enrichRecipe(ready, result.nutritionGoal, result.prefs.storeIds, result.people);
  const original = slot.original || slot.recipe.id;
  let cooking = cookingOf(result, slot);
  if (cooking.length > 2 && !isPotSoup(pick)) {
    slot.rejoin = { batch: slot.batch, recipe: slot.recipe.id };
    detach(cooking, [slot]);
    cooking = [slot];
  }
  for (const s of cooking) {
    s.original = original;
    s.recipe = pick;
    delete s.seen;
    if (pick.id === original) delete s.original;
  }
  recomputePlan(result);
  lastSwapKey = key;
  myRecipeNote = tr`„${recipe.name}” e în meniu: ${dayName(result, day)}, ${tr(slot.slotLabel).toLowerCase()}.`;
  if (ready.extras?.length && hasDietRules(rules)) myRecipeNote += tr(" Ce cumperi separat nu e verificat la excluderi: uită-te pe etichetă.");
  redraw();
}

// Ștearsă: mesele ei revin la ce era înainte sau primesc altă rețetă
function removeFromPlan(result, id) {
  result.prefs = result.prefs || readFormPrefs();
  for (const slot of planSlots(result).filter((s) => s.recipe.id === id)) {
    if (slot.recipe.id !== id) continue; // schimbată deja odată cu perechea
    if (slot.original && appData.recipes.some((r) => r.id === slot.original)) revertRecipe(result, slot);
    if (slot.recipe.id === id) swapRecipe(result, slot, slotType(result, slot));
  }
}

function deleteMyRecipe(id) {
  const recipe = myRecipes.find((r) => r.id === id);
  if (!recipe) return;
  const sent = recipeStatus(recipe) === "waiting" ? tr(" E deja trimisă, deci adminul o mai poate aproba.") : "";
  if (!confirm(tr`Ștergi „${recipe.name}” din rețetele tale?${sent}`)) return;
  myRecipes = myRecipes.filter((r) => r.id !== id);
  saveMyRecipes();
  mergeRecipes();
  if (lastResult) removeFromPlan(lastResult, id);
  placingRecipe = "";
  myRecipeNote = tr`Am șters „${recipe.name}”.`;
  redraw();
}

// Ce cumperi separat pentru rețetele din plan: [text, „Ciorbă de burtă (de 2 ori)”]
function planExtras(result) {
  const uses = new Map();
  for (const slot of planSlots(result)) {
    if (slot.leftover) continue;
    for (const text of slot.recipe.extras || []) {
      const names = uses.get(text) || new Map();
      names.set(slot.recipe.name, (names.get(slot.recipe.name) || 0) + 1);
      uses.set(text, names);
    }
  }
  return [...uses].map(([text, names]) => [
    text,
    [...names].map(([name, times]) => (times > 1 ? tr`${name} (de ${countWord(times, tr("dată"), tr("ori"))})` : name)).join(", ")
  ]);
}

function extrasHtml(result) {
  const extras = planExtras(result);
  if (!extras.length) return "";
  return `
    <div class="own-products">
      <strong>${tr`De cumpărat separat`}</strong> <span class="muted">${tr`· fără preț în aplicație, nu intră în total`}</span>
      <ul class="shop-list">${extras
        .map(([text, names]) => `<li class="shop-item"><div class="shop-info"><strong>${escapeHtml(text)}</strong><div class="muted">${tr`pentru ${escapeHtml(names)}`}</div></div></li>`)
        .join("")}</ul>
    </div>`;
}

function wireMyRecipes() {
  $id("recipeCuisine").innerHTML = appData.cuisines
    .filter((c) => c.id !== "rapid")
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
    .join("");
  $id("recipeSide").innerHTML = `<option value="">${tr`fără`}</option>${Object.entries(SIDE_DISHES)
    .map(([id, side]) => `<option value="${id}">${escapeHtml(side.label)}</option>`)
    .join("")}`;
  $id("recipeAdd").innerHTML = `<option value="">${tr`+ Adaugă ingredient…`}</option>${stockOptionsHtml()}`;

  $id("results").addEventListener("click", (e) => {
    const button = e.target.closest("#addRecipeBtn, .mr-plan, .mr-put, .mr-delete");
    if (!button) return;
    if (button.id === "addRecipeBtn") return openRecipeDialog();
    const id = button.dataset.id;
    if (button.classList.contains("mr-delete")) return deleteMyRecipe(id);
    if (!lastResult) return;
    if (button.classList.contains("mr-put")) return putMyRecipe(lastResult, button.closest("li").querySelector(".mr-slot").value, id);
    placingRecipe = placingRecipe === id ? "" : id;
    myRecipeNote = "";
    redraw();
  });

  const onEnter = (id, action) =>
    $id(id).addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      action();
    });
  onEnter("recipeName", proposeRecipe);
  onEnter("recipeExtra", addExtra);
  $id("recipeForm").addEventListener("submit", (e) => e.preventDefault());
  $id("recipeDialog").querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => $id("recipeDialog").close()));
  $id("suggestBtn").addEventListener("click", proposeRecipe);
  $id("recipeAlts").addEventListener("click", (e) => {
    const button = e.target.closest(".recipe-alt");
    if (button) loadSuggestion(draftOptions[Number(button.dataset.i)]);
  });
  $id("recipeServings").addEventListener("input", () => {
    rescaleDraft();
    showDraftKcal();
  });
  $id("recipeSide").addEventListener("change", showDraftKcal);
  $id("recipeItems").addEventListener("input", (e) => {
    const item = draft?.items.find((i) => i.id === e.target.closest("li")?.dataset.id);
    if (!item) return;
    item.qty = readQty(e.target.value); // „1.500” înseamnă o mie cinci sute, ca în restul aplicației
    draft.edited = true;
    showDraftKcal();
  });
  $id("recipeItems").addEventListener("click", (e) => {
    const li = e.target.closest(".ri-remove")?.closest("li");
    if (!li) return;
    draft.items = draft.items.filter((i) => i.id !== li.dataset.id);
    renderDraftRows();
  });
  $id("recipeAdd").addEventListener("change", (e) => {
    const id = e.target.value;
    e.target.value = "";
    if (!draft || !hasKey(ingById, id)) return;
    if (!draft.items.some((i) => i.id === id)) {
      draft.items.push({ id, qty: 0 });
      renderDraftRows();
    }
    $id("recipeItems").querySelector(`li[data-id="${id}"] input`).focus();
  });
  $id("recipeExtras").addEventListener("click", (e) => {
    const button = e.target.closest(".ri-remove");
    if (!button) return;
    draft.extras.splice(Number(button.dataset.i), 1);
    renderDraftExtras();
  });
  $id("recipeExtraBtn").addEventListener("click", addExtra);
  $id("recipeSaveBtn").addEventListener("click", saveRecipeDraft);
}

/* ----- Admin: rețetele de aprobat ----- */

async function loadRecipeQueue(token, load) {
  const docs = [];
  let page = "";
  do {
    const next = page ? `&pageToken=${encodeURIComponent(page)}` : "";
    const { ok, status, data } = await requestJson(`${SUBMITTED_URL}?pageSize=100${next}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    });
    if (load !== proposalsLoad) return;
    if (!ok) throw new Error(`HTTP ${status}`);
    docs.push(...(data.documents || []));
    page = data.nextPageToken || "";
  } while (page && docs.length < RECIPE_QUEUE_MAX);
  const items = docs.map(parseSubmission).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
  const expired = items.filter((i) => daysSince(i.sentAt) >= RECIPE_WAIT_DAYS);
  // trecute de 7 zile: se șterg; rețeta rămâne pe telefonul celui care a trimis-o
  for (const old of expired) await deleteSubmission(old, token);
  if (load === proposalsLoad) recipeQueue = items.filter((i) => !expired.includes(i));
}

function parseSubmission(doc) {
  const f = doc.fields || {};
  return {
    id: String(doc.name).split("/").pop(),
    updateTime: doc.updateTime,
    sentAt: String(doc.updateTime || f.at?.timestampValue || ""), // ora serverului, nu a telefonului
    title: String(f.titlu?.stringValue || ""),
    recipe: cleanRecipe(parseJson(f.reteta?.stringValue))
  };
}

async function deleteSubmission(item, token) {
  const check = item.updateTime ? `?currentDocument.updateTime=${encodeURIComponent(item.updateTime)}` : "";
  const { ok } = await requestJson(`${SUBMITTED_URL}/${encodeURIComponent(item.id)}${check}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  return ok;
}

function queueHtml(item) {
  const r = item.recipe;
  const kcal = r ? estimatedKcal(r) : null;
  const kcalNote = kcal === null ? "" : ` · ${kcalText(kcal).replace(" · ", "")} per pers.${r.extras.length ? " (fără ce e „Separat”)" : ""}`;
  const left = Math.min(RECIPE_WAIT_DAYS, Math.max(1, Math.ceil(RECIPE_WAIT_DAYS - daysSince(item.sentAt))));
  const sent = new Date(item.sentAt);
  const when = Number.isNaN(sent.getTime())
    ? ""
    : `Trimisă ${sent.toLocaleString("ro-RO", { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · `;
  const details = !r
    ? `<span class="muted">Rețetă incompletă sau cu produse necunoscute: nu se poate aproba.</span>`
    : `
      <span class="muted">${MEAL_TYPES[r.mealType]} · ${escapeHtml(cuisineById[r.cuisine].name)} · ${countWord(r.servings, "porție", "porții")} · ${r.timeMin} min${kcalNote}</span>
      <span>${r.ingredients.map((i) => `${escapeHtml(ingById[i.id].name)} ${formatQty(i.qty, ingById[i.id].unit)}`).join(", ")}</span>
      ${r.garnitura.length ? `<span class="muted">Garnitură: ${escapeHtml(SIDE_DISHES[r.garnitura[0]].label)}</span>` : ""}
      ${r.extras.length ? `<span class="muted">Separat: ${r.extras.map(escapeHtml).join(", ")}</span>` : ""}
      ${r.steps.length ? `<details><summary>Pași (${r.steps.length})</summary><ol>${r.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol></details>` : ""}`;
  return `
    <li class="proposal" data-id="${escapeHtml(item.id)}">
      <div><strong>${escapeHtml(r?.name || item.title || "(fără titlu)")}</strong></div>
      <span class="muted">${escapeHtml(when)}mai are ${countWord(left, "zi", "zile")}</span>
      ${details}
      <div class="dialog-actions">
        <button type="button" class="btn-secondary recipe-no">Respinge</button>
        <button type="button" class="btn-primary recipe-ok"${r ? "" : " disabled"}>Aprobă</button>
      </div>
    </li>`;
}

function renderRecipeQueue() {
  const box = $id("recipeBox");
  if (!box) return;
  const approved = Object.entries(sharedRecipes);
  box.hidden = !recipeQueue.length && !approved.length && !recipeQueueError;
  $id("recipeTitle").textContent = `Rețete de aprobat (${recipeQueue.length})`;
  showRecipeText("recipeQueueMsg", recipeQueueError || (recipeQueue.length ? "" : "Nicio rețetă de aprobat."));
  $id("recipeQueue").innerHTML = recipeQueue.map(queueHtml).join("");
  $id("recipeApprovedBox").hidden = !approved.length;
  $id("recipeApproved").innerHTML = approved
    .map(([key, r]) => `<li><span>${escapeHtml(r.name)}</span>
      <button type="button" class="link-btn recipe-remove" data-key="${escapeHtml(key)}">Șterge</button></li>`)
    .join("");
}

// json = null șterge rețeta aprobată
async function writeSharedRecipe(key, json, token) {
  const { ok, status, data } = await requestJson(`${RECIPES_URL}?updateMask.fieldPaths=${key}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fields: json === null ? {} : { [key]: { stringValue: json } } })
  });
  if (!ok || !data.name) {
    if (status === 401) delete idTokens.admin;
    throw new Error(`HTTP ${status}`);
  }
  setSharedRecipes(data.fields || {});
}

// Aprobarea scrie rețeta pentru toți, apoi o șterge din cele de aprobat
async function decideRecipe(item, approve) {
  const token = await getIdToken("admin");
  if (approve) {
    const json = JSON.stringify(item.recipe);
    const base = `com_${(item.id.split("__")[1] || item.id).replace(/[^A-Za-z0-9_]/g, "_").slice(0, 60)}`;
    let key = base;
    for (let n = 2; hasKey(sharedRecipes, key) && JSON.stringify(sharedRecipes[key]) !== json; n++) key = `${base}_${n}`;
    await writeSharedRecipe(key, json, token);
  }
  if (!(await deleteSubmission(item, token))) return refreshAdmin();
  proposalsLoad++;
  recipeQueue = recipeQueue.filter((x) => x.id !== item.id);
  renderAdmin();
  redraw();
}

function wireRecipeAdmin() {
  $id("recipeBox")?.addEventListener("click", async (e) => {
    const button = e.target.closest(".recipe-ok, .recipe-no, .recipe-remove");
    if (!button) return;
    const li = button.closest("li");
    li.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      if (button.classList.contains("recipe-remove")) {
        await writeSharedRecipe(button.dataset.key, null, await getIdToken("admin"));
        renderAdmin();
        redraw();
      } else {
        const item = recipeQueue.find((x) => x.id === li.dataset.id);
        if (item) await decideRecipe(item, button.classList.contains("recipe-ok"));
      }
    } catch (err) {
      if (err.message === "NO_SESSION") return refreshAdmin();
      recipeQueueError = err.message === "HTTP 403"
        ? "Baza de date refuză: verifică regulile Firebase."
        : "Nu am reușit. Verifică internetul și încearcă din nou.";
      renderAdmin();
    }
  });
}

/* ----- Engleza: textele fixe, datele și butoanele RO/EN ----- */

const DRAFT_KEY = "cos_retete_formular"; // ce ai scris în formular rămâne când schimbi limba

// Textele fixe din index.html se caută după textul lor românesc
function translatePage() {
  if (LANG === "ro") return;
  const find = (text) => {
    const key = text.replace(/\s+/g, " ").trim();
    return Object.hasOwn(EN.page, key) ? EN.page[key] : null;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const found = find(node.textContent);
    if (found !== null) node.textContent = node.textContent.match(/^\s*/)[0] + found + node.textContent.match(/\s*$/)[0];
  }
  for (const name of ["aria-label", "placeholder", "title", "alt"]) {
    document.querySelectorAll(`[${name}]`).forEach((el) => {
      const found = find(el.getAttribute(name));
      if (found !== null) el.setAttribute(name, found);
    });
  }
}

// Numele și pașii în engleză peste datele din date.json (care rămâne neschimbat).
// Numele românești rămân în nameRo: după ele se recunosc excluderile și titlurile scrise în română
function applyEnglishData(data) {
  const en = EN.data;
  for (const i of data.ingredients) {
    if (!en.ingredients[i.id]) continue;
    i.nameRo = i.name;
    i.name = en.ingredients[i.id];
  }
  for (const c of data.cuisines) c.name = en.cuisines[c.id] || c.name;
  for (const r of data.recipes) {
    if (!en.recipes[r.id]) continue;
    r.nameRo = r.name;
    [r.name, r.steps] = en.recipes[r.id];
  }
  for (const d of data.feluri || []) {
    const t = en.dishes[d.id];
    if (!t) continue;
    d.aliases = [...(t.aliases || []), d.name, ...(d.aliases || [])];
    d.name = t.name;
    if (d.extras) d.extras = t.extras;
  }
}

// Butoanele RO/EN: aplicația se reîncarcă în limba aleasă
function wireLanguage() {
  const box = document.querySelector(".lang-switch");
  if (!box || !EN) return;
  box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === LANG)));
  box.hidden = false;
  box.addEventListener("click", (e) => {
    const lang = e.target.closest("button[data-lang]")?.dataset.lang;
    if (!lang || lang === LANG) return;
    try {
      localStorage.setItem(LANG_KEY, lang);
      if (appData) sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...readFormPrefs(), example: exampleForm, open: planFormOpen }));
    } catch {
      return; // fără stocare, limba nu s-ar păstra după reîncărcare
    }
    location.reload();
  });
}

function takeDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    sessionStorage.removeItem(DRAFT_KEY);
    return draft;
  } catch {
    return null;
  }
}

async function init() {
  document.documentElement.lang = LANG;
  translatePage();
  wireLanguage();
  const firstRun = !readStored(PLAN_KEY) && !readStored(PREFS_KEY);
  wireInfoDrawer(); // merge și dacă date.json nu se încarcă
  wireFeedback();
  wireBackup();
  wireShareApp();
  if (firstRun && isHomeScreenApp()) showInstallHint();
  showSaving(); // și când date.json nu se încarcă
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  try {
    const res = await fetch("./date.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    appData = JSON.parse(text);
    // lista salvată în cealaltă limbă se reface cu numele de acum (aceleași rețete)
    dataStamp = LANG === "ro" ? textStamp(text) : `${textStamp(text)}:${LANG}`;
    if (LANG === "en") applyEnglishData(appData);
  } catch (err) {
    showError(
      tr`Nu am putut încărca date.json (${err.message}). Verifică dacă fișierul există lângă index.html și are JSON valid.`
    );
    return;
  }

  ingById = Object.fromEntries(appData.ingredients.map((i) => [i.id, i]));
  storeById = Object.fromEntries(appData.stores.map((s) => [s.id, s]));
  cuisineById = Object.fromEntries(appData.cuisines.map((c) => [c.id, c]));

  const savedCity = readStored(CITY_KEY);
  cityId = cityName(savedCity) ? savedCity : "";
  sharedPrices = loadCachedPrices();
  myProposals = readStored(MINE_KEY) || {};
  loadMyVariants();
  brandMode = Boolean(loadPrefs()?.brand);
  applySharedPrices();
  loadMarks();
  loadStock();
  loadOwn();
  baseRecipes = appData.recipes;
  loadMyRecipes();
  mergeRecipes();

  const draft = takeDraft();
  populateForm(draft || loadPrefs());
  setExampleForm(!loadPrefs() && draft?.example !== false);
  planFormOpen = !loadPrefs() && Boolean(draft?.open); // la prima folosire, formularul rămâne cum era
  wireControls();
  wirePriceEditing();
  wireAdmin();
  showAdminScreen(); // adminul nu vede întâi aplicația și apoi pagina lui
  wireShoppingMarks();
  wireRecipeSwap();
  wireMyRecipes();
  wireRecipeAdmin();
  wireReceipts();
  wireBudgetInfo();
  wireTabs();

  document.getElementById("planToggleBtn").addEventListener("click", () => {
    planFormOpen = !planFormOpen;
    updatePlanLine();
  });
  let hiddenAt = 0;
  window.addEventListener("pageshow", (e) => e.persisted && closePlanForm());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") hiddenAt = Date.now();
    else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MS) closePlanForm();
  });

  const form = document.getElementById("plannerForm");
  // de la prima schimbare, cifrele nu mai sunt un exemplu
  const notExample = () => exampleForm && setExampleForm(false);
  form.addEventListener("input", notExample);
  form.addEventListener("change", notExample);
  ["toggleAllStoresBtn", "toggleAllCuisinesBtn"].forEach((id) => document.getElementById(id)?.addEventListener("click", notExample));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    notExample();
    // calculul la planuri lungi durează câteva secunde: arătăm că lucrăm și nu pornim încă unul
    const button = form.querySelector("button[type=submit]");
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = tr("Calculez…");
    try {
      await planFromForm();
    } finally {
      button.disabled = false;
      button.textContent = tr("Calculează planul");
    }
  });

  const firstVisit = !loadPrefs();
  if (firstVisit) showStartScreen();

  // Pe net slab nu mai adăugăm așteptare la pornire: de la deschidere trec cel mult 3 secunde,
  // iar prețurile comune care întârzie actualizează lista când sosesc
  await syncBeforePlanning(Math.min(2500, 3000 - performance.now()));
  if (!firstVisit && !restoreSavedList()) {
    askAboutPantry(false);
    renderResults(planWithMemory(readFormPrefs()));
  }
  refreshAdmin();
  countVisit();
  sendVariantReports();
  sendMyRecipes().then((sent) => sent && redraw());

  // Când revii în aplicație, preia prețurile schimbate între timp
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible") return;
    countVisit();
    if (document.body.classList.contains("admin-view") && document.getElementById("statsBox")?.open) loadStats();
    if (lastResult && shownDay !== new Date().toDateString()) {
      if (syncStock(lastResult)) recomputePlan(lastResult);
      redraw();
      // altă zi: rețetele pornesc închise
      document.querySelectorAll("#results details.recipe-card").forEach((d) => (d.open = false));
    }
    if (await syncSharedPrices()) refreshDisplayedPrices();
    if (await syncRecipes()) onRecipesChanged();
    refreshAdmin();
    sendVariantReports();
    sendMyRecipes().then((sent) => sent && redraw());
  });
}

init();
