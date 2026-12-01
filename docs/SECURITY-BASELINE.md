# Socle de sécurité — ADDIBA

Ce document définit les exigences minimales à appliquer avant toute mise en production. Il ne constitue pas une certification ni un audit de sécurité.

## Identité et accès
- Authentification gérée par Supabase Auth.
- Vérification de session et gestion explicite des états de chargement/expiration.
- Accès professionnel accordé uniquement après approbation.
- Rôles et appartenance vérifiés côté serveur/base de données.
- Principe du moindre privilège pour chaque rôle.

## Base de données
- RLS activé sur toute table contenant des données privées ou professionnelles.
- Policies testées avec les rôles anon, authenticated, fondateur, responsable et membre concernés.
- Les fonctions SECURITY DEFINER doivent avoir un search_path fixé, des droits EXECUTE minimaux et une revue de leur définition.
- Ne jamais faire confiance à un identifiant entreprise ou rôle envoyé uniquement par le navigateur.
- Migrations SQL versionnées, relues et testées avant application.

## Secrets et stockage
- La clé Supabase anon/publishable peut être utilisée côté client selon la configuration RLS.
- La clé service_role et tout secret privé restent exclusivement côté serveur et dans un gestionnaire de secrets.
- Bucket documents privé; accès par politiques et URL signées à durée limitée si nécessaire.
- Ne pas enregistrer de mots de passe, jetons ou données financières sensibles dans les logs.

## Application et exploitation
- HTTPS obligatoire en production.
- Validation des entrées côté client et côté serveur.
- Protection contre XSS, injections, CSRF lorsque le modèle d'authentification le nécessite, et abus de formulaires.
- Limitation de débit et contrôles anti-automatisation pour les actions exposées.
- Journaliser les actions administratives importantes sans exposer de données sensibles.
- Prévoir sauvegardes, restauration testée, mises à jour et procédure de réponse aux incidents.

## Contrôles avant lancement
- Tests RLS positifs et négatifs par rôle.
- Tests d'inscription, approbation, refus, révocation et séparation entre entreprises.
- Vérification des règles Storage.
- Analyse des dépendances et absence de secrets dans l'historique Git.
- Revue manuelle des parcours sensibles et test de restauration.

**Statut :** exigences de conception initiales. Aucun de ces contrôles n'est déclaré réussi par la création de ce document.
