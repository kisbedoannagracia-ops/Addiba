# ADDIBA — registre d'exécution GLOBAL TRUST & COMPLIANCE

**État :** inventaire documentaire initial; contrôles techniques non réexécutés le 21 décembre 2026. Ce registre complète les documents existants sans les remplacer.

## Périmètre inventorié
L'architecture documentée comprend pages publiques/privées, domaines métier, client Supabase, fonctions Edge, migrations SQL, scripts, tests et PWA/mobile. Références à préserver : `docs/ARCHITECTURE.md`, `docs/SECURITY-BASELINE.md`, `docs/SECURITY-AUDIT-2026-11-30.md`, `docs/ROLE-MATRIX.md`.

## Constats historiques à revalider
Les chiffres suivants sont issus de l'audit du 30 novembre 2026, pas d'une mesure actuelle :
- 147 policies RLS; RLS activée sur les tables publiques contrôlées.
- Une policy SELECT permissive sur `taux_change`; deux policies SELECT identiques sur `profils`.
- 38 groupes de policies permissives multiples signalés; 18 policies avec appels Auth réévalués par ligne.
- 32 clés étrangères sans index couvrant signalées; 37 index signalés inutilisés.
- `public.test_addiba` signalée sans clé primaire.
- Deux RPC SECURITY DEFINER accessibles à authenticated nécessitent une revue continue.
- Protection contre les mots de passe compromis désactivée selon l'audit.
- Tests multi-comptes et restauration non exécutés dans l'audit cité.

**Règle :** ne supprimer ni policy, ni index, ni table, ni fonction sur la seule base d'une alerte. Rejouer les contrôles en lecture seule, comparer les définitions, tester les rôles et mesurer l'impact avant toute PR corrective.

## Cartographie de travail
| Domaine | OWASP ASVS 5.0.0 | NIST CSF 2.0 | WCAG 2.2 |
|---|---|---|---|
| Identité/sessions | Authentification, session, récupération | PR.AA | Libellés, erreurs, authentification accessible |
| Autorisations | Contrôle d'accès, isolation objet | PR.AA | États compréhensibles |
| API/entrées | Validation, encodage, API | PR.PS | Aide à la saisie, erreurs |
| Données/secrets | Cryptographie, stockage, configuration | PR.DS | Alternatives et protection de l'information |
| Détection/incidents | Journaux, erreurs | DE.CM, RS.MA | Notifications accessibles |
| Résilience | Disponibilité, dépendances | PR.IR, RC.RP | Zoom, reflow, clavier |
| Gouvernance | Vérification transversale | GV, ID | Conception inclusive |

Cette cartographie est initiale; elle ne constitue pas un mapping exhaustif ASVS ni une preuve de conformité.

## Champs obligatoires pour chaque contrôle
ID unique; référentiel et version; exigence; composant; scénario; criticité; propriétaire; méthode; fréquence; environnement; commit/version; résultat attendu et observé; date UTC; exécutant; preuve minimisée; empreinte SHA-256 si pertinente; ticket; approbateur; échéance.

Statuts : **Non évalué**, **Conforme vérifié** (preuve suffisante et revue), **Écart constaté**, **Bloqué**, **Non applicable justifié**. Interdiction de marquer conforme un contrôle non exécuté. Ne jamais stocker secrets, jetons, mots de passe ou données personnelles dans Git ou rapports publics.

## Plan complet
1. Inventorier pages, scripts, fonctions, tables, policies, buckets, workflows, dépendances et responsables.
2. Cartographier les flux de données, finalités, classifications, accès et durées de conservation.
3. Contrôler statiquement dépendances, secrets, configurations, scripts SQL et workflows.
4. Tester les autorisations avec scénarios anon, utilisateur, entreprise A/B, membre, responsable et fondateur; tester les refus.
5. Tester validation, XSS, injections, CSRF selon le modèle, sessions, abus API et limites.
6. Auditer WCAG 2.2 automatiquement puis manuellement : clavier, focus, zoom/reflow, contrastes, formulaires et technologies d'assistance.
7. Tester sauvegardes/restauration en environnement isolé, reprise, surveillance et réponse aux incidents.
8. Corriger par lots cohérents dans branches dédiées, avec tests, revue et PR.
9. Concevoir le module central indépendamment : registre de contrôles, risques/incidents, remédiations, approbations, preuves privées, rapports filtrés et journal append-only.
10. Déployer seulement après revue, preuves, approbation explicite et plan de retour arrière.

## Architecture et garde-fous
Les collecteurs doivent être en lecture seule par défaut, avec permissions explicites. Les preuves sont privées, minimisées, datées, traçables et protégées contre l'altération. Rôles et accès vérifiés côté serveur/RLS. Les rapports séparent mesures, déclarations manuelles et éléments non vérifiés.

Aucun changement de code, interface, couleur, parcours, Supabase, RLS, données, secrets, DNS ou déploiement n'est autorisé par ce document. Aucun test destructif en production. Le travail existant et celui des contributeurs doit être préservé.

## État réel
Ce registre est documentaire. Aucun contrôle ASVS complet, audit WCAG, test d'intrusion, test de restauration ou audit indépendant n'est déclaré effectué par sa création.
