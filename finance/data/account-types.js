/**
 * ADDIBA FINANCE — règles fonctionnelles initiales des comptes.
 * Configuration préparatoire uniquement : aucune création de compte ni opération réelle.
 */
export const ACCOUNT_TYPES = [
  {
    code: "particulier",
    label: "Particulier",
    audience: "person",
    access: "personal",
    onboarding: "identity_verification_required",
    approval: "standard_verification",
    description: "Compte personnel destiné à un particulier. Les futurs services dépendront du pays et des partenaires disponibles."
  },
  {
    code: "entreprise_addiba",
    label: "Entreprise membre d’ADDIBA",
    audience: "business",
    access: "linked_addiba_organization",
    onboarding: "verify_existing_addiba_membership",
    approval: "founder_or_authorized_admin_validation",
    description: "Compte professionnel pour une entreprise déjà membre de l’écosystème ADDIBA. Les accès seront associés à son organisation après vérification de son appartenance."
  },
  {
    code: "entreprise_externe",
    label: "Entreprise externe",
    audience: "business",
    access: "independent_external_organization",
    onboarding: "business_identity_and_legal_documents",
    approval: "founder_review_required",
    description: "Compte professionnel pour une entreprise extérieure à ADDIBA. Elle pourra demander son accès ; une vérification et une approbation seront nécessaires avant l’ouverture de son espace professionnel."
  }
];

export const ACCOUNT_SECURITY_RULES = {
  authentication: "independent_from_main_addiba",
  passwords: "managed_by_a_secure_authentication_provider",
  external_business_access: "blocked_until_approval",
  founder_administration: "restricted_to_authorized_founder",
  never_store_plaintext_passwords: true
};

export const WALLET_RULES = {
  default_currency: "country_reference_currency",
  additional_currencies: "only_after_partner_and_corridor_activation",
  balances: "must_come_from_a_verified_double_entry_ledger",
  customer_funds: "held_by_authorized_financial_partners_until_addiba_is_authorized",
  transactions: "disabled_until_legal_and_partner_requirements_are_met"
};

export const BUSINESS_ROLES = [
  { code: "owner", label: "Propriétaire", permissions: ["manage_company", "manage_members", "view_finances", "initiate_payments_when_enabled"] },
  { code: "admin", label: "Administrateur", permissions: ["manage_members", "view_finances", "manage_company_settings"] },
  { code: "operator", label: "Opérateur", permissions: ["prepare_operations_when_enabled", "view_authorized_records"] },
  { code: "viewer", label: "Consultation", permissions: ["view_authorized_records"] }
];
