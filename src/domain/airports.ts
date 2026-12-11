/** [iata, name, city, country, lat, lon, size] — see scripts/build-airports.ts */
export type AirportRow = [string, string, string, string, number, number, number];
export interface Airport {
  iata: string;
  name: string;
  city: string;
  country: string;
  countryName: string;
  lat: number;
  lon: number;
  /** 0 = large, 1 = medium, 2 = small */
  size: number;
  hay: string;
}

// French names of cities whose OurAirports name is in English or the local
// language, keyed by the normalized OurAirports city.
const CITY_FR: Record<string, string> = {
  london: "Londres",
  lisbon: "Lisbonne",
  barcelona: "Barcelone",
  seville: "Séville",
  sevilla: "Séville",
  venice: "Venise",
  brussels: "Bruxelles",
  geneva: "Genève",
  basel: "Bâle",
  frankfurt: "Francfort",
  "frankfurt am main": "Francfort",
  copenhagen: "Copenhague",
  warsaw: "Varsovie",
  vienna: "Vienne",
  athens: "Athènes",
  cairo: "Le Caire",
  algiers: "Alger",
  beijing: "Pékin",
  moscow: "Moscou",
  edinburgh: "Édimbourg",
  krakow: "Cracovie",
  "palma de mallorca": "Palma de Majorque",
  "cape town": "Le Cap",
  "mexico city": "Mexico",
  "ho chi minh city": "Hô Chi Minh-Ville",
  "saint petersburg": "Saint-Pétersbourg",
  bucharest: "Bucarest",
  thessaloniki: "Salonique",
  marrakesh: "Marrakech",
  montreal: "Montréal",
};
// Display name and search words for airports whose city field is a suburb.
const IATA_FR: Record<string, { label?: string; words: string }> = {
  RUN: { label: "Saint-Denis (La Réunion)", words: "saint denis reunion" },
  ZSE: { label: "Saint-Pierre (La Réunion)", words: "saint pierre reunion" },
  PTP: { label: "Pointe-à-Pitre", words: "pointe a pitre guadeloupe" },
  FDF: { label: "Fort-de-France", words: "fort de france martinique" },
  CAY: { label: "Cayenne", words: "cayenne guyane" },
  DZA: { label: "Mayotte", words: "mayotte dzaoudzi" },
  SFG: { label: "Saint-Martin", words: "saint martin grand case" },
  MRS: { label: "Marseille", words: "marseille" },
  NCE: { label: "Nice", words: "nice" },
  LYS: { label: "Lyon", words: "lyon" },
  BSL: { label: "Bâle-Mulhouse", words: "bale mulhouse" },
  MLH: { label: "Bâle-Mulhouse", words: "bale mulhouse" },
};

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** City shown to people: French name, without the suburb details. */
export function cityLabel(a: Pick<Airport, "iata" | "city" | "name">): string {
  const special = IATA_FR[a.iata]?.label;
  if (special) return special;
  const city = a.city.split(/[,(]/)[0].trim();
  return CITY_FR[normalize(city)] ?? (city || a.name);
}

export function prepareAirports(rows: AirportRow[], countryName: (cc: string) => string): Airport[] {
  return rows.map(([iata, name, city, country, lat, lon, size]) => {
    const c = normalize(city);
    const alias = Object.entries(CITY_FR)
      .filter(([en]) => c === en || c.startsWith(en + " "))
      .map(([, fr]) => normalize(fr));
    const cn = countryName(country);
    const hay = ` ${[iata.toLowerCase(), c, normalize(name), normalize(cn), ...alias, IATA_FR[iata]?.words ?? ""].join(" ")} `;
    return { iata, name, city, country, countryName: cn, lat, lon, size, hay };
  });
}

export function searchAirports(list: Airport[], query: string, limit = 8): Airport[] {
  const q = normalize(query);
  if (!q) return [];
  const scored: { a: Airport; s: number }[] = [];
  for (const a of list) {
    let s: number;
    if (a.iata.toLowerCase() === q) s = 0;
    else if (a.hay.startsWith(` ${a.iata.toLowerCase()} ${q}`)) s = 1; // city starts with the query
    else if (a.hay.includes(` ${q}`)) s = 2; // a word starts with the query
    else if (a.hay.includes(q)) s = 3;
    else continue;
    scored.push({ a, s });
  }
  scored.sort((x, y) => x.s - y.s || x.a.size - y.a.size || x.a.iata.localeCompare(y.a.iata));
  return scored.slice(0, limit).map((x) => x.a);
}
