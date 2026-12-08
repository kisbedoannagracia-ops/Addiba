# Code source de l'application ADDIBA

Ce dossier contient le code applicatif des pages statiques : client Supabase, navigation, PWA, styles et scripts par domaine. Les pages HTML correspondantes sont dans `/pages/<domaine>/`.

## Structure

- `core/` : client et configuration Supabase partagés.
- `shared/pwa/` : navigation globale, enregistrement des service workers, assistants d'installation.
- `shared/styles/` : styles strictement partagés (navigation, mobile, identité de marque).
- `domains/group/` : scripts et styles des pages publiques du groupe.
- `domains/auth/` : logique d'inscription, connexion, sessions et demandes d'entreprise.
- `domains/app/` : tableaux de bord et espaces authentifiés (entreprise, fondateur, partenaires).
- `domains/zaamarket/` : catalogue, panier, commandes, espace vendeur et styles de la marketplace.
- `domains/alteva/` : outils, ateliers, espace client et styles ALTEVA.
- `domains/turinex/` : activités, opérations, espace client et styles TURINEX.
- `domains/finance/` : application ADDIBA FINANCE (client, modules, workspace, styles et données).
- `domains/company/`, `domains/contact/`, `domains/founder/`, `domains/network/`, `domains/projects/` : modules transverses ou spécialisés.

## Conventions

- Les imports JavaScript utilisent des chemins absolus (`/src/...`).
- Chaque page HTML déclare son domaine via `data-brand` sur `<body>`.
- Les modules partagés ne doivent pas dépendre d'un domaine particulier.
- Les styles spécifiques restent dans le dossier `styles/` de leur domaine ; les styles identiques dans plusieurs domaines sont déplacés vers `shared/styles/`.

## État réel de l'implémentation

Les modules du tableau de bord fondateur sont reliés au client Supabase dans `domains/founder/`. Ils ne doivent pas être décrits comme entièrement inactifs.

Les sections présentes dans l'espace fondateur comprennent notamment la gestion des entreprises, des marques, de la direction, des ressources humaines, des projets, des finances, des documents et des messages de contact.

La présence du code ne constitue pas à elle seule une preuve de fonctionnement en production : chaque parcours doit encore être testé avec les rôles et les sessions appropriés.

## Direction et ressources humaines

- Les dirigeants sont rattachés à une entreprise via `dirigeants.entreprise_id`.
- Le formulaire de direction ne propose que les entreprises approuvées.
- Les employés du groupe sont enregistrés avec `employes.entreprise_id = null`.
- Les employés rattachés à une entreprise ne sont pas affichés dans le répertoire des employés du groupe.

Si aucune entreprise n'est approuvée, l'ajout d'un dirigeant reste volontairement indisponible. Il faut d'abord approuver une véritable demande d'entreprise.

## Documents et sécurité Storage

Le bucket `addiba-documents` reste privé. Les utilisateurs authentifiés peuvent lire leurs propres fichiers et le fondateur peut lire les fichiers de ce bucket afin de les administrer. Les autorisations d'écriture et de suppression restent limitées par les politiques Storage existantes.

Toute modification des politiques doit être testée avec un compte fondateur et un compte utilisateur ordinaire. Ne jamais exposer une clé Supabase `service_role` dans le navigateur.

## Vérifications restantes

- Tester les parcours dans un navigateur avec une session fondateur.
- Tester les autorisations avec un compte utilisateur non fondateur.
- Vérifier les inscriptions, l'approbation des entreprises et les relations de direction.
- Vérifier l'ouverture et le téléversement des documents.
- Traiter l'avertissement Supabase Auth relatif à la protection contre les mots de passe compromis dans les paramètres Auth du projet.
