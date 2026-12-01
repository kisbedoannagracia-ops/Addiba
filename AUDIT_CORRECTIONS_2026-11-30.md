# ADDIBA — corrections issues de l’audit technique

Date : 30 novembre 2026  
Branche : `corrections-audit-addiba-2026-11`

## Corrections de compatibilité réalisées

- Authentification et espace entreprise : utilisation de `membres_entreprises.utilisateur_id` au lieu de `user_id`; suppression de la lecture de `profils.entreprise_id`, colonne absente.
- Projets : utilisation de `projets.est_public` pour l’affichage public et la publication depuis l’espace fondateur. Le formulaire HTML et le code utilisent maintenant le même nom.
- Contact : enregistrement et lecture via `contact_messages`; retrait du champ `categorie` et du champ `telephone` non présents dans cette table.
- Documents : utilisation de `documents.chemin_fichier`, `categorie` et `created_by`; suppression des colonnes non présentes (`storage_path`, `type_mime`, `taille_octets`, `uploaded_by`, `visibilite`). Les fichiers restent dans le bucket privé `addiba-documents`.
- Ressources humaines : utilisation de `dirigeants.poste` et `employes.date_recrutement`; retrait des champs non disponibles tels que `departement` et `date_embauche` en base.
- Finances : retrait de `created_by` sur `transactions_financieres`, catégorie renseignée par défaut, et retrait du type `transfert` du formulaire afin de conserver les types pris en charge (`revenu`, `depense`).
- ALTEVA : remplacement de l’appel RPC inexistant `creer_demande_alteva` par une insertion dans `addiba_service_requests`, avec les colonnes réelles et l’association au compte connecté lorsqu’il existe.
- Espace entreprise : suppression des champs de profil non persistables (ville, adresse, description) et correction des champs documents/RH.

## Contrôles effectués

- Vérification de syntaxe JavaScript par compilation statique des sept modules modifiés : tous passent ce contrôle.
- Relecture des noms de colonnes problématiques dans les modules corrigés.
- Les modifications sont isolées sur une branche et proposées en pull request pour revue.

## Points qui restent à valider avant production

- Tests navigateur complets avec comptes fondateur, entreprise approuvée, entreprise en attente et visiteur anonyme.
- Parcours de bout en bout : inscription, approbation, connexion, création/publication de projet, message de contact, dépôt/téléchargement de document, opérations financières, demande ALTEVA.
- Vérification des valeurs exactes de statuts et contraintes métier en conditions réelles.
- Reconstitution contrôlée des migrations : le dépôt ne contient pas l’historique complet des migrations déjà appliquées au projet Supabase. Ne pas exécuter les migrations actuelles du dépôt sur la base de production sans réconciliation préalable.
- Revue des alertes Supabase (protection contre les mots de passe compromis désactivée, index de clés étrangères manquants et politiques RLS à optimiser).

## Limites de cette PR

Aucune migration SQL n’est appliquée. Aucune donnée, politique RLS, fonction, clé ou configuration du projet Supabase de production n’est modifiée. Aucun déploiement Hostinger n’est effectué. Les contrôles statiques ne remplacent pas les tests d’intégration ni un audit de sécurité indépendant.
