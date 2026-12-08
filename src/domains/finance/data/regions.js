/**
 * ADDIBA FINANCE — référentiel géographique initial
 * Données de configuration uniquement : aucun compte, solde ou paiement.
 * Les appartenances régionales peuvent se chevaucher.
 * À maintenir selon les sources officielles et les règles applicables.
 */
export const REGIONS = [
  {
    code: "AES",
    name: "Alliance des États du Sahel",
    countries: ["BF", "ML", "NE"]
  },
  {
    code: "UEMOA",
    name: "Union Économique et Monétaire Ouest-Africaine",
    countries: ["BJ", "BF", "CI", "GW", "ML", "NE", "SN", "TG"]
  },
  {
    code: "CEDEAO",
    name: "Communauté Économique des États de l'Afrique de l'Ouest",
    countries: ["BJ", "CV", "CI", "GM", "GH", "GN", "GW", "LR", "NG", "SL", "SN", "TG"]
  },
  {
    code: "INTERNATIONAL",
    name: "Autres marchés internationaux",
    countries: []
  }
];

export const COUNTRIES = [
  { code: "BJ", name: "Bénin", currency: "XOF", regions: ["UEMOA", "CEDEAO"] },
  { code: "BF", name: "Burkina Faso", currency: "XOF", regions: ["AES", "UEMOA"] },
  { code: "CV", name: "Cabo Verde", currency: "CVE", regions: ["CEDEAO"] },
  { code: "CI", name: "Côte d’Ivoire", currency: "XOF", regions: ["UEMOA", "CEDEAO"] },
  { code: "GM", name: "Gambie", currency: "GMD", regions: ["CEDEAO"] },
  { code: "GH", name: "Ghana", currency: "GHS", regions: ["CEDEAO"] },
  { code: "GN", name: "Guinée", currency: "GNF", regions: ["CEDEAO"] },
  { code: "GW", name: "Guinée-Bissau", currency: "XOF", regions: ["UEMOA", "CEDEAO"] },
  { code: "LR", name: "Liberia", currency: "LRD", regions: ["CEDEAO"] },
  { code: "ML", name: "Mali", currency: "XOF", regions: ["AES", "UEMOA"] },
  { code: "NE", name: "Niger", currency: "XOF", regions: ["AES", "UEMOA"] },
  { code: "NG", name: "Nigeria", currency: "NGN", regions: ["CEDEAO"] },
  { code: "SN", name: "Sénégal", currency: "XOF", regions: ["UEMOA", "CEDEAO"] },
  { code: "SL", name: "Sierra Leone", currency: "SLE", regions: ["CEDEAO"] },
  { code: "TG", name: "Togo", currency: "XOF", regions: ["UEMOA", "CEDEAO"] }
];

export const CURRENCIES = [
  { code: "XOF", name: "Franc CFA BCEAO", status: "regional_reference" },
  { code: "CVE", name: "Escudo cap-verdien", status: "country_reference" },
  { code: "GMD", name: "Dalasi gambien", status: "country_reference" },
  { code: "GHS", name: "Cedi ghanéen", status: "country_reference" },
  { code: "GNF", name: "Franc guinéen", status: "country_reference" },
  { code: "LRD", name: "Dollar libérien", status: "country_reference" },
  { code: "NGN", name: "Naira nigérian", status: "country_reference" },
  { code: "SLE", name: "Leone sierra-léonais", status: "country_reference" },
  { code: "EUR", name: "Euro", status: "international_planned" },
  { code: "USD", name: "Dollar américain", status: "international_planned" },
  { code: "GBP", name: "Livre sterling", status: "international_planned" }
];

/**
 * Ces statuts ne signifient pas qu'une devise ou un corridor est activé.
 * Les opérations réelles nécessitent des prestataires et autorisations adaptés.
 */
export const FINANCIAL_AVAILABILITY = {
  accounts: "not_activated",
  wallet: "not_activated",
  transfers: "not_activated",
  card_issuing: "not_activated",
  payments: "not_activated"
};
