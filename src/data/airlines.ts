import type { Region } from "../domain/eligibility";

export interface Airline {
  id: string;
  name: string;
  /** Country of the operating licence: EU (EU, EEA or Switzerland), UK or OTHER. */
  region: Region;
  /** The airline's own compensation claim page. */
  claimUrl?: string;
  /** Group with operating licences in several regions (EU and UK). */
  ukSubsidiary?: string;
}

// Licence region decides EU261 coverage only for flights arriving in the EU
// from outside; departures from the EU are covered whatever the airline.
// EU licences: Commission list of active operating licences (19 May 2026).
// Claim pages checked on 2026-12-11.
export const AIRLINES: Airline[] = [
  { id: "AF", name: "Air France", region: "EU", claimUrl: "https://wwws.airfrance.fr/claim" },
  { id: "KL", name: "KLM", region: "EU", claimUrl: "https://www.klm.fr/claim" },
  { id: "TO", name: "Transavia", region: "EU", claimUrl: "https://www.transavia.com/fr-FR/questions-frequemment-posees/contact/" },
  { id: "U2", name: "easyJet", region: "EU", claimUrl: "https://www.easyjet.com/claim/fr/eu261", ukSubsidiary: "easyJet UK" },
  // Ryanair's claim site did not answer on 2026-12-11: no link until it is checked again.
  { id: "FR", name: "Ryanair", region: "EU", ukSubsidiary: "Ryanair UK" },
  { id: "VY", name: "Vueling", region: "EU", claimUrl: "https://www.vueling.com/fr/service-client/assistants/compensation" },
  { id: "V7", name: "Volotea", region: "EU", claimUrl: "https://www.volotea.com/fr/contact/reclamation-refus-embarquement" },
  { id: "LH", name: "Lufthansa", region: "EU", claimUrl: "https://www.lufthansa.com/fr/fr/support/fast-compensation" },
  { id: "IB", name: "Iberia", region: "EU", claimUrl: "https://www.iberia.com/us/claims/delayed-flight/" },
  { id: "BA", name: "British Airways", region: "UK", claimUrl: "https://www.britishairways.com/travel/customerportal/public/en_gb" },
  { id: "TP", name: "TAP Air Portugal", region: "EU", claimUrl: "https://www.flytap.com/en-es/help/requests-complaints/complaints" },
  { id: "W6", name: "Wizz Air", region: "EU", claimUrl: "https://www.wizzair.com/en-gb/information-and-services/compliments-and-complaints", ukSubsidiary: "Wizz Air UK" },
  { id: "XK", name: "Air Corsica", region: "EU", claimUrl: "https://serviceclient.aircorsica.com" },
  { id: "SS", name: "Corsair", region: "EU", claimUrl: "https://reclamation.flycorsair.com/information/reclamation" },
  { id: "TX", name: "Air Caraïbes", region: "EU", claimUrl: "https://sav.aircaraibes.com/" },
  { id: "BF", name: "French bee", region: "EU", claimUrl: "https://sav.frenchbee.com/" },
  { id: "UU", name: "Air Austral", region: "EU", claimUrl: "https://www.air-austral.com/a-propos-dair-austral/nous-contacter/reclamations-service-clientele.html" },
  { id: "AZ", name: "ITA Airways", region: "EU", claimUrl: "https://www.complaint.ita-airways.com/s/complaint?language=fr&market=FR" },
  { id: "LX", name: "Swiss", region: "EU", claimUrl: "https://www.swiss.com/fr/fr/fast-compensation" },
  { id: "SN", name: "Brussels Airlines", region: "EU", claimUrl: "https://www.brusselsairlines.com/fr/fr/fast-compensation" },
  { id: "EW", name: "Eurowings", region: "EU", claimUrl: "https://www.eurowings.com/en/4u/online-service-for-the-right-to-compensation.html" },
  { id: "AT", name: "Royal Air Maroc", region: "OTHER", claimUrl: "https://www.royalairmaroc.com/fr-fr/information/reclamations" },
  { id: "EK", name: "Emirates", region: "OTHER", claimUrl: "https://www.emirates.com/fr/french/help/forms/complaint/" },
  { id: "TK", name: "Turkish Airlines", region: "OTHER", claimUrl: "https://feedback.turkishairlines.com/fr" },
  { id: "AH", name: "Air Algérie", region: "OTHER", claimUrl: "https://doleances.airalgerie.dz/" },
  { id: "TU", name: "Tunisair", region: "OTHER", claimUrl: "https://www.tunisair.com/fr/relation-clientele-01" },
];

export const OTHER_AIRLINES: Airline[] = [
  { id: "other-eu", name: "Autre compagnie de l'UE, de Suisse, de Norvège ou d'Islande", region: "EU" },
  { id: "other-uk", name: "Autre compagnie britannique", region: "UK" },
  { id: "other", name: "Autre compagnie (hors Europe)", region: "OTHER" },
];
