# ADDIBA — Plateforme unifiée

ADDIBA réunit les espaces publics, professionnels et de direction du groupe, ainsi que les univers ZAAMARKET, ALTEVA, TURINEX et ADDIBA FINANCE.

Le site est un ensemble statique de pages HTML, CSS et JavaScript natifs, organisé par domaine métier. Les pages sont servies depuis `/pages/` et le code applicatif depuis `/src/`.

## Structure du dépôt

```text
/
├── index.html                  # point d'entrée du site (accueil groupe)
├── pages/                      # pages HTML par domaine
│   ├── group/                  # accueil, à propos, mission, projets, contact, réseau
│   ├── auth/                   # connexion, inscription, demandes, attente
│   ├── app/                    # tableaux de bord et espaces authentifiés
│   ├── zaamarket/              # marketplace
│   ├── alteva/                 # studio, ateliers et outils ALTEVA
│   ├── turinex/                # activités et espace client TURINEX
│   └── finance/                # application ADDIBA FINANCE (PWA + service worker dédié)
├── src/
│   ├── core/                   # client et configuration Supabase
│   ├── shared/                 # PWA, navigation et styles partagés
│   └── domains/                # styles, scripts et données par domaine
├── icons/                      # icônes PWA
├── scripts/                    # audits et build mobile
├── supabase/                   # migrations et tests SQL
└── docs/                       # architecture, sécurité et migration
```

Les anciennes URL racine (`/connexion.html`, `/zaamarket.html`, `/finance/wallet.html`, etc.) sont redirigées en 301 vers les nouveaux chemins par `_redirects`.

## Configuration principale

- Frontend : HTML, CSS et JavaScript en modules natifs.
- Authentification, base de données et stockage : Supabase.
- Projet Supabase principal : `anvbmvrsvulcikkewzrz`.
- Clé utilisée côté navigateur : clé publishable uniquement. Ne jamais ajouter de clé `service_role` dans le dépôt.

## Développement local

Le dépôt n'a pas besoin d'étape de compilation pour le web. Servir la racine avec un serveur statique afin que les chemins absolus (`/pages/...`, `/src/...`) fonctionnent :

```bash
npx serve .
# ou
python3 -m http.server 8080
```

## Vérifications

```bash
node scripts/audit-static.mjs        # liens, assets et cache PWA
node scripts/check-js-syntax.mjs     # syntaxe des modules JavaScript
node scripts/audit-finance.mjs       # garde-fous et cohérence ADDIBA FINANCE
node scripts/audit-supabase-sql.mjs   # contrôles SQL/Supabase
```

## Build mobile

Le build Capacitor copie les pages et ressources web dans le projet natif :

```bash
npm install
npm run build:mobile     # génère le bundle web pour Capacitor
npm run cap:sync         # build + synchronisation native
```

## Déploiement

Le site public ADDIBA est publié avec GitHub Pages à l’adresse `https://kisbedoannagracia-ops.github.io/Addiba/`. Il s’agit d’un site de projet : les ressources publiques doivent respecter le préfixe `/Addiba/`. Le déploiement public ne doit pas dépendre de Netlify. Les chemins de fichiers doivent conserver leur casse et leur orthographe.

## Sécurité

Les autorisations doivent être appliquées dans Supabase avec RLS et les fonctions SQL adaptées. La protection côté navigateur ne remplace jamais les contrôles serveur.

## Documentation

- `docs/ARCHITECTURE.md` : architecture logique et organisation du code.
- `docs/MIGRATION-2026-12.md` : migration vers l'organisation par domaines.
- `docs/AUTHENTICATION-FLOW.md` : parcours d'authentification.
- `docs/ROLE-MATRIX.md` : rôles et permissions.
- `docs/SECURITY-BASELINE.md` : base de sécurité.

## Fusion des dépôts

La branche `fusion-addiba-deux-depots` rassemble les pages et modules distinctifs de l'ancien dépôt `kisbedoannagracia-ops/Addiba` avec la structure et les modules plus récents de ce dépôt. Les dépôts d'origine restent inchangés.
