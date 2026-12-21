# Constat de sécurité — ancien parcours FINANCE intégré à ADDIBA

**Date :** 21 décembre 2026  
**Périmètre :** dépôt `kisbedoannagracia-ops/Addiba`, branche `main` observée en lecture seule.  
**Statut :** constat confirmé par inspection du code ; aucune correction appliquée dans ce dépôt.

## Fichiers concernés

- `pages/finance/connexion.html` charge `src/domains/finance/scripts/connexion-rest.js`.
- `src/domains/finance/scripts/connexion-rest.js` appelle directement `/auth/v1/token?grant_type=password` sur l'ancien projet Supabase `anvbmvrsvulcikkewzrz`.
- Le script persiste manuellement `access_token` et `refresh_token` dans `localStorage` sous la clé `sb-anvbmvrsvulcikkewzrz-auth-token`.

## Risques et limites

Cette implémentation contourne le flux normal du client Supabase Auth et ne démontre pas le respect du niveau MFA/AAL2. Elle appartient à une ancienne section FINANCE intégrée dans le dépôt ADDIBA ; son usage actuel et ses liens entrants doivent être cartographiés avant toute suppression ou redirection.

## Actions requises

1. Cartographier les liens entrants et confirmer si cette ancienne section est encore utilisée.
2. Supprimer le mécanisme REST/password-grant et le stockage manuel des jetons dans une correction isolée, après vérification du parcours de remplacement.
3. Préserver le client Auth officiel et les contrôles MFA/AAL2.
4. Ajouter des tests de non-régression : absence de password grant direct, absence de stockage manuel, connexion, déconnexion, expiration/renouvellement et MFA.
5. Tester uniquement dans un environnement de test avant toute publication.

## Garde-fous

Aucune donnée secrète n'a été consultée. Aucun changement Supabase n'a été réalisé. Aucune interface, couleur ou logique métier n'a été modifiée. Aucune fusion ni publication n'est autorisée par ce constat.

## Référentiels

- OWASP ASVS 5.0.0 : exigences de vérification de l'authentification, de la gestion de session et du contrôle d'accès à sélectionner précisément dans le catalogue versionné.
- NIST CSF 2.0 : Govern, Identify, Protect, Detect, Respond, Recover ; enregistrer le risque, son propriétaire, son traitement et ses preuves.
- WCAG 2.2 AA : vérifier séparément le formulaire de connexion, ses libellés, messages d'erreur, focus et usage clavier ; ce constat de sécurité ne vaut pas audit d'accessibilité.

Issue de suivi : à relier après création.
