# Code source de l'application ADDIBA

Ce dossier contient les modules de l'application SaaS ADDIBA. Les pages HTML publiques existantes sont conservées et ne sont pas remplacées par cette architecture.

## Structure

- `app/` : initialisation et navigation.
- `components/` : éléments d'interface partagés.
- `pages/` : pages publiques et espaces authentifiés.
- `features/auth/` : inscription, connexion et sessions.
- `features/companies/` : demandes et gestion des entreprises.
- `features/founder/` : espace fondateur.
- `features/brands/` : gestion des marques.
- `features/projects/` : projets et publication.
- `features/finance/` : suivi financier.
- `features/documents/` : documents et accès.
- `lib/` : client Supabase et fonctions communes.
- `styles/` : thèmes et styles globaux.

## État réel de l'implémentation

Les modules du tableau de bord fondateur sont déjà reliés au client Supabase dans `src/features/founder/`. Ils ne doivent donc pas être décrits comme entièrement inactifs.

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
