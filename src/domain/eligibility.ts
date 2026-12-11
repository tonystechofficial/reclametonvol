// Compensation rules of Regulation (EC) No 261/2004 (EU261) and its retained
// UK version (UK261), as interpreted by the Court of Justice of the EU:
// - Sturgeon (C-402/07 and C-432/07) and Nelson (C-581/10): an arrival delay of
//   3 hours or more gives the same compensation as a cancellation; on flights
//   over 3,500 km the airline may halve it while the delay is under 4 hours.
// - Bossen (C-559/16): the distance is the great circle between the departure
//   airport and the final destination.
// - Wallentin-Hermann (C-549/07): technical problems are not extraordinary.
// - Airhelp v SAS (C-28/20): a strike by the airline's own staff is not
//   extraordinary.
// - Cour de cassation, 12 Oct 2016: Paris to La Réunion is an intra-EU flight
//   (outermost region), so 400 € and not 600 €.

export type Region = "EU" | "UK" | "OTHER";
export interface Place {
  iata: string;
  country: string;
  lat: number;
  lon: number;
}
export type Disruption = "delay" | "cancellation" | "denied_boarding";
export type Cause =
  | "unknown"
  | "technical"
  | "airline_strike"
  | "crew"
  | "operational"
  | "knock_on"
  | "weather"
  | "atc"
  | "external_strike"
  | "security"
  | "bird_strike"
  | "passenger";
export interface ClaimInput {
  from: Place;
  /** Final destination of the booking (not the connection). */
  to: Place;
  /** Licence of the airline that operated the flight. */
  carrier: Region;
  disruption: Disruption;
  /** Scheduled departure date, YYYY-MM-DD. */
  flightDate: string;
  /** YYYY-MM-DD. */
  today: string;
  passengers: number;
  cause?: Cause;
  /**
   * Delay: arrival delay at the final destination, in minutes.
   * Cancellation or denied boarding: arrival delay of the replacement flight.
   */
  arrivalDelayMinutes?: number;
  rerouted?: boolean;
  /** Cancellation: days between the notice and the scheduled departure. */
  noticeDays?: number;
  /** Cancellation: how much earlier than planned the replacement left. */
  rerouteDepartedEarlyMinutes?: number;
  volunteered?: boolean;
  boardingReason?: "overbooking" | "passenger_fault";
}
export type Verdict = "eligible" | "likely" | "unlikely" | "not_eligible";
export type Regime = "EU261" | "UK261";
export type Band = "A" | "B" | "C";
export type ReasonCode =
  | "not_covered"
  | "future_flight"
  | "covered_departure_eu"
  | "covered_eu_carrier_arrival"
  | "covered_departure_uk"
  | "covered_carrier_arrival_uk"
  | "delay_3h_plus"
  | "delay_under_3h"
  | "notified_14_days"
  | "rerouted_within_limits"
  | "cancelled_late_notice"
  | "denied_boarding"
  | "volunteered"
  | "passenger_fault"
  | "cause_not_extraordinary"
  | "cause_unknown"
  | "cause_knock_on"
  | "cause_extraordinary"
  | "reduced_reroute"
  | "reduced_long_haul_delay";
export type WarningCode = "maybe_time_barred" | "over_one_year" | "near_threshold" | "third_country_benefits" | "new_regulation";
export interface ClaimResult {
  regime: Regime | null;
  alsoCoveredBy?: Regime;
  distanceKm: number;
  band: Band;
  verdict: Verdict;
  currency: "EUR" | "GBP";
  /** Per passenger, before any reduction. */
  fullAmount: number;
  /** Per passenger, after reduction; 0 when not eligible. */
  amountPerPassenger: number;
  total: number;
  reduced: boolean;
  reasons: ReasonCode[];
  warnings: WarningCode[];
}

const EU_COUNTRIES = new Set([
  // EU member states
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // French outermost regions (Canaries, Azores and Madeira are listed as ES and PT)
  "GP", "MQ", "GF", "RE", "YT", "MF",
  // EEA states and Switzerland apply the regulation
  "IS", "NO", "LI", "CH",
]);
// Airports in a listed country but outside the territory where the regulation applies.
const OUTSIDE_TERRITORY = new Set([
  "LYR", // Svalbard, outside the EEA agreement
  "ECN", // Ercan, northern Cyprus, where EU law is suspended
]);

export function regionOf(p: Place): Region {
  if (OUTSIDE_TERRITORY.has(p.iata)) return "OTHER";
  if (p.country === "GB") return "UK";
  return EU_COUNTRIES.has(p.country) ? "EU" : "OTHER";
}

const EARTH_RADIUS_KM = 6371;
export function distanceKm(a: Place, b: Place): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

const AMOUNTS: Record<Regime, Record<Band, number>> = {
  EU261: { A: 250, B: 400, C: 600 },
  UK261: { A: 220, B: 350, C: 520 },
};
// Article 7(2): the airline may halve the amount when the replacement arrives
// no later than this after the original scheduled arrival.
const REDUCTION_LIMIT_MIN: Record<Band, number> = { A: 120, B: 180, C: 240 };
const NOT_EXTRAORDINARY = new Set<Cause>(["technical", "airline_strike", "crew", "operational"]);
const EXTRAORDINARY = new Set<Cause>(["weather", "atc", "external_strike", "security", "bird_strike", "passenger"]);

const NEW_REGULATION_FROM = "2027-10-23";

function bandFor(km: number, intra: boolean): Band {
  if (km <= 1500) return "A";
  if (intra || km <= 3500) return "B";
  return "C";
}

function yearsBefore(date: string, years: number): string {
  const y = Number(date.slice(0, 4)) - years;
  return `${String(y).padStart(4, "0")}${date.slice(4)}`;
}

export function assess(input: ClaimInput): ClaimResult {
  const dep = regionOf(input.from);
  const arr = regionOf(input.to);
  const euApplies = dep === "EU" || (arr === "EU" && input.carrier === "EU");
  const ukApplies = dep === "UK" || (arr === "UK" && (input.carrier === "UK" || input.carrier === "EU"));
  const regime: Regime | null = euApplies ? "EU261" : ukApplies ? "UK261" : null;

  const km = distanceKm(input.from, input.to);
  const intra = regime === "UK261" ? dep === "UK" && arr === "UK" : dep === "EU" && arr === "EU";
  const band = bandFor(km, intra);
  const reasons: ReasonCode[] = [];
  const warnings: WarningCode[] = [];

  if (regime === "EU261") reasons.push(dep === "EU" ? "covered_departure_eu" : "covered_eu_carrier_arrival");
  if (regime === "UK261") reasons.push(dep === "UK" ? "covered_departure_uk" : "covered_carrier_arrival_uk");
  if (regime && reasons.includes(regime === "EU261" ? "covered_eu_carrier_arrival" : "covered_carrier_arrival_uk")) {
    warnings.push("third_country_benefits");
  }
  if (Math.abs(km - 1500) <= 25 || Math.abs(km - 3500) <= 25) warnings.push("near_threshold");
  if (input.flightDate < yearsBefore(input.today, 5)) warnings.push("maybe_time_barred");
  // The Médiation Tourisme et Voyage only takes claims sent to the airline within
  // 12 months of the flight, and mediation is mandatory before court since 7 Feb 2026.
  if (input.flightDate < yearsBefore(input.today, 1)) warnings.push("over_one_year");
  // Regulation (EU) 2026/2202 applies from 23 October 2027 (new 9-month claim deadline).
  if (input.flightDate >= NEW_REGULATION_FROM) warnings.push("new_regulation");

  const currency = regime === "UK261" ? "GBP" : "EUR";
  const fullAmount = regime ? AMOUNTS[regime][band] : 0;
  const result = (verdict: Verdict, reduced = false): ClaimResult => {
    const per = verdict === "not_eligible" ? 0 : reduced ? fullAmount / 2 : fullAmount;
    return {
      regime,
      // A flight leaving the UK on an EU airline falls under both texts.
      ...(regime === "EU261" && dep === "UK" ? { alsoCoveredBy: "UK261" as const } : {}),
      distanceKm: Math.round(km),
      band,
      verdict,
      currency,
      fullAmount,
      amountPerPassenger: per,
      total: per * Math.max(1, input.passengers),
      reduced: verdict !== "not_eligible" && reduced,
      reasons,
      warnings,
    };
  };

  if (input.flightDate > input.today) {
    reasons.push("future_flight");
    return result("not_eligible");
  }
  if (!regime) {
    reasons.push("not_covered");
    return result("not_eligible");
  }

  const arrivalDelay = input.arrivalDelayMinutes ?? 0;
  const reroutedInTime = !!input.rerouted && arrivalDelay <= REDUCTION_LIMIT_MIN[band];
  let reduced = false;

  if (input.disruption === "denied_boarding") {
    if (input.volunteered) {
      reasons.push("volunteered");
      return result("not_eligible");
    }
    if (input.boardingReason === "passenger_fault") {
      reasons.push("passenger_fault");
      return result("not_eligible");
    }
    reasons.push("denied_boarding");
    if (reroutedInTime) reasons.push("reduced_reroute");
    return result("eligible", reroutedInTime);
  }

  if (input.disruption === "delay") {
    if (arrivalDelay < 180) {
      reasons.push("delay_under_3h");
      return result("not_eligible");
    }
    reasons.push("delay_3h_plus");
    if (band === "C" && arrivalDelay < 240) {
      reasons.push("reduced_long_haul_delay");
      reduced = true;
    }
  } else {
    const notice = input.noticeDays ?? 0;
    const early = input.rerouteDepartedEarlyMinutes ?? 0;
    if (notice >= 14) {
      reasons.push("notified_14_days");
      return result("not_eligible");
    }
    const withinLimits =
      !!input.rerouted &&
      (notice >= 7 ? early <= 120 && arrivalDelay < 240 : early <= 60 && arrivalDelay < 120);
    if (withinLimits) {
      reasons.push("rerouted_within_limits");
      return result("not_eligible");
    }
    reasons.push("cancelled_late_notice");
    if (reroutedInTime) {
      reasons.push("reduced_reroute");
      reduced = true;
    }
  }

  const cause = input.cause ?? "unknown";
  if (NOT_EXTRAORDINARY.has(cause)) {
    reasons.push("cause_not_extraordinary");
    return result("eligible", reduced);
  }
  if (EXTRAORDINARY.has(cause)) {
    reasons.push("cause_extraordinary");
    return result("unlikely", reduced);
  }
  reasons.push(cause === "knock_on" ? "cause_knock_on" : "cause_unknown");
  return result("likely", reduced);
}
