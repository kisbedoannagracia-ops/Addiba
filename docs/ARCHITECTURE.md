# Architecture cible — ADDIBA

## Objectif
Faire évoluer le dépôt vers une plateforme SaaS multi-entreprises, avec des pages publiques et privées organisées par domaine métier (groupe, authentification, espaces applicatifs, ZAAMARKET, ALTEVA, TURINEX, ADDIBA FINANCE).

## Principes
- Le dépôt contient le code source de l'application et de ses interfaces.
- Supabase reste le service externe d'authentification, de base de données et de stockage.
- Les secrets privilégiés (notamment la clé service_role) ne sont jamais placés dans le navigateur ni dans Git.
- Les entreprises peuvent demander leur inscription; leur accès professionnel reste en attente jusqu'à validation du fondateur.
- Les autorisations sont vérifiées côté base de données avec RLS; masquer un bouton dans l'interface ne constitue jamais une protection.
- Toute évolution est développée sur une branche dédiée puis proposée par Pull Request. La branche main n'est pas modifiée directement.

## Architecture logique

```text
Visiteurs / entreprises / fondateur
              |
              v
       Interface web ADDIBA
              |
       Supabase Auth (session)
              |
              v
      API Supabase + RLS
        |       |       |
     Postgres Storage  Edge Functions
```

## Modules fonctionnels prévus
1. Site public : accueil, présentation, vision/mission, marques, projets publics, contact.
2. Authentification : inscription, connexion, déconnexion, récupération de compte.
3. Demande entreprise : formulaire, statut en attente, validation/refus par le fondateur.
4. Espace entreprise : profil, membres et accès selon rôle.
5. Espace fondateur : vue générale et gestion centralisée.
6. Marques : ZAAMARKET, ALTEVA et TURINEX, avec pages publiques distinctes.
7. Projets : création et publication contrôlées par le fondateur.
8. Finances : suivi des opérations et rapports; ADDIBA ne se présente pas comme une banque ni comme un émetteur de cartes.
9. Documents : dépôt privé, métadonnées et contrôle d'accès.
10. Administration : paramètres, messages et journalisation des événements sensibles.

## Structure de code

```text
/
├── index.html                  # accueil du groupe, point d'entrée du site
├── pages/
│   ├── group/                  # pages publiques du groupe
│   ├── auth/                   # connexion, inscription et demandes
│   ├── app/                    # espaces authentifiés (entreprise, fondateur, partenaires)
│   ├── zaamarket/              # pages de la marketplace
│   ├── alteva/                 # pages ALTEVA
│   ├── turinex/                # pages TURINEX
│   └── finance/                # ADDIBA FINANCE (application PWA autonome)
├── src/
│   ├── core/                   # client et configuration Supabase
│   ├── shared/
│   │   ├── pwa/                # navigation globale et enregistrement des service workers
│   │   └── styles/             # styles partagés (navigation, mobile, marque)
│   └── domains/
│       ├── group/              # scripts et styles des pages groupe
│       ├── auth/               # logique d'authentification
│       ├── app/                # tableaux de bord
│       ├── zaamarket/          # panier, catalogue, commandes, espace vendeur
│       ├── alteva/             # outils et espaces ALTEVA
│       ├── turinex/            # espaces TURINEX
│       ├── finance/            # application financière (modules, styles, données)
│       └── ...                 # company, contact, founder, network, projects
├── assets/                     # images et ressources statiques
├── icons/                      # icônes PWA
├── service-worker.js           # cache PWA du site principal
├── manifest.webmanifest        # manifeste PWA principal
├── _redirects                  # redirections 301 des anciennes URL
├── supabase/                   # migrations SQL et tests RLS
├── scripts/                    # audits et build mobile
├── docs/                       # architecture, sécurité, migration
└── tests/                      # tests interface et parcours
```

### Conventions

- Les pages HTML vivent dans `pages/<domaine>/` ; seul `index.html` reste à la racine comme point d'entrée.
- Les liens internes sont écrits en chemins absolus (`/pages/...`, `/src/...`).
- Chaque page déclare son domaine avec `data-brand` sur `<body>` (`group`, `zaamarket`, `alteva`, `turinex`, `finance`).
- Les pages authentifiées portent `data-private="true"` ; les pages internes ZAAMARKET portent `data-zaamarket-internal="true"`.
- Les styles et scripts extraits sont rangés dans `src/domains/<domaine>/styles/` et `src/domains/<domaine>/scripts/`.
- Les styles strictement partagés sont dans `src/shared/styles/`.
- ADDIBA FINANCE conserve un service worker et un manifeste propres sous `pages/finance/`.

La migration de l'ancienne arborescence vers cette organisation est décrite dans `docs/MIGRATION-2026-12.md`.

## Décisions encore à valider
- Choix final du mode de déploiement de l'application privée.
- Compatibilité et limites du plan WordPress.com utilisé.
- Parcours détaillés des rôles fondateur, responsable et membre.
- Politique de conservation des données et de sauvegarde.
- Tests de sécurité et critères de mise en production.

## Hors périmètre de cette étape
Aucune modification des politiques Supabase, aucune migration SQL et aucun déploiement ne sont réalisés par la réorganisation des fichiers. Les parcours authentifiés restent à valider avec les rôles et sessions appropriés.
