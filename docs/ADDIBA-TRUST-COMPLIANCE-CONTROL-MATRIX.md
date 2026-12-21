# ADDIBA — matrice opérationnelle de contrôles TRUST & COMPLIANCE

**Référentiels obligatoires de travail :** OWASP ASVS 5.0.0, NIST CSF 2.0, WCAG 2.2 niveau AA.  
**État initial :** matrice créée ; contrôles détaillés ci-dessous non évalués sauf preuve explicitement référencée.  
**Périmètre :** application ADDIBA, API, authentification, espaces particuliers/entreprises/fondateur, intégrations et services associés.

## Règles de preuve et de statut

Chaque contrôle reçoit un identifiant stable, un périmètre, un propriétaire, une méthode, une date, un résultat, une preuve expurgée et un ticket correctif. Statuts autorisés : **NON ÉVALUÉ**, **RÉUSSI (preuve)**, **ÉCHEC**, **BLOQUÉ**, **NON APPLICABLE (justification approuvée)**. Aucun contrôle non exécuté ne peut être marqué réussi. Une alerte d'outil n'est pas à elle seule une preuve d'exploitation.

## Matrice de contrôle

| ID | Référence | Domaine | Vérification attendue | Preuve minimale |
|---|---|---|---|---|
| ADD-SEC-01 | ASVS 5.0.0 | Authentification | Inscription, connexion, récupération, changement de mot de passe, erreurs et limitation des tentatives | Tests automatisés + traces expurgées |
| ADD-SEC-02 | ASVS 5.0.0 | Sessions | Expiration, révocation, rotation, cookies/tokens et déconnexion | Tests de session |
| ADD-SEC-03 | ASVS 5.0.0 | Autorisations | Contrôle serveur de chaque rôle et action ; refus par défaut | Tests négatifs par rôle |
| ADD-SEC-04 | ASVS 5.0.0 | Isolation | Deux comptes et deux entreprises fictifs ; interdiction d'accès croisé aux objets | Tests RLS/API inter-tenant |
| ADD-SEC-05 | ASVS 5.0.0 | API | Authentification, autorisation objet/fonction, validation, limites de débit, CORS et erreurs | Tests API + revue de configuration |
| ADD-SEC-06 | ASVS 5.0.0 | Données/secrets | Minimisation, chiffrement approprié, absence de secrets dans client/dépôt/logs | Scan secrets + revue des flux |
| ADD-SEC-07 | ASVS 5.0.0 | Journaux | Traces d'actions sensibles sans secrets ni données excessives | Tests de journalisation |
| ADD-SEC-08 | ASVS 5.0.0 | Dépendances | Détection des vulnérabilités et procédure de mise à jour | Rapports de scan datés |
| ADD-NIST-GOV | NIST CSF 2.0 | GOVERN | Politique, responsabilités, fournisseurs, risques et acceptation des exceptions | Registre approuvé |
| ADD-NIST-ID | NIST CSF 2.0 | IDENTIFY | Inventaire actifs/API/données, classification et cartographie des flux | Inventaire versionné |
| ADD-NIST-PR | NIST CSF 2.0 | PROTECT | Accès, sensibilisation, sauvegardes, protection des données et maintenance | Configurations et tests |
| ADD-NIST-DE | NIST CSF 2.0 | DETECT | Journaux, alertes, détection d'anomalies et surveillance | Scénarios d'alerte testés |
| ADD-NIST-RS | NIST CSF 2.0 | RESPOND | Triage, escalade, confinement, communication et conservation des preuves | Exercice d'incident |
| ADD-NIST-RC | NIST CSF 2.0 | RECOVER | Sauvegarde restaurable, continuité, reprise et retour d'expérience | Test de restauration |
| ADD-A11Y-01 | WCAG 2.2 AA | Perceptible | Alternatives textuelles, contrastes, sous-titres si médias, structure et reflow | Rapport automatisé + revue humaine |
| ADD-A11Y-02 | WCAG 2.2 AA | Opérable | Clavier, focus visible/non masqué, ordre logique, cibles tactiles et absence de piège clavier | Parcours clavier/téléphone |
| ADD-A11Y-03 | WCAG 2.2 AA | Compréhensible | Langue déclarée, libellés, instructions, erreurs et aide cohérente | Tests formulaires |
| ADD-A11Y-04 | WCAG 2.2 AA | Robuste | HTML sémantique, noms/rôles/valeurs et compatibilité technologies d'assistance | Tests navigateur/lecteur d'écran |

## Ordre d'exécution

1. Inventorier routes, rôles, API, tables, fonctions Edge, fournisseurs et données.
2. Établir une matrice de traçabilité complète entre chaque exigence ASVS applicable et le composant concerné.
3. Exécuter scans statiques/dépendances/secrets et contrôles de configuration en lecture seule.
4. Reconstituer une base locale/sandbox fidèle aux migrations ; tester RLS et refus d'accès avec comptes fictifs.
5. Tester les API et parcours d'authentification avec données synthétiques.
6. Tester WCAG 2.2 AA par axe automatisé puis clavier, zoom, mobile et lecteur d'écran.
7. Exécuter un exercice NIST de détection/réponse et un test de restauration.
8. Corriger dans des branches isolées, ajouter tests de non-régression, revue puis approbation avant toute fusion/déploiement.

## Garde-fous

- Aucun changement d'interface, couleur, parcours ou fonction métier dans cette matrice.
- Aucun accès ou test destructif sur la production.
- Ne pas modifier les travaux des contributeurs sans revue.
- Aucun secret ni donnée personnelle réelle dans les preuves.
- Les changements de configuration Auth, RLS ou API nécessitent une proposition de correction séparée et une validation avant application.
- Les tests automatisés ne remplacent ni tests manuels ni audit indépendant.
- Cette matrice ne constitue pas une attestation de conformité.

## Dépendances actuellement connues

- L'exécution pgTAP est bloquée jusqu'à reconstruction fiable du schéma à partir des migrations.
- L'identifiant Supabase communiqué pour ADDIBA n'est pas actuellement autorisé dans la connexion utilisée ; ne pas substituer un autre projet.
- Les contrôles d'isolation multi-comptes, API et WCAG restent à exécuter.
