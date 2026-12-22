import "./style.css";
import { AGENCY_COMMISSION, SITE_URL, TIP_URL } from "./config";
import { AIRLINES, OTHER_AIRLINES, type Airline } from "./data/airlines";
import { LINKS } from "./data/links";
import { cityLabel, prepareAirports, searchAirports, type Airport, type AirportRow } from "./domain/airports";
import { assess, type Cause, type ClaimInput, type ClaimResult, type Disruption } from "./domain/eligibility";
import { addMonths, claimLetter, formalNotice, longDate, money, ofName, type Letter, type LetterDetails } from "./domain/letter";
import { REASONS, WARNINGS } from "./ui/text";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const today = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
})();
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---------- Airports ----------
let airports: Airport[] = [];
const countryNames = new Intl.DisplayNames(["fr"], { type: "region" });
const airportsReady = fetch("/airports.json")
  .then((r) => r.json() as Promise<AirportRow[]>)
  .then((rows) => {
    airports = prepareAirports(rows, (cc) => {
      try {
        return countryNames.of(cc) ?? cc;
      } catch {
        return cc;
      }
    });
  });

const picked: { from?: Airport; to?: Airport } = {};
const shortName = (a: Airport) => `${cityLabel(a)} (${a.iata})`;

function setupCombo(key: "from" | "to") {
  const input = $<HTMLInputElement>(key);
  const list = $<HTMLUListElement>(`${key}-list`);
  const note = input.parentElement!.querySelector(".picked") as HTMLElement;
  let results: Airport[] = [];
  let active = -1;

  const close = () => {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };
  const choose = (a: Airport) => {
    picked[key] = a;
    input.value = `${shortName(a)}, ${a.countryName}`;
    note.textContent = `✓ ${a.name}`;
    input.removeAttribute("aria-invalid");
    close();
  };
  const render = () => {
    list.innerHTML = results
      .map(
        (a, i) =>
          `<li role="option" id="${key}-opt-${i}" aria-selected="${i === active}" data-i="${i}"><span class="code">${a.iata}</span><span><b>${esc(cityLabel(a))}</b> <span class="where">${esc(a.name)}, ${esc(a.countryName)}</span></span></li>`,
      )
      .join("");
    list.hidden = results.length === 0;
    input.setAttribute("aria-expanded", String(results.length > 0));
    if (active >= 0) input.setAttribute("aria-activedescendant", `${key}-opt-${active}`);
  };
  input.addEventListener("input", async () => {
    picked[key] = undefined;
    note.textContent = "";
    await airportsReady;
    results = searchAirports(airports, input.value);
    active = results.length ? 0 : -1;
    render();
  });
  input.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      render();
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") close();
  });
  list.addEventListener("mousedown", (e) => {
    const li = (e.target as HTMLElement).closest("li");
    if (!li) return;
    e.preventDefault();
    choose(results[Number(li.dataset.i)]);
  });
  input.addEventListener("blur", () => {
    // Pick the first suggestion when the user leaves the field with a match on screen.
    if (!picked[key] && !list.hidden && results[0]) choose(results[0]);
    close();
  });
}
setupCombo("from");
setupCombo("to");

// ---------- Airlines ----------
const airlineSelect = $<HTMLSelectElement>("airline");
airlineSelect.innerHTML =
  `<option value="">Choisis la compagnie</option>` +
  `<optgroup label="Compagnies">${[...AIRLINES]
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
    .map((a) => `<option value="${a.id}">${esc(a.name)}</option>`)
    .join("")}</optgroup>` +
  `<optgroup label="Autre compagnie">${OTHER_AIRLINES.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</optgroup>`;
const airlineById = (id: string): Airline | undefined => [...AIRLINES, ...OTHER_AIRLINES].find((a) => a.id === id);

// ---------- Form visibility ----------
const dateInput = $<HTMLInputElement>("date");
dateInput.max = today;
const disruption = () => (document.querySelector('input[name="disruption"]:checked') as HTMLInputElement).value as Disruption;
const radio = (name: string) => (document.querySelector(`input[name="${name}"]:checked`) as HTMLInputElement | null)?.value;
function syncBlocks() {
  const d = disruption();
  $("block-delay").hidden = d !== "delay";
  $("block-cancel").hidden = d !== "cancellation";
  $("block-denied").hidden = d !== "denied_boarding";
  $("block-reroute").hidden = d === "delay";
  $("block-reroute-details").hidden = d === "delay" || radio("rerouted") !== "yes";
  $("block-early").hidden = d !== "cancellation";
  $("block-cause").hidden = d === "denied_boarding";
}
document.querySelectorAll('input[name="disruption"], input[name="rerouted"]').forEach((el) => el.addEventListener("change", syncBlocks));
syncBlocks();

const num = (id: string) => {
  const v = $<HTMLInputElement>(id).value.trim();
  return v === "" ? 0 : Math.max(0, Math.floor(Number(v)) || 0);
};

// ---------- Assessment ----------
let lastInput: ClaimInput | undefined;
let lastResult: ClaimResult | undefined;
let lastAirline: Airline | undefined;

function readClaim(): ClaimInput | string {
  if (!picked.from) return "Choisis l'aéroport de départ dans la liste.";
  if (!picked.to) return "Choisis la destination finale dans la liste.";
  if (picked.from.iata === picked.to.iata) return "Le départ et la destination sont identiques.";
  if (!dateInput.value) return "Indique la date du vol.";
  const airline = airlineById(airlineSelect.value);
  if (!airline) return "Choisis la compagnie qui opérait le vol.";
  const d = disruption();
  const input: ClaimInput = {
    from: picked.from,
    to: picked.to,
    carrier: airline.region,
    disruption: d,
    flightDate: dateInput.value,
    today,
    passengers: Math.min(9, Math.max(1, num("pax") || 1)),
  };
  if (d === "delay") {
    const minutes = num("delay-h") * 60 + num("delay-m");
    if (!minutes) return "Indique le retard à l'arrivée.";
    input.arrivalDelayMinutes = minutes;
  } else {
    input.rerouted = radio("rerouted") === "yes";
    if (input.rerouted) input.arrivalDelayMinutes = num("rr-h") * 60 + num("rr-m");
  }
  if (d === "cancellation") {
    if ($<HTMLInputElement>("notice").value.trim() === "") return "Indique combien de jours avant le départ tu as été prévenu.";
    input.noticeDays = num("notice");
    input.rerouteDepartedEarlyMinutes = num("rr-early");
  }
  if (d === "denied_boarding") {
    input.volunteered = radio("volunteer") === "yes";
    input.boardingReason = radio("fault") === "yes" ? "passenger_fault" : "overbooking";
  } else {
    input.cause = $<HTMLSelectElement>("cause").value as Cause;
  }
  lastAirline = airline;
  return input;
}

function renderResult(input: ClaimInput, r: ClaimResult) {
  const box = $("resultat");
  const cls = r.verdict === "eligible" || r.verdict === "likely" ? "ok" : r.verdict === "unlikely" ? "maybe" : "no";
  box.className = `card result ${cls}`;
  const badge = { eligible: "Indemnité due", likely: "Indemnité très probable", unlikely: "Indemnité possible, mais contestée", not_eligible: "Pas d'indemnité forfaitaire" }[r.verdict];
  const route = `${shortName(input.from as Airport)} → ${shortName(input.to as Airport)} · ${r.distanceKm.toLocaleString("fr-FR")} km`;
  const per = money(r.amountPerPassenger, r.currency, "fr");
  const pax = input.passengers;
  let html = `<p class="badge">${badge}</p>`;
  if (r.verdict !== "not_eligible") {
    html += `<h2 class="sr-only">Résultat</h2><p class="amount">${money(r.total, r.currency, "fr")}</p>`;
    html += `<p class="meta">${pax > 1 ? `${pax} passagers × ${per}` : "Pour 1 passager"} · ${esc(route)}</p>`;
    const agency = Math.round(r.total * (1 - AGENCY_COMMISSION));
    html += `<div class="compare"><div class="us"><span>Avec Réclame ton vol</span><strong>${money(r.total, r.currency, "fr")}</strong><span>0 % de commission</span></div><div><span>Via une agence à ${Math.round(AGENCY_COMMISSION * 100)} %</span><strong>${money(agency, r.currency, "fr")}</strong><span>${money(r.total - agency, r.currency, "fr")} de frais</span></div></div>`;
  } else {
    html += `<h2>Pas d'indemnité forfaitaire dans ce cas</h2><p class="meta">${esc(route)}</p>`;
  }
  html += `<ul class="reasons">${r.reasons.map((c) => `<li>${REASONS[c]}</li>`).join("")}</ul>`;
  if (r.alsoCoveredBy) html += `<p class="hint">Ce vol relève aussi de la version britannique du règlement (UK261). Tu ne peux être indemnisé qu'une fois.</p>`;
  if (lastAirline?.ukSubsidiary && r.reasons.includes("covered_eu_carrier_arrival")) {
    html += `<p class="hint">Vérifie sur ta carte d'embarquement que le vol n'était pas opéré par ${esc(lastAirline.ukSubsidiary)} : une filiale britannique n'est pas une compagnie européenne pour ce vol.</p>`;
  }
  if (r.warnings.length) html += `<ul class="warnings">${r.warnings.map((c) => `<li>${WARNINGS[c]}</li>`).join("")}</ul>`;
  if (r.verdict !== "not_eligible") {
    html += `<div class="btn-row"><a class="btn primary" href="#lettre" id="to-letter">Préparer ma lettre de réclamation</a></div>`;
  } else if (!r.reasons.includes("future_flight")) {
    html += `<p>Tu peux quand même demander le remboursement des frais engagés (repas, hôtel, transport) et, pour une annulation, le remboursement du billet.</p>`;
  }
  box.innerHTML = html;
  box.hidden = false;
  $("lettre").hidden = r.verdict === "not_eligible";
  $("etapes").hidden = true;
  $("letter-result").hidden = true;
  box.scrollIntoView({ behavior: "smooth", block: "start" });
  $("airline-name-field").hidden = !lastAirline?.id.startsWith("other");
  const names = $<HTMLTextAreaElement>("names");
  names.rows = Math.max(2, pax);
}

$("claim-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  await airportsReady;
  const err = $("form-error");
  const claim = readClaim();
  if (typeof claim === "string") {
    err.textContent = claim;
    err.hidden = false;
    return;
  }
  err.hidden = true;
  lastInput = claim;
  lastResult = assess(claim);
  renderResult(claim, lastResult);
});

// ---------- Letter ----------
function details(): LetterDetails | string {
  const passengers = $<HTMLTextAreaElement>("names").value.split("\n").map((s) => s.trim()).filter(Boolean);
  if (!passengers.length) return "Indique le nom d'au moins un passager.";
  const bookingRef = $<HTMLInputElement>("pnr").value.trim().toUpperCase();
  const flightNumber = $<HTMLInputElement>("flightno").value.trim().toUpperCase().replace(/\s+/g, "");
  if (!bookingRef) return "Indique la référence de réservation.";
  if (!flightNumber) return "Indique le numéro de vol.";
  const otherName = $<HTMLInputElement>("airline-name").value.trim();
  if (!lastAirline?.claimUrl && lastAirline?.id.startsWith("other") && !otherName) return "Indique le nom de la compagnie.";
  return {
    passengers,
    bookingRef,
    flightNumber,
    address: $<HTMLInputElement>("address").value.trim() || undefined,
    email: $<HTMLInputElement>("email").value.trim() || undefined,
    iban: $<HTMLInputElement>("iban").value.trim() || undefined,
    airlineName: lastAirline?.id.startsWith("other") ? otherName : (lastAirline?.name ?? ""),
    fromLabel: shortName(lastInput!.from as Airport),
    toLabel: shortName(lastInput!.to as Airport),
    today,
  };
}

let currentLetter: Letter | undefined;
function showLetter(letter: Letter) {
  currentLetter = letter;
  const out = $<HTMLTextAreaElement>("letter-text");
  out.value = letter.body;
  $("letter-result").hidden = false;
  const link = $<HTMLAnchorElement>("airline-link");
  if (lastAirline?.claimUrl) {
    link.href = lastAirline.claimUrl;
    link.textContent = `Ouvrir le formulaire ${lastAirline.name}`;
    link.hidden = false;
  } else link.hidden = true;
}

$("letter-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!lastInput || !lastResult) return;
  const d = details();
  const err = $("letter-error");
  if (typeof d === "string") {
    err.textContent = d;
    err.hidden = false;
    return;
  }
  err.hidden = true;
  const lang = radio("lang") === "en" ? "en" : "fr";
  // The claim counts the passengers named in the letter.
  const input = { ...lastInput, passengers: d.passengers.length };
  showLetter(claimLetter(input, assess(input), d, lang));
  renderSteps();
  $("letter-result").scrollIntoView({ behavior: "smooth", block: "start" });
});

function toast(text: string) {
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const out = $<HTMLTextAreaElement>("letter-text");
    out.select();
    document.execCommand("copy");
  }
  toast("Copié !");
}
$("copy-letter").addEventListener("click", () => copy($<HTMLTextAreaElement>("letter-text").value));
$("download-letter").addEventListener("click", () => {
  const blob = new Blob([$<HTMLTextAreaElement>("letter-text").value], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `reclamation-${(currentLetter?.subject.match(/vol (\S+)/)?.[1] ?? "vol").toLowerCase()}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("print-letter").addEventListener("click", () => {
  $("print-area").textContent = $<HTMLTextAreaElement>("letter-text").value;
  window.print();
});

// ---------- Next steps ----------
function renderSteps() {
  if (!lastInput) return;
  const reply = addMonths(today, 2);
  const fromFrance = lastInput.from.country === "FR";
  const items = [
    `<li><h3>Envoie ta réclamation aujourd'hui</h3><p>${lastAirline?.claimUrl ? `Colle la lettre dans le <a href="${esc(lastAirline.claimUrl)}" target="_blank" rel="noopener">formulaire ${esc(ofName(lastAirline.name))}</a>, ou envoie-la` : "Envoie-la"} en recommandé avec accusé de réception au service clients. Joins ta carte d'embarquement, ta réservation et tes factures de frais. Garde une copie de tout.</p></li>`,
    `<li><h3>Attends la réponse, 2 mois au plus</h3><p>Jusqu'au <span class="date-chip">${longDate(reply, "fr")}</span>. Si on te propose un bon d'achat, refuse et redemande un virement.</p></li>`,
    `<li><h3>Pas de réponse ou un refus ? Mets en demeure</h3><p>Un dernier courrier qui donne 15 jours à la compagnie pour payer.</p><p><button class="btn small" type="button" id="show-notice">Préparer la mise en demeure</button></p></li>`,
    `<li><h3>Saisis le médiateur, gratuitement</h3><p>Le <a href="${LINKS.mtv}" target="_blank" rel="noopener">Médiateur Tourisme et Voyage</a>, dans l'année qui suit ta réclamation, si la compagnie est adhérente. Depuis le 7 février 2026, la médiation est obligatoire avant d'aller au tribunal.${fromFrance ? ` Ton vol partait de France : signale-le aussi à la <a href="${LINKS.dgac}" target="_blank" rel="noopener">DGAC</a>, qui contrôle les compagnies mais n'indemnise pas.` : ""}</p></li>`,
    `<li><h3>En dernier recours, le tribunal</h3><p>Le tribunal judiciaire, sans avocat obligatoire en dessous de 10 000 €. Contre une compagnie d'un autre pays de l'UE, la <a href="${LINKS.smallClaims}" target="_blank" rel="noopener">procédure européenne de règlement des petits litiges</a> se fait par formulaire.</p></li>`,
  ];
  $("steps-list").innerHTML = items.join("");
  $("etapes").hidden = false;
  $<HTMLInputElement>("claim-date").value = today;
  $("show-notice").addEventListener("click", () => {
    $("notice-block").hidden = false;
    $("claim-date").focus();
  });
}

$("make-notice").addEventListener("click", () => {
  if (!lastInput) return;
  const d = details();
  if (typeof d === "string") {
    toast(d);
    return;
  }
  const claimDate = $<HTMLInputElement>("claim-date").value || today;
  const input = { ...lastInput, passengers: d.passengers.length };
  showLetter(formalNotice(input, assess(input), d, claimDate));
  $("letter-result").scrollIntoView({ behavior: "smooth", block: "start" });
  toast("Mise en demeure prête");
});

// ---------- Support and sharing ----------
const shareText = "Vol retardé ou annulé ? La compagnie te doit peut-être jusqu'à 600 €. Calcule et réclame toi-même, sans commission :";
if (TIP_URL) {
  const tip = $<HTMLAnchorElement>("tip-btn");
  tip.href = TIP_URL;
  tip.hidden = false;
  $("support-text").textContent =
    "Réclame ton vol est gratuit et open source. Les agences gardent jusqu'à 35 % de l'indemnité ; ici tu gardes tout. Si l'outil t'a fait gagner de l'argent, laisse le pourboire que tu veux.";
}
$<HTMLAnchorElement>("wa-btn").href = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${SITE_URL}`)}`;
$("share-btn").addEventListener("click", async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: "Réclame ton vol", text: shareText, url: SITE_URL });
    } catch {
      /* cancelled */
    }
  } else copy(`${shareText} ${SITE_URL}`);
});

document.addEventListener("click", (e) => {
  const a = (e.target as HTMLElement).closest("#to-letter");
  if (a) {
    e.preventDefault();
    $("lettre").scrollIntoView({ behavior: "smooth", block: "start" });
    $("names").focus({ preventScroll: true });
  }
});
