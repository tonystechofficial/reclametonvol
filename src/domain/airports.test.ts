import { describe, expect, it } from "vitest";
import { cityLabel, normalize, prepareAirports, searchAirports, type AirportRow } from "./airports";

const rows: AirportRow[] = [
  ["CDG", "Charles de Gaulle International Airport", "Paris (Roissy-en-France, Val-d'Oise)", "FR", 49.009, 2.554, 0],
  ["ORY", "Paris-Orly Airport", "Paris (Orly, Val-de-Marne)", "FR", 48.729, 2.359, 0],
  ["BVA", "Beauvais-Tillé airport", "Beauvais", "FR", 49.454, 2.113, 0],
  ["BOD", "Bordeaux–Mérignac Airport", "Bordeaux", "FR", 44.829, -0.715, 0],
  ["LHR", "London Heathrow Airport", "London", "GB", 51.471, -0.46, 0],
  ["RUN", "Roland Garros Airport", "Sainte-Marie", "RE", -20.89, 55.519, 0],
  ["PTP", "Maryse Condé International Airport", "Pointe-à-Pitre", "GP", 16.265, -61.533, 0],
  ["XCR", "Châlons Vatry Airport", "Paris", "FR", 48.776, 4.206, 1],
];
const countries: Record<string, string> = { FR: "France", GB: "Royaume-Uni", RE: "La Réunion", GP: "Guadeloupe" };
const list = prepareAirports(rows, (cc) => countries[cc] ?? cc);
const codes = (q: string) => searchAirports(list, q).map((a) => a.iata);

describe("normalize", () => {
  it("drops accents, case and punctuation", () => {
    expect(normalize("Pointe-à-Pitre")).toBe("pointe a pitre");
    expect(normalize("  Bordeaux–Mérignac ")).toBe("bordeaux merignac");
  });
});

describe("searchAirports", () => {
  it("puts an exact IATA code first", () => {
    expect(codes("bva")[0]).toBe("BVA");
  });
  it("finds a city, large airports first", () => {
    expect(codes("paris").slice(0, 3)).toEqual(["CDG", "ORY", "XCR"]);
  });
  it("understands French city names", () => {
    expect(codes("londres")).toContain("LHR");
  });
  it("finds an airport by its territory", () => {
    expect(codes("réunion")).toContain("RUN");
    expect(codes("guadeloupe")).toContain("PTP");
  });
  it("ignores accents and hyphens in the query", () => {
    expect(codes("pointe a pitre")[0]).toBe("PTP");
  });
  it("returns nothing for an empty query", () => {
    expect(codes(" ")).toEqual([]);
  });
});

describe("cityLabel", () => {
  const byCode = (iata: string) => list.find((a) => a.iata === iata)!;
  it("keeps the city and drops the suburb details", () => {
    expect(cityLabel(byCode("CDG"))).toBe("Paris");
  });
  it("writes foreign cities in French", () => {
    expect(cityLabel(byCode("LHR"))).toBe("Londres");
  });
  it("names overseas airports by the city people know", () => {
    expect(cityLabel(byCode("RUN"))).toBe("Saint-Denis (La Réunion)");
  });
});
