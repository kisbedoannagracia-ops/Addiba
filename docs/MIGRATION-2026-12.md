# Migration vers l'organisation par domaines — décembre 2026

## Contexte

Les pages HTML, styles et scripts étaient auparavant répartis à la racine du dépôt et dans des dossiers `src/features/`, `src/lib/` et `src/pwa/`. Cette organisation rendait difficiles la navigation dans le code et la séparation des responsabilités entre domaines.

La migration réorganise physiquement le dépôt par domaine métier. Les URLs des pages changent ; les anciennes sont conservées via des redirections 301.

## Structure finale

```text
/index.html                     # accueil du groupe, seul HTML à la racine
/pages/group/                   # pages publiques du groupe
/pages/auth/                    # connexion, inscription, demandes, attente
/pages/app/                     # espaces authentifiés
/pages/zaamarket/               # marketplace
/pages/alteva/                  # ALTEVA
/pages/turinex/                 # TURINEX
/pages/finance/                 # ADDIBA FINANCE (PWA autonome)
/src/core/                      # client et configuration Supabase
/src/shared/pwa/                # navigation globale et PWA
/src/shared/styles/             # styles partagés
/src/domains/<domaine>/styles/  # styles extraits du domaine
/src/domains/<domaine>/scripts/ # scripts extraits du domaine
/src/domains/<domaine>/data/    # données statiques du domaine
```

## Changements principaux

- 84 pages HTML déplacées dans `pages/<domaine>/` ; `index.html` reste à la racine comme point d'entrée.
- Les CSS et JavaScript inline ont été extraits vers `src/domains/<domaine>/` et les styles strictement identiques dédupliqués vers `src/shared/styles/`.
- Tous les liens internes, imports JavaScript et chemins d'assets ont été réécrits en chemins absolus (`/pages/...`, `/src/...`).
- La navigation partagée détecte le domaine via `data-brand` sur `<body>` au lieu du nom du fichier.
- Les pages authentifiées portent `data-private="true"` ; les pages internes ZAAMARKET portent `data-zaamarket-internal="true"`.
- Les service workers et manifestes ont été régénérés pour les nouveaux chemins :
  - `/service-worker.js` et `/manifest.webmanifest` pour le site principal ;
  - `/pages/finance/service-worker.js` et `/pages/finance/manifest.webmanifest` pour ADDIBA FINANCE.
- `_redirects` contient les redirections 301 des anciennes URLs (87 entrées).
- Les scripts `audit-static.mjs`, `audit-finance.mjs`, `build-mobile.mjs` et le workflow Android ont été adaptés.

## Correspondance des anciennes URLs

Quelques exemples :

| Ancienne URL | Nouvelle URL |
| --- | --- |
| `/connexion.html` | `/pages/auth/connexion.html` |
| `/dashboard.html` | `/pages/app/espace-fondateur.html` |
| `/zaamarket.html` | `/pages/zaamarket/index.html` |
| `/alteva.html` | `/pages/alteva/index.html` |
| `/turinex.html` | `/pages/turinex/index.html` |
| `/finance/wallet.html` | `/pages/finance/wallet.html` |

La table complète se trouve dans `_redirects`. Les redirections sont de type 301 et ne s'appliquent qu'aux anciennes URL ; les nouveaux chemins sont servis directement.

## Points d'attention

- Les chemins doivent rester absolus : un serveur statique doit être lancé depuis la racine du dépôt.
- Les pages doivent conserver leur attribut `data-brand` pour que la navigation partagée fonctionne.
- Le service worker principal est enregistré avec `scope: "/"` ; ne pas le déplacer hors de la racine.
- Le service worker finance est enregistré uniquement depuis `pages/finance/index.html`.
- Les anciennes pages `pages/group/apropos.html` et `pages/group/nos-projets.html` ont été supprimées : `_redirects` pointe désormais directement vers `a-propos.html` et `projets.html`.
- Ne pas modifier les sélecteurs CSS de navigation sans vérifier les hrefs absolus générés par `src/shared/pwa/addiba-navigation.js`.

## Vérifications effectuées

```text
node scripts/audit-static.mjs      → 85 pages, 1183 références, 0 échec
node scripts/check-js-syntax.mjs   → 74 fichiers, 0 échec
node scripts/audit-finance.mjs     → 0 échec
```

L'audit statique contrôle les liens internes, les assets, les manifestes et le précache des service workers. L'audit finance vérifie les garde-fous du portefeuille et la cohérence des modules.

## Retour arrière

La migration est portée par la branche `refactor/architecture`. Avant fusion, un retour à l'état antérieur consiste à revenir sur cette branche ou à restaurer les fichiers depuis la branche principale. Les redirections `_redirects` peuvent être conservées sans risque après la migration.
