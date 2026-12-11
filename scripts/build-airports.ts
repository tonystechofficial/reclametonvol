// Builds public/airports.json from the OurAirports open data (public domain):
// https://ourairports.com/data/ — download airports.csv, then:
//   bun scripts/build-airports.ts path/to/airports.csv
// Keeps airports with an IATA code and scheduled passenger service.
// Row format: [iata, name, city, country (ISO 3166-1 alpha-2), lat, lon, size]
// size: 0 = large, 1 = medium, 2 = small (used to rank search results).

import { readFileSync, writeFileSync } from "node:fs";

const input = process.argv[2];
if (!input) {
  console.error("usage: bun scripts/build-airports.ts airports.csv");
  process.exit(1);
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const [header, ...rows] = parseCsv(readFileSync(input, "utf8"));
const col = (name: string) => {
  const i = header.indexOf(name);
  if (i < 0) throw new Error(`missing column ${name}`);
  return i;
};
const c = {
  type: col("type"),
  name: col("name"),
  lat: col("latitude_deg"),
  lon: col("longitude_deg"),
  country: col("iso_country"),
  city: col("municipality"),
  scheduled: col("scheduled_service"),
  iata: col("iata_code"),
};
const sizes: Record<string, number> = { large_airport: 0, medium_airport: 1, small_airport: 2 };

const seen = new Set<string>();
const out: [string, string, string, string, number, number, number][] = [];
for (const r of rows) {
  const iata = (r[c.iata] ?? "").trim().toUpperCase();
  const size = sizes[r[c.type]];
  if (!/^[A-Z]{3}$/.test(iata) || size === undefined || r[c.scheduled] !== "yes") continue;
  if (seen.has(iata)) continue;
  seen.add(iata);
  out.push([
    iata,
    r[c.name].trim(),
    (r[c.city] ?? "").trim(),
    r[c.country].trim(),
    Math.round(Number(r[c.lat]) * 1000) / 1000,
    Math.round(Number(r[c.lon]) * 1000) / 1000,
    size,
  ]);
}
out.sort((a, b) => a[6] - b[6] || a[0].localeCompare(b[0]));
writeFileSync("public/airports.json", JSON.stringify(out));
console.log(`${out.length} airports written to public/airports.json`);
