# Compatibilité WordPress.com — étude préalable

## Constat
Le site WordPress.com gratuit peut servir de présence web et de contenu géré dans WordPress. Il ne faut pas supposer qu'il peut héberger directement une application SaaS personnalisée avec son propre build, ses routes, ses dépendances et ses traitements serveur.

## Séparation recommandée
- Site public : peut rester dans WordPress si cela répond aux besoins éditoriaux.
- Application ADDIBA : interface web indépendante hébergée sur un service compatible avec les applications front-end.
- Supabase : authentification, base PostgreSQL, RLS et stockage, sous réserve de configuration sécurisée.
- Liens et domaine : relier clairement le site public et l'application, sans prétendre que WordPress exécute le backend SaaS.

## À vérifier avant de choisir
- Capacités exactes du plan WordPress.com et possibilité d'ajouter du code ou des extensions.
- Hébergement compatible avec le build de l'application et les routes SPA.
- Gestion des variables d'environnement et des en-têtes de sécurité.
- Domaine, HTTPS, redirections et politique de sauvegarde.
- Coûts récurrents et possibilité de rester dans le budget disponible.

Aucune migration ni dépense n'est engagée par ce document.
