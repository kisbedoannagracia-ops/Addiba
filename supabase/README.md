# Supabase — gestion du schéma et des fonctions

## Contenu actuel

- `migrations/` : migrations SQL versionnées, non appliquées automatiquement depuis cette branche.
- `audits/` : requêtes de contrôle en lecture seule, exécutées dans le SQL Editor Supabase.

Les fonctions Edge et les tests d'accès ne sont pas encore présents dans ce dossier.

## Schéma des helpers d'autorisation

Les helpers d'autorisation (`est_fondateur()`, `est_membre_entreprise(uuid)`,
`est_responsable_marque(bigint)`, …) vivent dans le schéma `addiba_internal`.
Ce schéma ne doit pas figurer dans les schémas exposés par l'API PostgREST.

Toute migration doit qualifier ces helpers en `addiba_internal.…`. Qualifier en
`private.…` crée les objets dans un schéma distinct de celui du projet réel, ou
fait échouer la migration si ce schéma n'existe pas : l'audit du 30 novembre 2026
sur le projet réel ne recense ces helpers que dans `addiba_internal`.

## Règles

1. Ne jamais appliquer une migration automatiquement depuis cette branche.
2. Examiner le schéma réel et les policies existantes avant de rédiger une migration.
3. Chaque changement doit être relu, testé et documenté.
4. Prévoir des tests d'accès autorisé et interdit pour chaque rôle.
5. Ne jamais committer de clé privée, de mot de passe ou de secret.
6. Un même contrôle d'autorisation ne doit être exprimé qu'une seule fois : les
   policies RLS et les triggers réutilisent les helpers de `addiba_internal`
   plutôt que de recalculer le rôle en clair.

Le projet Supabase existant n'a pas été modifié pendant la création de cette structure.
