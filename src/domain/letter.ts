import type { Cause, ClaimInput, ClaimResult } from "./eligibility";

export interface LetterDetails {
  passengers: string[];
  address?: string;
  email?: string;
  bookingRef: string;
  flightNumber: string;
  airlineName: string;
  fromLabel: string;
  toLabel: string;
  iban?: string;
  today: string;
}
export interface Letter {
  subject: string;
  body: string;
}
type Lang = "fr" | "en";

const NBSP = String.fromCharCode(160);
const MONTHS: Record<Lang, string[]> = {
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** « de » before a name, elided before a vowel: « d'Air France », « de Ryanair ». */
export function ofName(name: string): string {
  return /^[aeiouyàâäéèêëîïôöùûü]/i.test(name) ? `d'${name}` : `de ${name}`;
}

/** Whole number with French thousands separator (non-breaking space): 9 370. */
function frNumber(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

export function longDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  const day = lang === "fr" && d === 1 ? "1er" : String(d);
  return `${day} ${MONTHS[lang][m - 1]} ${y}`;
}

export function money(n: number, currency: "EUR" | "GBP", lang: Lang): string {
  const num = new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 2 }).format(n);
  const sign = currency === "EUR" ? "€" : "£";
  return lang === "fr" ? `${num}${NBSP}${sign}` : `${sign}${num}`;
}

function duration(minutes: number, lang: Lang): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (lang === "fr") return `${h}${NBSP}h${NBSP}${String(m).padStart(2, "0")}`;
  return `${h} hour${h > 1 ? "s" : ""}${m ? ` ${m} minute${m > 1 ? "s" : ""}` : ""}`;
}

export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

const CAUSE_TEXT: Partial<Record<Cause, { fr: string; en: string; caseLaw: string }>> = {
  technical: { fr: "un problème technique", en: "a technical problem", caseLaw: "Wallentin-Hermann, C-549/07" },
  airline_strike: { fr: "une grève du personnel de la compagnie", en: "a strike by the airline's own staff", caseLaw: "Airhelp c. SAS, C-28/20" },
  crew: { fr: "l'indisponibilité de l'équipage", en: "crew unavailability", caseLaw: "Krüsemann, C-195/17" },
  operational: { fr: "des raisons opérationnelles", en: "operational reasons", caseLaw: "Wallentin-Hermann, C-549/07" },
};

function regulation(result: ClaimResult, lang: Lang): string {
  if (lang === "fr") {
    return result.regime === "UK261"
      ? "règlement (CE) n° 261/2004 tel que maintenu dans le droit britannique (UK261)"
      : "règlement (CE) n° 261/2004";
  }
  return result.regime === "UK261"
    ? "Regulation (EC) No 261/2004 as it forms part of UK law (UK261)"
    : "Regulation (EC) No 261/2004";
}

function articles(input: ClaimInput): string {
  if (input.disruption === "delay") return "6 et 7";
  if (input.disruption === "cancellation") return "5 et 7";
  return "4 et 7";
}

function header(d: LetterDetails, lang: Lang): string {
  const lines = [d.passengers.join(", "), d.address, d.email].filter(Boolean);
  const to = lang === "fr" ? `À l'attention du service réclamations ${ofName(d.airlineName)}` : `To: ${d.airlineName}, customer claims department`;
  const date = lang === "fr" ? `Le ${longDate(d.today, "fr")}` : longDate(d.today, "en");
  return [...lines, "", to, date].join("\n");
}

function claimFr(input: ClaimInput, result: ClaimResult, d: LetterDetails): Letter {
  const plural = d.passengers.length > 1;
  const je = plural ? "nous" : "je";
  const date = longDate(input.flightDate, "fr");
  const subject = `Demande d'indemnisation – vol ${d.flightNumber} du ${date} – réservation ${d.bookingRef}`;
  const amount = money(result.amountPerPassenger, result.currency, "fr");
  const total = money(result.total, result.currency, "fr");
  const reg = regulation(result, "fr");
  const p: string[] = [];

  const trip = `le vol ${d.flightNumber} du ${date}, de ${d.fromLabel} à ${d.toLabel}, réservation ${d.bookingRef}`;
  if (input.disruption === "delay") {
    p.push(
      `${plural ? "Nous avons" : "J'ai"} voyagé sur ${trip}. Ce vol est arrivé à destination avec un retard de ${duration(input.arrivalDelayMinutes ?? 0, "fr")} par rapport à l'heure d'arrivée prévue.`,
    );
  } else if (input.disruption === "cancellation") {
    const n = input.noticeDays ?? 0;
    p.push(
      `${plural ? "Nous devions" : "Je devais"} voyager sur ${trip}. Ce vol a été annulé, et l'annulation ${plural ? "nous" : "m'"}${plural ? " a" : "a"} été annoncée ${n} jour${n > 1 ? "s" : ""} avant le départ prévu.`.replace("m' a", "m'a"),
    );
  } else {
    p.push(
      `${plural ? "Nous devions" : "Je devais"} voyager sur ${trip}. L'embarquement ${plural ? "nous a" : "m'a"} été refusé contre ${plural ? "notre" : "ma"} volonté, alors que la réservation était confirmée et que l'enregistrement avait été effectué dans les délais.`,
    );
  }

  const law =
    input.disruption === "delay"
      ? ` et de la jurisprudence de la Cour de justice de l'Union européenne (arrêts Sturgeon, C-402/07 et C-432/07, et Nelson, C-581/10), un retard de trois heures ou plus à l'arrivée ouvrant droit à la même indemnisation qu'une annulation`
      : "";
  const reduced = result.reduced ? ` (montant réduit de 50${NBSP}% en application de l'article 7, paragraphe 2)` : "";
  p.push(
    `En application des articles ${articles(input)} du ${reg}${law}, ${plural ? "nous avons" : "j'ai"} droit à une indemnisation forfaitaire de ${amount} par passager${reduced}, la distance du vol étant de ${frNumber(result.distanceKm)} km.`,
  );

  if (input.disruption !== "denied_boarding") {
    const c = input.cause ? CAUSE_TEXT[input.cause] : undefined;
    p.push(
      c
        ? `Le motif qui ${plural ? "nous" : "m'"}${plural ? " a" : "a"} été indiqué, ${c.fr}, ne constitue pas une circonstance extraordinaire au sens de l'article 5, paragraphe 3, du règlement (CJUE, ${c.caseLaw}).`.replace("m' a", "m'a")
        : `Si vous estimez que cette perturbation résulte de circonstances extraordinaires qui n'auraient pas pu être évitées même si toutes les mesures raisonnables avaient été prises, ${plural ? "nous vous remercions de nous " : "je vous remercie de m'"}en transmettre les justificatifs : la charge de la preuve vous incombe (article 5, paragraphe 3).`,
    );
  }

  const detail = plural ? ` (${d.passengers.length} passagers × ${amount})` : "";
  const bank = d.iban
    ? ` sur le compte suivant :\nIBAN : ${d.iban}\nTitulaire : ${d.passengers[0]}`
    : ` sur le compte dont ${plural ? "nous vous communiquerons" : "je vous communiquerai"} les coordonnées sur simple demande`;
  p.push(`${plural ? "Nous vous demandons" : "Je vous demande"} en conséquence de ${plural ? "nous" : "me"} verser la somme de ${total}${detail} dans un délai de 30 jours, par virement bancaire${bank}.`);
  p.push(
    `Conformément à l'article 7, paragraphe 3, du règlement, cette indemnité est due en numéraire : ${je === "nous" ? "nous n'acceptons" : "je n'accepte"} pas de bon d'achat ou d'avoir à la place.`,
  );
  p.push(
    `À défaut de réponse satisfaisante dans un délai de deux mois, ${plural ? "nous saisirons" : "je saisirai"} le médiateur de la consommation compétent, puis, si nécessaire, la juridiction compétente.`,
  );
  p.push(`${plural ? "Nous vous prions" : "Je vous prie"} d'agréer, Madame, Monsieur, l'expression de ${plural ? "nos" : "mes"} salutations distinguées.`);

  const attachments = "Pièces jointes : carte(s) d'embarquement, confirmation de réservation" +
    (input.disruption === "delay" ? ", tout élément prouvant l'heure d'arrivée réelle" : "");
  const body = [header(d, "fr"), "", `Objet : ${subject}`, "", "Madame, Monsieur,", "", p.join("\n\n"), "", d.passengers.join("\n"), "", attachments].join("\n");
  return { subject, body };
}

function claimEn(input: ClaimInput, result: ClaimResult, d: LetterDetails): Letter {
  const plural = d.passengers.length > 1;
  const we = plural ? "we" : "I";
  const date = longDate(input.flightDate, "en");
  const subject = `Compensation claim – flight ${d.flightNumber} of ${date} – booking ${d.bookingRef}`;
  const amount = money(result.amountPerPassenger, result.currency, "en");
  const total = money(result.total, result.currency, "en");
  const reg = regulation(result, "en");
  const p: string[] = [];
  const trip = `flight ${d.flightNumber} of ${date} from ${d.fromLabel} to ${d.toLabel}, booking reference ${d.bookingRef}`;
  const We = plural ? "We" : "I";

  if (input.disruption === "delay") {
    p.push(`${We} travelled on ${trip}. The flight reached its destination ${duration(input.arrivalDelayMinutes ?? 0, "en")} after the scheduled arrival time.`);
  } else if (input.disruption === "cancellation") {
    const n = input.noticeDays ?? 0;
    p.push(`${We} were booked on ${trip}. The flight was cancelled and ${we === "we" ? "we were" : "I was"} informed ${n} day${n === 1 ? "" : "s"} before the scheduled departure.`.replace("I were", "I was"));
  } else {
    p.push(`${We} were booked on ${trip}. Boarding was denied against ${plural ? "our" : "my"} will, although the booking was confirmed and check-in was completed on time.`.replace("I were", "I was"));
  }
  const law =
    input.disruption === "delay"
      ? ` and the case law of the Court of Justice of the European Union (Sturgeon, C-402/07 and C-432/07; Nelson, C-581/10), under which an arrival delay of three hours or more gives the same right to compensation as a cancellation`
      : "";
  const arts = articles(input).replace(" et ", " and ");
  const reduced = result.reduced ? " (reduced by 50% under Article 7(2))" : "";
  p.push(`Under Articles ${arts} of ${reg}${law}, ${we} ${plural ? "are" : "am"} entitled to fixed compensation of ${amount} per passenger${reduced}, the flight distance being ${result.distanceKm} km.`);

  if (input.disruption !== "denied_boarding") {
    const c = input.cause ? CAUSE_TEXT[input.cause] : undefined;
    p.push(
      c
        ? `The reason given, ${c.en}, is not an extraordinary circumstance within the meaning of Article 5(3) of the Regulation (CJEU, ${c.caseLaw}).`
        : `Should you consider that the disruption was caused by extraordinary circumstances which could not have been avoided even if all reasonable measures had been taken, please send me evidence of it: the burden of proof lies with you (Article 5(3)).`,
    );
  }
  const detail = plural ? ` (${d.passengers.length} passengers × ${amount})` : "";
  const bank = d.iban ? ` to the following account:\nIBAN: ${d.iban}\nAccount holder: ${d.passengers[0]}` : `; I will send the bank details on request`;
  p.push(`${We} therefore ask you to pay ${total}${detail} within 30 days by bank transfer${bank}.`);
  p.push(`Under Article 7(3), compensation is due in money; ${we === "we" ? "we do" : "I do"} not accept vouchers instead.`);
  p.push(`Failing a satisfactory reply within two months, ${we} will refer the matter to the competent alternative dispute resolution body or national enforcement body and, if necessary, to the courts.`);
  p.push("Yours faithfully,");
  const attachments = "Attachments: boarding pass(es), booking confirmation" + (input.disruption === "delay" ? ", any evidence of the actual arrival time" : "");
  const body = [header(d, "en"), "", `Subject: ${subject}`, "", "Dear Sir or Madam,", "", p.join("\n\n"), "", d.passengers.join("\n"), "", attachments].join("\n");
  return { subject, body };
}

export function claimLetter(input: ClaimInput, result: ClaimResult, d: LetterDetails, lang: Lang): Letter {
  return lang === "fr" ? claimFr(input, result, d) : claimEn(input, result, d);
}

export function formalNotice(input: ClaimInput, result: ClaimResult, d: LetterDetails, claimDate: string): Letter {
  const plural = d.passengers.length > 1;
  const date = longDate(input.flightDate, "fr");
  const subject = `Mise en demeure – vol ${d.flightNumber} du ${date} – réservation ${d.bookingRef}`;
  const what =
    input.disruption === "delay" ? "du retard" : input.disruption === "cancellation" ? "de l'annulation" : "du refus d'embarquement";
  const p = [
    `Par une réclamation du ${longDate(claimDate, "fr")}, ${plural ? "nous vous avons" : "je vous ai"} demandé le versement de l'indemnisation prévue par le ${regulation(result, "fr")} au titre ${what} du vol ${d.flightNumber} du ${date}, de ${d.fromLabel} à ${d.toLabel} (réservation ${d.bookingRef}). Cette demande n'a pas reçu de réponse satisfaisante à ce jour.`,
    `${plural ? "Nous vous mettons" : "Je vous mets"} en demeure de ${plural ? "nous" : "me"} verser la somme de ${money(result.total, result.currency, "fr")} dans un délai de 15 jours à compter de la réception du présent courrier, qui vaut mise en demeure au sens de l'article 1344 du Code civil.`,
    `À défaut, ${plural ? "nous saisirons" : "je saisirai"} le Médiateur Tourisme et Voyage, dont la saisine est un préalable obligatoire à toute action en justice depuis le 7 février 2026, puis la juridiction compétente, en demandant en outre les intérêts au taux légal et le remboursement des frais engagés.`,
    `${plural ? "Nous vous prions" : "Je vous prie"} d'agréer, Madame, Monsieur, l'expression de ${plural ? "nos" : "mes"} salutations distinguées.`,
  ];
  const body = [header(d, "fr"), "", `Objet : ${subject}`, "", "Madame, Monsieur,", "", p.join("\n\n"), "", d.passengers.join("\n")].join("\n");
  return { subject, body };
}
