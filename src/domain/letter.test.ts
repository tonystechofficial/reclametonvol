import { describe, expect, it } from "vitest";
import { assess, type ClaimInput, type Place } from "./eligibility";
import { addMonths, claimLetter, formalNotice, ofName, type LetterDetails } from "./letter";

const BOD: Place = { iata: "BOD", country: "FR", lat: 44.829, lon: -0.715 };
const ORY: Place = { iata: "ORY", country: "FR", lat: 48.729, lon: 2.359 };
const CDG: Place = { iata: "CDG", country: "FR", lat: 49.009, lon: 2.554 };
const RUN: Place = { iata: "RUN", country: "RE", lat: -20.887, lon: 55.51 };
const LHR: Place = { iata: "LHR", country: "GB", lat: 51.471, lon: -0.46 };

const input = (over: Partial<ClaimInput> = {}): ClaimInput => ({
  from: BOD,
  to: ORY,
  carrier: "EU",
  disruption: "delay",
  flightDate: "2026-11-02",
  today: "2026-12-11",
  passengers: 2,
  cause: "technical",
  arrivalDelayMinutes: 205,
  ...over,
});
const details: LetterDetails = {
  passengers: ["Marie Martin", "Paul Martin"],
  address: "12 rue des Fleurs, 33000 Bordeaux",
  email: "marie@example.org",
  bookingRef: "ABC123",
  flightNumber: "AF7621",
  airlineName: "Air France",
  fromLabel: "Bordeaux (BOD)",
  toLabel: "Paris-Orly (ORY)",
  today: "2026-12-11",
};
const flat = (s: string) => s.replace(/\s+/g, " ");

describe("claimLetter in French", () => {
  const i = input();
  const { subject, body } = claimLetter(i, assess(i), details, "fr");
  const text = flat(body);

  it("names the flight, the booking and the date in the subject", () => {
    expect(subject).toContain("AF7621");
    expect(subject).toContain("ABC123");
    expect(subject).toContain("2 novembre 2026");
  });
  it("states the delay, the regulation and the case law on delays", () => {
    expect(text).toContain("3 h 25");
    expect(text).toContain("règlement (CE) n° 261/2004");
    expect(text).toContain("C-402/07");
  });
  it("claims the total for every passenger", () => {
    expect(text).toContain("500 €");
    expect(text).toContain("2 passagers × 250 €");
    expect(text).toContain("Marie Martin");
    expect(text).toContain("Paul Martin");
  });
  it("says a technical problem is not an extraordinary circumstance", () => {
    expect(text).toContain("C-549/07");
  });
  it("refuses vouchers and leaves the bank details to fill in when no IBAN is given", () => {
    expect(text).toContain("article 7, paragraphe 3");
    expect(text).not.toContain("IBAN :");
  });
  it("adds the IBAN when given", () => {
    const withIban = claimLetter(i, assess(i), { ...details, iban: "FR76 0000 0000 0000" }, "fr");
    expect(flat(withIban.body)).toContain("IBAN : FR76 0000 0000 0000");
  });
});

describe("claimLetter for other disruptions", () => {
  it("cites article 5 for a cancellation and asks for proof when the cause is unknown", () => {
    const i = input({ disruption: "cancellation", noticeDays: 1, rerouted: false, cause: "unknown", arrivalDelayMinutes: undefined });
    const text = flat(claimLetter(i, assess(i), details, "fr").body);
    expect(text).toContain("articles 5 et 7");
    expect(text).toContain("1 jour avant");
    expect(text).toContain("charge de la preuve");
  });
  it("cites article 4 for denied boarding", () => {
    const i = input({ disruption: "denied_boarding", boardingReason: "overbooking", cause: undefined });
    const text = flat(claimLetter(i, assess(i), details, "fr").body);
    expect(text).toContain("articles 4 et 7");
    expect(text).toContain("refusé");
  });
  it("keeps the plural all through a letter for several passengers", () => {
    const i = input({ disruption: "cancellation", noticeDays: 1, cause: "unknown", arrivalDelayMinutes: undefined });
    const text = flat(claimLetter(i, assess(i), details, "fr").body);
    // Letter boundaries by hand: \b is ASCII-only and would split « même ».
    expect(text).not.toMatch(/(?<!\p{L})(je|j'|me|m'|mes)(?!\p{L})/iu);
  });
});

describe("claimLetter in English", () => {
  it("writes the EU261 claim in English with euro amounts", () => {
    const i = input({ passengers: 1 });
    const { subject, body } = claimLetter(i, assess(i), { ...details, passengers: ["Marie Martin"] }, "en");
    expect(subject).toContain("AF7621");
    expect(flat(body)).toContain("Regulation (EC) No 261/2004");
    expect(flat(body)).toContain("€250");
    expect(flat(body)).toContain("3 hours 25 minutes");
  });
  it("writes a UK261 claim in pounds", () => {
    const i = input({ from: LHR, to: CDG, carrier: "UK", passengers: 1 });
    const text = flat(claimLetter(i, assess(i), { ...details, passengers: ["Marie Martin"] }, "en").body);
    expect(text).toContain("UK law");
    expect(text).toContain("£220");
  });
});

describe("formalNotice", () => {
  it("is a French formal notice that names the first claim and the mediator", () => {
    const i = input();
    const text = flat(formalNotice(i, assess(i), details, "2026-10-01").body);
    expect(text).toContain("mise en demeure");
    expect(text).toContain("1er octobre 2026");
    expect(text).toContain("Médiateur Tourisme et Voyage");
    expect(text).toContain("500 €");
  });
});

describe("addMonths", () => {
  it("adds two months", () => {
    expect(addMonths("2026-12-11", 2)).toBe("2027-02-11");
  });
  it("clamps to the end of a shorter month", () => {
    expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
  });
});

describe("ofName", () => {
  it("elides « de » before a vowel, as in « d'Air France »", () => {
    expect(ofName("Air France")).toBe("d'Air France");
    expect(ofName("easyJet")).toBe("d'easyJet");
    expect(ofName("Iberia")).toBe("d'Iberia");
    expect(ofName("Émirats")).toBe("d'Émirats");
  });
  it("keeps « de » before a consonant", () => {
    expect(ofName("Ryanair")).toBe("de Ryanair");
    expect(ofName("Volotea")).toBe("de Volotea");
  });
});

describe("claimLetter wording", () => {
  it("addresses « d'Air France » and writes the distance with a thousands space", () => {
    const i = input({ from: CDG, to: RUN, arrivalDelayMinutes: 240 });
    const text = flat(claimLetter(i, assess(i), details, "fr").body);
    expect(text).toContain("service réclamations d'Air France");
    expect(text).not.toContain("de Air France");
    expect(text).toMatch(/distance du vol étant de 9 \d{3} km/);
  });
});
