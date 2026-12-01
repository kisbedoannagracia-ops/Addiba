# ADDIBA — reconstruction technique v1

Date : 28 novembre 2026  
Projet Supabase cible : `qbbmjdaagsaffvowpbek`  
Dépôt : `kisbedoanna932-stack/ADDIBA`

## Périmètre installé

- 12 tables métier dans `public`, avec RLS activée.
- 34 politiques RLS.
- Fonctions d'autorisation dans le schéma privé `private`.
- Création automatique du profil à l'inscription.
- Création de la demande entreprise à partir des métadonnées d'inscription et rattachement du demandeur comme propriétaire.
- Validation des entreprises requise avant l'accès professionnel.
- Marques initiales : ZAAMARKET, ALTEVA, TURINEX.
- Bucket `addiba-documents` privé, limite de 50 Mo.
- Lecture publique limitée aux projets marqués `public_visible = true`.
- Compte fondateur vérifié dans `profils`.

## Interfaces ajoutées

- `espace-fondateur.html` : tableau de bord fondateur, entreprises, marques, projets, finances, documents et messages.
- `projets.html` : vitrine publique des projets publiés.
- Formulaire de contact connecté à `messages_contact`.
- Connexion redirigée vers l'espace fondateur lorsque le rôle est `fondateur`.

## Migrations enregistrées dans Supabase

1. `secure_internal_rls_event_function`
2. `addiba_core_schema_security_v1`
3. `addiba_company_owner_and_profile_hardening`
4. `addiba_rls_policy_optimization_and_indexes`
5. `addiba_company_approval_access_gate`
6. `fix_signup_company_creation_trigger`
7. `enable_public_project_read_access_safely`
8. `allow_safe_anonymous_membership_predicate_for_public_projects`

## Contrôles effectués

- 12/12 tables avec RLS activée.
- 34 politiques RLS.
- 3 marques initialisées.
- 1 profil fondateur.
- 2 triggers attendus.
- Bucket documentaire privé présent.
- Lecture publique des projets accordée au rôle `anon` avec filtrage RLS.
- Aucune Edge Function déployée à ce stade.

## Points à terminer avant mise en production

- Activer la protection des mots de passe compromis dans Supabase Auth (avertissement de sécurité encore présent).
- Faire des tests réels dans le navigateur avec les rôles fondateur, entreprise en attente, entreprise approuvée et visiteur anonyme.
- Ajouter les migrations SQL sources versionnées dans ce dépôt après export contrôlé du schéma.
- Finaliser les espaces professionnels, RH et gestion avancée.
- Vérifier les paramètres de domaine, HTTPS et déploiement Hostinger.
- Mettre en place sauvegardes, surveillance et procédure de restauration.

## Important

Cette reconstruction est une nouvelle base. Elle ne restaure pas les anciennes données de l'ancien projet Supabase. Ne supprimez pas l'ancien projet tant que sa sauvegarde et sa migration n'ont pas été vérifiées.
