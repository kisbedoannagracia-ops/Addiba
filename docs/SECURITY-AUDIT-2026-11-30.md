# Audit de sécurité ADDIBA — 30 novembre 2026

## Périmètre et méthode

Audit en lecture seule du projet Supabase ADDIBA et vérification du dépôt GitHub après fusion de la PR 89. Aucun changement de schéma, de policy RLS, de fonction, de données ou de configuration de production n'a été effectué.

Les résultats ci-dessous sont un instantané du 30 novembre 2026. Ils ne constituent ni un audit d'intrusion, ni une certification, ni une garantie d'absence de vulnérabilité.

## Résumé vérifié

- **147 policies RLS** recensées dans le schéma `public`.
- **Toutes les tables et tables partitionnées du schéma public ont RLS activée** au moment du contrôle.
- **Aucune vue SQL dans le schéma public** n'a été recensée.
- **Aucune policy UPDATE sans `WITH CHECK`** n'a été détectée.
- Une policy SELECT utilise le prédicat `true` : `taux_change / Taux consultables par utilisateurs connectes`. Son intention semble être de rendre les taux accessibles aux utilisateurs connectés, mais il faut confirmer si les taux inactifs doivent aussi être visibles avant toute modification.
- Deux policies SELECT de `profils` sont strictement identiques : `Utilisateur peut lire son profil` et `Chaque utilisateur consulte son profil`. C'est une redondance confirmée, pas à elle seule une faille d'accès.
- Supabase Advisor signale **38 groupes de policies permissives multiples**. Plusieurs groupes correspondent à une séparation fonctionnelle entre fondateur, entreprise, vendeur et acheteur. PostgreSQL combine les policies permissives avec OR : ne pas les fusionner ou supprimer sans tests par rôle.
- Supabase Advisor signale **18 policies avec appels Auth réévalués par ligne** (`auth_rls_initplan`), une optimisation possible avec `(select auth.uid())` ou `(select fonction_auth())` lorsque l'expression et la sémantique le permettent.
- Supabase Advisor signale **32 clés étrangères sans index couvrant**. Les index candidats doivent être vérifiés avec les index existants, la taille des tables et les plans de requêtes avant création.
- Supabase Advisor signale **37 index non utilisés**. Ne pas les supprimer sur ce seul signal : les statistiques peuvent être récentes ou incomplètes et certains index protègent des parcours peu fréquents.
- Une table `public.test_addiba` est signalée sans clé primaire. Son usage et son contenu doivent être vérifiés avant toute suppression ou évolution.
- Le contrôle Leaked Password Protection reste désactivé car son activation exige un niveau d'abonnement supérieur. Cette limitation est acceptée temporairement par le propriétaire du projet.

## Fonctions privilégiées

### Fonctions dans le schéma public

Les quatre fonctions SECURITY DEFINER examinées ont un `search_path` vide (`SET search_path TO ''`) :

- `creer_profil_et_entreprise()` : exécution limitée à `postgres` et `service_role`; fonction trigger d'inscription.
- `journaliser_dossier_financier()` : exécution limitée à `postgres` et `service_role`; fonction trigger de journalisation.
- `za_checkout(...)` : exécution accordée à `authenticated` et `service_role`; le corps vérifie `auth.uid()` non nul, valide les entrées et calcule le panier côté base.
- `za_founder_update_order_status(...)` : exécution accordée à `authenticated` et `service_role`; le corps exige un utilisateur connecté et appelle `addiba_internal.est_fondateur()` avant de modifier une commande.

Supabase Advisor signale les deux dernières fonctions parce qu'elles sont appelables par des utilisateurs connectés en tant que SECURITY DEFINER. Cela mérite une revue continue, mais leur simple présence dans l'alerte ne démontre pas une exploitation possible. Ne pas révoquer leurs droits sans tester les parcours de commande et d'administration.

### Helpers du schéma interne

Les helpers `addiba_internal.est_fondateur()`, `est_membre_entreprise(uuid)`, `est_proprietaire_entreprise(uuid)`, `est_responsable_marque(bigint)` et `peut_gerer_membres_entreprise(uuid)` sont SECURITY DEFINER, ont un `search_path` vide et sont accordés à `authenticated`. Leurs définitions examinées utilisent `auth.uid()` pour rattacher les vérifications à l'utilisateur courant. Conserver ce schéma hors des schémas exposés par l'API et vérifier les droits d'exposition après toute évolution.

## Plan de remédiation sans risque

1. Tester la redondance des deux policies SELECT de `profils` avec les scénarios anon, utilisateur connecté et fondateur; préparer ensuite une migration versionnée pour retirer une seule policy si les tests confirment l'équivalence.
2. Confirmer le besoin fonctionnel de la policy `taux_change` et déterminer si elle doit filtrer `active = true`.
3. Optimiser les 18 policies `auth_rls_initplan` par lots, en comparant les définitions et en testant chaque rôle.
4. Préparer les index manquants par lots cohérents, après contrôle des index déjà présents, de la volumétrie et des requêtes dominantes. Mesurer avant/après.
5. Examiner `test_addiba` et les 37 index dits inutilisés avant toute décision.
6. Ajouter des tests RLS négatifs : entreprise A ne lit ni ne modifie les données de B; utilisateur non membre refusé; compte en attente sans accès professionnel; seul le fondateur valide les entreprises et modifie les statuts globaux.
7. Maintenir la revue des deux RPC SECURITY DEFINER accessibles à authenticated et tester les parcours acheteur/fondateur après toute modification.
8. Réexaminer Leaked Password Protection uniquement si le niveau d'abonnement le permet, sans bloquer les autres remédiations.

## Commandes de contrôle

Le fichier `supabase/audits/read-only-security-audit.sql` contient une requête unique en lecture seule pour réexaminer RLS, policies, fonctions SECURITY DEFINER et vues depuis le SQL Editor Supabase. Elle ne crée ni table, ni index, ni migration et n'altère aucune donnée.

## État de livraison

- PR 89 fusionnée.
- GitHub Actions qualité après fusion : succès.
- Audit Supabase : effectué en lecture seule.
- Modifications de production Supabase : aucune.
- Tests d'accès réels multi-comptes et restauration de sauvegarde : non exécutés dans cet audit.
