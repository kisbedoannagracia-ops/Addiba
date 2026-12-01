# Architecture cible — ADDIBA

## Objectif
Faire évoluer le dépôt existant vers une plateforme SaaS multi-entreprises, tout en conservant les pages publiques actuelles (Accueil, Contact, ZAAMARKET, ALTEVA, TURINEX).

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

## Structure de code cible

```text
/
├── index.html, contact.html, zaamarket.html, alteva.html, turinex.html
├── src/
│   ├── app/                 # démarrage et navigation
│   ├── components/          # composants partagés
│   ├── pages/               # pages publiques et privées
│   ├── features/            # auth, entreprises, projets, finances...
│   ├── lib/                 # client Supabase et utilitaires
│   ├── styles/              # styles globaux et thèmes
│   └── types/               # contrats et modèles
├── supabase/
│   ├── migrations/          # migrations SQL versionnées
│   ├── functions/           # fonctions Edge si nécessaires
│   └── tests/               # tests SQL/RLS
├── docs/                    # architecture, sécurité, déploiement
└── tests/                   # tests interface et parcours
```

Cette structure est une cible progressive : les pages HTML actuelles ne sont pas supprimées ni réécrites dans cette étape.

## Décisions encore à valider
- Choix final du mode de déploiement de l'application privée.
- Compatibilité et limites du plan WordPress.com utilisé.
- Parcours détaillés des rôles fondateur, responsable et membre.
- Politique de conservation des données et de sauvegarde.
- Tests de sécurité et critères de mise en production.

## Hors périmètre de cette étape
Aucune modification de Supabase, aucune migration SQL, aucun changement des pages existantes, aucun déploiement et aucune fusion dans main.
