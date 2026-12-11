import type { ReasonCode, WarningCode } from "../domain/eligibility";

export const REASONS: Record<ReasonCode, string> = {
  not_covered:
    "Ton vol ne partait pas de l'Union européenne et n'arrivait pas dans l'UE avec une compagnie européenne : le règlement ne s'applique pas. Le pays concerné a peut-être ses propres règles.",
  future_flight: "La date du vol est dans le futur. Reviens après ton voyage si quelque chose se passe mal.",
  covered_departure_eu:
    "Ton vol partait de l'UE (ou de Suisse, de Norvège ou d'Islande) : le règlement s'applique, quelle que soit la compagnie.",
  covered_eu_carrier_arrival: "Ton vol arrivait dans l'UE avec une compagnie européenne : le règlement s'applique.",
  covered_departure_uk:
    "Ton vol partait du Royaume-Uni : c'est la version britannique du règlement (UK261) qui s'applique, avec des montants en livres sterling.",
  covered_carrier_arrival_uk:
    "Ton vol arrivait au Royaume-Uni avec une compagnie britannique ou européenne : la version britannique du règlement (UK261) s'applique.",
  delay_3h_plus:
    "Retard d'au moins 3 heures à l'arrivée : il donne droit à la même indemnité qu'une annulation (Cour de justice de l'UE, arrêt Sturgeon).",
  delay_under_3h:
    "Retard de moins de 3 heures à l'arrivée : pas d'indemnité forfaitaire. Tu avais quand même droit à des repas et rafraîchissements pendant l'attente.",
  notified_14_days:
    "Annulation annoncée au moins 14 jours avant le départ : pas d'indemnité forfaitaire, mais tu as droit au remboursement du billet ou à un autre vol.",
  rerouted_within_limits:
    "Le vol de remplacement respectait les horaires prévus par l'article 5 du règlement : pas d'indemnité forfaitaire.",
  cancelled_late_notice: "Annulation annoncée moins de 14 jours avant le départ : l'indemnité est due (article 5).",
  denied_boarding: "Embarquement refusé contre ta volonté : l'indemnité est due immédiatement (article 4).",
  volunteered: "Tu t'es porté volontaire : seule la compensation négociée avec la compagnie s'applique.",
  passenger_fault:
    "Un refus justifié par tes documents de voyage, ta santé, la sécurité ou ton comportement ne donne pas droit à l'indemnité.",
  cause_not_extraordinary:
    "La raison donnée n'est pas une circonstance extraordinaire selon la Cour de justice de l'UE : la compagnie doit payer.",
  cause_unknown:
    "Sans explication de la compagnie, c'est à elle de prouver une circonstance extraordinaire. La plupart des retards ont des causes qui ne la dispensent pas de payer.",
  cause_knock_on:
    "Un retard en cascade dépend de la cause du premier retard : la compagnie doit la prouver. Réclame quand même.",
  cause_extraordinary:
    "La compagnie invoquera sûrement une circonstance extraordinaire. Tu peux quand même réclamer : elle doit en apporter la preuve et montrer qu'elle a tout fait pour limiter le retard.",
  reduced_reroute:
    "Le vol de remplacement est arrivé peu après l'horaire prévu : la compagnie peut réduire l'indemnité de moitié (article 7, paragraphe 2).",
  reduced_long_haul_delay:
    "Vol de plus de 3 500 km arrivé avec 3 à 4 heures de retard : la compagnie peut réduire l'indemnité de moitié.",
};

export const WARNINGS: Record<WarningCode, string> = {
  maybe_time_barred:
    "Ton vol date de plus de 5 ans : en France, la demande est probablement prescrite. D'autres pays ont des délais différents.",
  over_one_year:
    "Ton vol date de plus d'un an : la compagnie peut encore payer, mais le Médiateur Tourisme et Voyage n'accepte que les réclamations envoyées dans les 12 mois suivant le vol. Envoie ta réclamation sans attendre.",
  new_regulation:
    "Ton vol relève du nouveau règlement (UE) 2026/2202, applicable depuis le 23 octobre 2027 : les montants et le seuil de 3 heures sont les mêmes, mais la demande doit être faite dans les 9 mois suivant le vol.",
  near_threshold:
    "La distance est proche d'un palier (1 500 ou 3 500 km) : la compagnie peut arriver à un montant différent selon sa méthode de calcul.",
  third_country_benefits:
    "Si tu as déjà été indemnisé ou pris en charge au départ, hors de l'UE, le règlement peut ne pas s'appliquer.",
};
