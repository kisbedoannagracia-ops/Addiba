/**
 * ADDIBA FINANCE — règles préparatoires des comptes
 * Configuration métier uniquement : ne crée aucun compte et n'accorde aucun accès.
 * Les contrôles devront être appliqués côté serveur (base de données/RLS/API),
 * jamais uniquement dans l'interface du navigateur.
 */

export const ACCOUNT_TYPES = [
  {
    code: "particulier",
    label: "Particulier",
    audience: "personne_physique",
    workspace: "personnel",
    requiresOrganization: false,
    approval: "none_after_identity_checks",
    canLinkAddibaIdentity: true,
    description: "Espace financier personnel indépendant. Le rattachement à un compte ADDIBA principal reste facultatif."
  },
  {
    code: "entreprise_addiba",
    label: "Entreprise membre d’ADDIBA",
    audience: "organisation",
    workspace: "professionnel",
    requiresOrganization: true,
    approval: "verify_existing_addiba_membership",
    canLinkAddibaIdentity: true,
    description: "Espace professionnel lié à une entreprise déjà enregistrée et dont l'appartenance à ADDIBA a été vérifiée."
  },
  {
    code: "entreprise_externe",
    label: "Entreprise externe",
    audience: "organisation",
    workspace: "professionnel",
    requiresOrganization: true,
    approval: "founder_approval_required",
    initialStatus: "pending",
    canLinkAddibaIdentity: false,
    description: "Espace professionnel indépendant. La demande doit être vérifiée et approuvée avant l'activation des accès."
  }
];

export const ACCOUNT_STATUSES = [
  "draft",
  "pending",
  "under_review",
  "approved",
  "rejected",
  "suspended",
  "closed"
];

export const BUSINESS_ROLES = [
  {
    code: "owner",
    label: "Propriétaire",
    permissions: ["organization.read", "organization.manage", "members.invite", "members.manage", "settings.manage", "reports.read", "operations.prepare"]
  },
  {
    code: "admin",
    label: "Administrateur",
    permissions: ["organization.read", "members.invite", "members.manage", "settings.manage", "reports.read", "operations.prepare"]
  },
  {
    code: "operator",
    label: "Opérateur",
    permissions: ["organization.read", "records.read_authorized", "operations.prepare"]
  },
  {
    code: "viewer",
    label: "Consultation",
    permissions: ["organization.read", "records.read_authorized", "reports.read"]
  }
];

export const ROLE_GUARDRAILS = {
  owner: { mayTransferOwnership: "requires_verified_server_side_workflow" },
  admin: { mayTransferOwnership: false, mayChangeOwner: false },
  operator: { mayManageMembers: false, mayChangeSettings: false, mayApprovePayments: false },
  viewer: { readOnly: true, mayInitiateOperations: false, mayManageMembers: false },
  paymentExecution: "disabled_until_partner_and_regulatory_activation",
  enforcement: "server_side_authorization_and_database_rls_required"
};

export const WALLET_RULES = {
  model: "one_wallet_per_organization_and_currency",
  supportedCurrenciesComeFrom: "data/regions.js",
  createWalletOnlyWhenProviderAvailable: true,
  allowNegativeBalance: false,
  balanceSource: "verified_ledger_only",
  customerFundsCustody: "licensed_partner_until_required_authorizations",
  statusBeforeActivation: "not_activated"
};

export const APPROVAL_RULES = {
  externalBusiness: {
    initialStatus: "pending",
    approver: "addiba_finance_founder_or_authorized_reviewer",
    requiredChecks: [
      "business_identity",
      "legal_registration_or_justification",
      "authorized_representative",
      "country_and_service_eligibility"
    ],
    accessBeforeApproval: "request_tracking_only",
    activateAfterApprovalAndComplianceChecks: true
  },
  addibaBusiness: {
    initialStatus: "under_review",
    requiredChecks: [
      "existing_addiba_organization",
      "active_membership",
      "representative_authority"
    ],
    accessBeforeVerification: "request_tracking_only"
  },
  individual: {
    requiredChecks: [
      "identity_verification",
      "country_and_service_eligibility"
    ],
    activateOnlyAfterRequiredChecks: true
  }
};

export const FINANCIAL_SAFETY = {
  realTransactionsEnabled: false,
  realBalancesEnabled: false,
  moneyTransferEnabled: false,
  cardIssuingEnabled: false,
  paymentAcceptanceEnabled: false,
  note: "Activer chaque service uniquement après intégration d'un partenaire autorisé, validation réglementaire et contrôles techniques."
};
