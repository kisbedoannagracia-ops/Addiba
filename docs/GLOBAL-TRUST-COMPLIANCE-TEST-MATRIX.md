# ADDIBA — Matrice d'exécution GLOBAL TRUST & COMPLIANCE

Version de travail : 21 décembre 2026. Ce registre est un plan de tests, pas une attestation. Tous les contrôles commencent à NON TESTÉ jusqu'à preuve datée et reproductible.

## Référentiels et règles
- OWASP ASVS 5.0.0 : exigences applicatives sélectionnées selon les composants réellement utilisés.
- NIST CSF 2.0 : Govern, Identify, Protect, Detect, Respond, Recover.
- W3C WCAG 2.2 niveau AA : interface web et mobile.
- États : NON TESTÉ, À TESTER, ÉCHEC, CORRECTION EN COURS, RÉUSSI AVEC PREUVE, NON APPLICABLE (JUSTIFIÉ).
- Tester les refus autant que les accès autorisés ; employer des comptes et données fictifs.
- Aucun test destructif sur la production ; aucune clé, session, donnée personnelle ou secret dans les preuves.
- Préserver l'interface, les couleurs et le code métier. Toute correction doit être ciblée et approuvée.

## 1. Périmètre à confirmer
Site web/PWA et application mobile ; Supabase Auth, PostgreSQL, RLS, RPC, Edge Functions et Storage ; espaces particuliers, entreprises, fondateur et administration ; compte unique et lien ADDIBA FINANCE ; Assistant IA et recherche web ; déploiement, dépendances, secrets, journaux, sauvegardes et tiers.

## 2. Matrice OWASP ASVS 5.0.0

| ID | Contrôle à exécuter | Preuve attendue | État |
|---|---|---|---|
| A-01 | Inventorier actifs, données, flux et frontières de confiance | Cartographie versionnée | NON TESTÉ |
| A-02 | Tester inscription, connexion, confirmation, récupération, déconnexion et expiration | Cas positifs/négatifs | NON TESTÉ |
| A-03 | Vérifier sessions côté serveur et révocation | Tests avant/après révocation | NON TESTÉ |
| A-04 | Vérifier chaque action selon rôle et permissions serveur | Matrice rôle/action et 401/403 | NON TESTÉ |
| A-05 | Tester l'isolation de deux utilisateurs et deux entreprises | Accès croisés refusés | NON TESTÉ |
| A-06 | Tester les policies RLS avec anon et authenticated sur chaque table concernée | Résultats SQL/API par rôle | NON TESTÉ |
| A-07 | Revoir fonctions SECURITY DEFINER, search_path, EXECUTE et paramètres | Revue SQL et tests négatifs | NON TESTÉ |
| A-08 | Tester XSS, injections, traversée de chemin et validation d'entrée | Rapport non destructif | NON TESTÉ |
| A-09 | Vérifier HTTPS, CORS, CSP, HSTS, cookies et en-têtes | Analyse des réponses HTTP | NON TESTÉ |
| A-10 | Tester quotas, limitation de débit et abus des API exposées | Tests contrôlés et seuils | NON TESTÉ |
| A-11 | Scanner secrets, variables, historique Git et journaux | Rapport expurgé | NON TESTÉ |
| A-12 | Tester uploads : taille, signature réelle, type, nom, stockage privé et autorisation | Fichiers autorisés/interdits | NON TESTÉ |
| A-13 | Vérifier dépendances, vulnérabilités et chaîne de build | Rapport dépendances/SBOM | NON TESTÉ |
| A-14 | Tester CSRF si le modèle de session l'exige et sécurité des liens profonds | Tests ciblés | NON TESTÉ |
| A-15 | Tester l'Assistant IA : authentification, isolation des données, injection de prompt et quotas | Tests adversariaux fictifs | NON TESTÉ |
| A-16 | Vérifier erreurs et logs sans données sensibles | Échantillons expurgés | NON TESTÉ |
| A-17 | Tester migrations, sauvegarde, restauration et retour arrière | Procès-verbal isolé | NON TESTÉ |

## 3. Matrice NIST CSF 2.0

| Fonction | Activités | Preuve | État |
|---|---|---|---|
| GOVERN | Responsables des risques, approbations, fournisseurs, règles et tolérance au risque | Registre approuvé | À TESTER |
| IDENTIFY | Inventaire actifs/données, dépendances, flux, menaces et criticité | Inventaire daté | À TESTER |
| PROTECT | MFA selon risque, moindre privilège, sauvegardes, durcissement et protection des données | Configurations et tests | À TESTER |
| DETECT | Alertes d'authentification, abus API, erreurs et changements administratifs | Alertes simulées | À TESTER |
| RESPOND | Qualification, confinement, communication, préservation des preuves et correction | Exercice documenté | À TESTER |
| RECOVER | Restauration, vérification d'intégrité et retour au service | Test de reprise | À TESTER |

### Procédure de réponse aux incidents
1. Déclarer l'incident, attribuer un identifiant et un responsable.
2. Qualifier gravité, périmètre, données et services touchés.
3. Contenir sans détruire les preuves : révoquer une session/clé compromise ou isoler un endpoint selon procédure.
4. Préserver journaux et horodatages avec accès restreint.
5. Évaluer les obligations légales et contractuelles de notification.
6. Corriger la cause racine et tester la non-régression.
7. Restaurer depuis une sauvegarde vérifiée si nécessaire.
8. Produire un rapport post-incident et suivre les actions.

Exercice à programmer en environnement de test : compte entreprise compromis et abus de l'API de recherche.

## 4. Matrice WCAG 2.2 niveau AA

| Critère | Test concret | Preuve | État |
|---|---|---|---|
| 1.1.1 | Alternatives textuelles pertinentes ; images décoratives ignorées | DOM + lecteur d'écran | NON TESTÉ |
| 1.3.1 | Titres, labels, tableaux et relations sémantiques | Inspection DOM | NON TESTÉ |
| 1.3.4 | Portrait et paysage sans perte de fonction | Test téléphone | NON TESTÉ |
| 1.4.3 | Contraste texte normal ≥ 4,5:1 ; grand texte ≥ 3:1 | Rapport de contraste | NON TESTÉ |
| 1.4.4 | Zoom texte 200 % sans perte | Test navigateur | NON TESTÉ |
| 1.4.10 | Redistribution à 320 CSS px sans défilement horizontal injustifié | Test responsive | NON TESTÉ |
| 1.4.11 | Contraste composants/états ≥ 3:1 lorsque requis | Mesures | NON TESTÉ |
| 1.4.12 | Espacement du texte sans coupure ni chevauchement | Test navigateur | NON TESTÉ |
| 2.1.1 | Toutes les fonctions utilisables au clavier | Parcours clavier | NON TESTÉ |
| 2.1.2 | Aucun piège clavier dans menus et modales | Parcours clavier | NON TESTÉ |
| 2.4.3 | Ordre du focus logique | Parcours clavier | NON TESTÉ |
| 2.4.7 | Focus visible | Captures | NON TESTÉ |
| 2.4.11 | Focus non entièrement masqué | Test petit écran | NON TESTÉ |
| 2.5.3 | Nom accessible contient le libellé visible | Lecteur d'écran | NON TESTÉ |
| 2.5.8 | Cibles ≥ 24×24 CSS px ou exception applicable | Mesures DOM | NON TESTÉ |
| 3.3.1 | Erreurs identifiées en texte | Tests formulaires | NON TESTÉ |
| 3.3.2 | Champs avec labels et instructions explicites | Inspection DOM | NON TESTÉ |
| 3.3.3 | Aide de correction lorsque connue | Tests formulaires | NON TESTÉ |
| 3.3.8 | Authentification accessible | Tests connexion | NON TESTÉ |
| 4.1.2 | Nom, rôle, valeur et état annoncés | NVDA/TalkBack | NON TESTÉ |
| 4.1.3 | Messages de statut annoncés sans déplacement forcé du focus | Lecteur d'écran | NON TESTÉ |

Préserver les couleurs de marque. Si un contraste est insuffisant, proposer une correction locale sans changement global de palette, puis obtenir validation. Les scans automatisés seuls ne suffisent pas.

## 5. Séparation des rôles
Créer des comptes fictifs : particulier, entreprise membre, entreprise externe en attente, opérateur, consultation, administrateur et fondateur. Pour chaque rôle, tester lecture, création, modification, suppression, export, recherche, téléchargement et accès direct URL/API. Vérifier notamment qu'une entreprise ne peut jamais accéder aux données d'une autre et qu'un compte externe en attente reste bloqué.

## 6. Modèle obligatoire de preuve
Pour chaque contrôle : ID, version du code, environnement, date UTC, rôle fictif, préconditions, étapes, résultat attendu/obtenu, preuve expurgée, statut, gravité, responsable, ticket et résultat du retest. Ne joindre aucun secret, jeton ou donnée client.

## 7. Critères de sortie avant publication
Aucun défaut critique/élevé non traité sans acceptation formelle du risque ; tests RLS et inter-entreprises réussis ; authentification et révocation vérifiées ; WCAG 2.2 AA manuel et automatisé terminé pour le périmètre déclaré ; procédure incident et restauration exercées ; résultats CodeQL revus ; approbation du propriétaire avant fusion/déploiement.

**État global : EN COURS. Aucune conformité ASVS, NIST CSF ou WCAG 2.2 AA n'est revendiquée.**
