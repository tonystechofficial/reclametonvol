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

// French names of cities whose OurAirports name is in English or the local language.
const CITY_ALIASES: Record<string, string> = {
  london: "londres",
  lisbon: "lisbonne",
  barcelona: "barcelone",
  seville: "seville",
  sevilla: "seville",
  venice: "venise",
  brussels: "bruxelles",
  geneva: "geneve",
  basel: "bale",
  munich: "munich",
  frankfurt: "francfort",
  copenhagen: "copenhague",
  warsaw: "varsovie",
  vienna: "vienne",
  athens: "athenes",
  cairo: "le caire",
  algiers: "alger",
  beijing: "pekin",
  moscow: "moscou",
  edinburgh: "edimbourg",
  krakow: "cracovie",
  rome: "rome",
  naples: "naples",
  florence: "florence",
  milan: "milan",
  turin: "turin",
  "palma de mallorca": "palma de majorque",
  tenerife: "tenerife",
  "cape town": "le cap",
  "new york": "new york",
  montreal: "montreal",
  "mexico city": "mexico",
  "ho chi minh city": "saigon",
  "saint petersburg": "saint petersbourg",
  bucharest: "bucarest",
  "the hague": "la haye",
  thessaloniki: "salonique",
  istanbul: "istanbul",
  "tel aviv": "tel aviv",
  dubai: "dubai",
  marrakesh: "marrakech",
};
// Names people type for airports whose city field is a suburb.
const IATA_ALIASES: Record<string, string> = {
  RUN: "saint denis reunion",
  ZSE: "saint pierre reunion",
  PTP: "pointe a pitre guadeloupe",
  FDF: "fort de france martinique",
  CAY: "cayenne guyane",
  DZA: "mayotte dzaoudzi",
  SFG: "saint martin grand case",
  MRS: "marseille",
  NCE: "nice",
  LYS: "lyon",
  BSL: "bale mulhouse",
  MLH: "bale mulhouse",
};

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function prepareAirports(rows: AirportRow[], countryName: (cc: string) => string): Airport[] {
  return rows.map(([iata, name, city, country, lat, lon, size]) => {
    const c = normalize(city);
    const alias = Object.entries(CITY_ALIASES)
      .filter(([en]) => c === en || c.startsWith(en + " "))
      .map(([, fr]) => fr);
    const cn = countryName(country);
    const hay = ` ${[iata.toLowerCase(), c, normalize(name), normalize(cn), ...alias, IATA_ALIASES[iata] ?? ""].join(" ")} `;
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
