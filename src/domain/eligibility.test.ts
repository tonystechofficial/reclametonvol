import { describe, expect, it } from "vitest";
import { assess, distanceKm, regionOf, type ClaimInput, type Place } from "./eligibility";

// Coordinates from OurAirports (public/airports.json).
const CDG: Place = { iata: "CDG", country: "FR", lat: 49.009, lon: 2.554 };
const ORY: Place = { iata: "ORY", country: "FR", lat: 48.729, lon: 2.359 };
const BOD: Place = { iata: "BOD", country: "FR", lat: 44.829, lon: -0.715 };
const RUN: Place = { iata: "RUN", country: "RE", lat: -20.89, lon: 55.519 };
const JFK: Place = { iata: "JFK", country: "US", lat: 40.639, lon: -73.779 };
const LHR: Place = { iata: "LHR", country: "GB", lat: 51.471, lon: -0.46 };

const base = (over: Partial<ClaimInput>): ClaimInput => ({
  from: BOD,
  to: ORY,
  carrier: "EU",
  disruption: "delay",
  flightDate: "2026-11-02",
  today: "2026-12-11",
  passengers: 1,
  cause: "technical",
  arrivalDelayMinutes: 200,
  ...over,
});

describe("distanceKm (great circle)", () => {
  it("measures Paris CDG to New York JFK at about 5,835 km", () => {
    expect(distanceKm(CDG, JFK)).toBeGreaterThan(5820);
    expect(distanceKm(CDG, JFK)).toBeLessThan(5850);
  });
  it("measures Bordeaux to Orly at about 500 km", () => {
    expect(distanceKm(BOD, ORY)).toBeGreaterThan(480);
    expect(distanceKm(BOD, ORY)).toBeLessThan(520);
  });
});

describe("regionOf", () => {
  it.each([
    ["FR", "CDG", "EU"],
    ["RE", "RUN", "EU"], // La Réunion, outermost region
    ["GP", "PTP", "EU"], // Guadeloupe
    ["MF", "SFG", "EU"], // Saint-Martin (French side)
    ["CH", "ZRH", "EU"], // Switzerland applies the regulation
    ["NO", "OSL", "EU"], // EEA
    ["IS", "KEF", "EU"], // EEA
    ["NO", "LYR", "OTHER"], // Svalbard: outside the EEA agreement
    ["PF", "PPT", "OTHER"], // French Polynesia: overseas country, not EU
    ["BL", "SBH", "OTHER"], // Saint-Barthélemy: not EU since 2012
    ["SX", "SXM", "OTHER"], // Sint Maarten
    ["GB", "LHR", "UK"],
    ["US", "JFK", "OTHER"],
  ])("%s %s is %s", (country, iata, region) => {
    expect(regionOf({ iata, country, lat: 0, lon: 0 })).toBe(region);
  });
});

describe("assess: delays", () => {
  it("pays 250 € per passenger for a 3h20 delay on a short EU flight", () => {
    const r = assess(base({ passengers: 2 }));
    expect(r.regime).toBe("EU261");
    expect(r.band).toBe("A");
    expect(r.verdict).toBe("eligible");
    expect(r.amountPerPassenger).toBe(250);
    expect(r.total).toBe(500);
    expect(r.currency).toBe("EUR");
    expect(r.reasons).toContain("delay_3h_plus");
  });

  it("pays nothing under 3 hours", () => {
    const r = assess(base({ arrivalDelayMinutes: 179 }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.amountPerPassenger).toBe(0);
    expect(r.reasons).toContain("delay_under_3h");
  });

  it("covers a flight leaving the EU on a non-EU airline, halved between 3 and 4 hours on long haul", () => {
    const r = assess(base({ from: CDG, to: JFK, carrier: "OTHER", arrivalDelayMinutes: 210 }));
    expect(r.regime).toBe("EU261");
    expect(r.band).toBe("C");
    expect(r.fullAmount).toBe(600);
    expect(r.amountPerPassenger).toBe(300);
    expect(r.reduced).toBe(true);
    expect(r.reasons).toContain("reduced_long_haul_delay");
  });

  it("pays the full 600 € on long haul from 4 hours", () => {
    const r = assess(base({ from: CDG, to: JFK, carrier: "OTHER", arrivalDelayMinutes: 240 }));
    expect(r.amountPerPassenger).toBe(600);
    expect(r.reduced).toBe(false);
  });

  it("does not cover a flight into the EU on a non-EU airline", () => {
    const r = assess(base({ from: JFK, to: CDG, carrier: "OTHER", arrivalDelayMinutes: 300 }));
    expect(r.regime).toBeNull();
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("not_covered");
  });

  it("covers a flight into the EU on an EU airline, with a warning about compensation received abroad", () => {
    const r = assess(base({ from: JFK, to: CDG, carrier: "EU", arrivalDelayMinutes: 300 }));
    expect(r.regime).toBe("EU261");
    expect(r.amountPerPassenger).toBe(600);
    expect(r.reasons).toContain("covered_eu_carrier_arrival");
    expect(r.warnings).toContain("third_country_benefits");
  });

  it("caps Paris to La Réunion at 400 €: intra-EU flight over 1,500 km, never halved for delay", () => {
    const r = assess(base({ from: ORY, to: RUN, arrivalDelayMinutes: 200 }));
    expect(r.band).toBe("B");
    expect(r.amountPerPassenger).toBe(400);
    expect(r.reduced).toBe(false);
  });
});

describe("assess: UK flights", () => {
  it("applies UK261 in pounds for London to Paris on a UK airline", () => {
    const r = assess(base({ from: LHR, to: CDG, carrier: "UK" }));
    expect(r.regime).toBe("UK261");
    expect(r.currency).toBe("GBP");
    expect(r.amountPerPassenger).toBe(220);
  });

  it("applies EU261 for Paris to London on any airline", () => {
    const r = assess(base({ from: CDG, to: LHR, carrier: "UK" }));
    expect(r.regime).toBe("EU261");
    expect(r.amountPerPassenger).toBe(250);
  });

  it("notes the UK261 alternative for London to Paris on an EU airline", () => {
    const r = assess(base({ from: LHR, to: CDG, carrier: "EU" }));
    expect(r.regime).toBe("EU261");
    expect(r.alsoCoveredBy).toBe("UK261");
  });

  it("does not announce UK261 for Paris to London: EU261 covers the departure", () => {
    const r = assess(base({ from: CDG, to: LHR, carrier: "UK" }));
    expect(r.alsoCoveredBy).toBeUndefined();
  });

  it("halves UK261 long haul between 3 and 4 hours", () => {
    const r = assess(base({ from: LHR, to: JFK, carrier: "UK", arrivalDelayMinutes: 200 }));
    expect(r.regime).toBe("UK261");
    expect(r.fullAmount).toBe(520);
    expect(r.amountPerPassenger).toBe(260);
  });
});

describe("assess: cancellations", () => {
  const cancel = (over: Partial<ClaimInput>) =>
    base({ disruption: "cancellation", arrivalDelayMinutes: undefined, ...over });

  it("pays nothing when told 14 days or more before departure", () => {
    const r = assess(cancel({ noticeDays: 14 }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("notified_14_days");
  });

  it("pays nothing when told 7 to 13 days before and rerouted within the limits", () => {
    const r = assess(cancel({ noticeDays: 10, rerouted: true, rerouteDepartedEarlyMinutes: 0, arrivalDelayMinutes: 180 }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("rerouted_within_limits");
  });

  it("pays in full when told 7 to 13 days before but arriving 4 hours late or more", () => {
    const r = assess(cancel({ noticeDays: 10, rerouted: true, arrivalDelayMinutes: 300 }));
    expect(r.verdict).toBe("eligible");
    expect(r.amountPerPassenger).toBe(250);
    expect(r.reasons).toContain("cancelled_late_notice");
  });

  it("pays in full when told under 7 days before with no replacement flight", () => {
    const r = assess(cancel({ noticeDays: 2, rerouted: false }));
    expect(r.amountPerPassenger).toBe(250);
  });

  it("pays nothing when told under 7 days before and rerouted 1 hour early at most, arriving under 2 hours late", () => {
    const r = assess(cancel({ noticeDays: 2, rerouted: true, rerouteDepartedEarlyMinutes: 30, arrivalDelayMinutes: 110 }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("rerouted_within_limits");
  });

  it("pays in full on a short flight when the replacement arrives more than 2 hours late", () => {
    const r = assess(cancel({ noticeDays: 2, rerouted: true, arrivalDelayMinutes: 150 }));
    expect(r.amountPerPassenger).toBe(250);
    expect(r.reduced).toBe(false);
  });

  it("halves long haul when the replacement arrives within 4 hours", () => {
    const r = assess(cancel({ from: CDG, to: JFK, carrier: "OTHER", noticeDays: 2, rerouted: true, arrivalDelayMinutes: 150 }));
    expect(r.amountPerPassenger).toBe(300);
    expect(r.reasons).toContain("reduced_reroute");
  });
});

describe("assess: denied boarding", () => {
  const denied = (over: Partial<ClaimInput>) =>
    base({ disruption: "denied_boarding", cause: undefined, arrivalDelayMinutes: undefined, ...over });

  it("pays nothing to a volunteer", () => {
    const r = assess(denied({ volunteered: true }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("volunteered");
  });

  it("pays nothing when boarding was refused for the passenger's own documents or behaviour", () => {
    const r = assess(denied({ boardingReason: "passenger_fault" }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("passenger_fault");
  });

  it("pays an overbooked passenger, halved when rerouted within 2 hours on a short flight", () => {
    const r = assess(denied({ boardingReason: "overbooking", rerouted: true, arrivalDelayMinutes: 60 }));
    expect(r.verdict).toBe("eligible");
    expect(r.amountPerPassenger).toBe(125);
    expect(r.reasons).toContain("denied_boarding");
  });
});

describe("assess: cause of the disruption", () => {
  it("rates a technical fault as eligible", () => {
    expect(assess(base({ cause: "technical" })).verdict).toBe("eligible");
  });
  it("rates a strike by the airline's own staff as eligible", () => {
    const r = assess(base({ cause: "airline_strike" }));
    expect(r.verdict).toBe("eligible");
    expect(r.reasons).toContain("cause_not_extraordinary");
  });
  it("rates an unknown cause as likely: the airline must prove extraordinary circumstances", () => {
    const r = assess(base({ cause: "unknown" }));
    expect(r.verdict).toBe("likely");
    expect(r.reasons).toContain("cause_unknown");
    expect(r.amountPerPassenger).toBe(250);
  });
  it("rates a knock-on delay as likely", () => {
    expect(assess(base({ cause: "knock_on" })).verdict).toBe("likely");
  });
  it.each(["weather", "atc", "external_strike", "security", "bird_strike", "passenger"] as const)(
    "rates %s as unlikely but still shows the amount",
    (cause) => {
      const r = assess(base({ cause }));
      expect(r.verdict).toBe("unlikely");
      expect(r.reasons).toContain("cause_extraordinary");
      expect(r.amountPerPassenger).toBe(250);
    },
  );
});

describe("assess: dates and thresholds", () => {
  it("refuses a flight in the future", () => {
    const r = assess(base({ flightDate: "2027-01-05" }));
    expect(r.verdict).toBe("not_eligible");
    expect(r.reasons).toContain("future_flight");
  });
  it("warns when the flight is more than 5 years old", () => {
    const r = assess(base({ flightDate: "2021-12-01" }));
    expect(r.warnings).toContain("maybe_time_barred");
  });
  it("does not warn for a recent flight", () => {
    expect(assess(base({})).warnings).not.toContain("maybe_time_barred");
    expect(assess(base({})).warnings).not.toContain("over_one_year");
  });
  it("warns after 12 months: the mediator only takes claims sent within a year of the flight", () => {
    expect(assess(base({ flightDate: "2025-12-10" })).warnings).toContain("over_one_year");
    expect(assess(base({ flightDate: "2025-12-11" })).warnings).not.toContain("over_one_year");
  });
  it("warns that Regulation (EU) 2026/2202 governs flights from 23 October 2027", () => {
    const r = assess(base({ flightDate: "2027-10-23", today: "2027-12-01" }));
    expect(r.warnings).toContain("new_regulation");
    expect(assess(base({ flightDate: "2027-10-22", today: "2027-12-01" })).warnings).not.toContain("new_regulation");
  });
  it("warns when the distance is within 25 km of a band limit", () => {
    const a: Place = { iata: "AAA", country: "FR", lat: 0, lon: 0 };
    // 13.5 degrees of longitude on the equator is about 1,501 km
    const b: Place = { iata: "BBB", country: "FR", lat: 0, lon: 13.5 };
    expect(assess(base({ from: a, to: b })).warnings).toContain("near_threshold");
  });
});
