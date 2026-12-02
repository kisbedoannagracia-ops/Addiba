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
    permissions: [
      "business.read",
      "business.settings.manage",
      "members.invite",
      "members.manage",
      "wallets.read",
      "transactions.read",
      "payments.initiate",
      "payments.approve",
      "reports.read"
    ]
  },
  {
    code: "admin",
    label: "Administrateur",
    permissions: [
      "business.read",
      "business.settings.manage",
      "members.invite",
      "members.manage",
      "wallets.read",
      "transactions.read",
      "payments.initiate",
      "payments.approve",
      "reports.read"
    ]
  },
  {
    code: "finance_manager",
    label: "Responsable financier",
    permissions: [
      "business.read",
      "wallets.read",
      "transactions.read",
      "payments.initiate",
      "payments.approve",
      "reports.read"
    ]
  },
  {
    code: "operator",
    label: "Opérateur",
    permissions: [
      "business.read",
      "payments.initiate",
      "transactions.read"
    ]
  },
  {
    code: "viewer",
    label: "Lecteur",
    permissions: [
      "business.read",
      "transactions.read",
      "reports.read"
    ]
  }
];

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
