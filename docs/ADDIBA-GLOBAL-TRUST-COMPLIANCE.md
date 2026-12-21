# ADDIBA GLOBAL TRUST & COMPLIANCE — socle de gouvernance

**Statut :** proposition documentaire — non implémentée, non auditée et non certifiée.  
**Date :** 21 décembre 2026  
**Périmètre :** plateforme ADDIBA et services qui lui sont rattachés.

## 1. Objectif

Définir un cadre commun de sécurité, de résilience, de protection des données et d'accessibilité pour ADDIBA. Ce document ajoute des exigences de gouvernance sans remplacer les spécifications existantes, sans modifier l'interface et sans présumer de la conformité actuelle.

Référentiels de travail :
- **OWASP ASVS 5.0.0** : exigences vérifiables de sécurité applicative. Le niveau ASVS applicable sera déterminé par fonctionnalité et risque ; aucune revendication de niveau n'est faite à ce stade.
- **NIST Cybersecurity Framework 2.0** : gouvernance, identification, protection, détection, réponse et rétablissement.
- **WCAG 2.2** : objectif de conception et de vérification d'accessibilité, avec WCAG 2.2 niveau AA comme cible de travail, sans déclaration de conformité avant audit.

## 2. Principes non négociables

1. Préserver le code, les interfaces, les couleurs, les parcours et les travaux existants. Toute modification fonctionnelle ou visuelle nécessite une proposition distincte et une approbation.
2. Ne jamais écraser, supprimer ou réécrire le travail d'un contributeur sans revue explicite.
3. Appliquer le moindre privilège, la séparation des rôles et la défense en profondeur.
4. Ne jamais placer de secret, clé privée, jeton, mot de passe ou donnée personnelle réelle dans le dépôt, les journaux ou les preuves publiques.
5. Toute affirmation de sécurité ou conformité doit être reliée à un contrôle exécuté, une date, un résultat et une preuve vérifiable.
6. Les contrôles automatisés complètent, mais ne remplacent pas, les revues humaines, tests manuels et audits indépendants.

## 3. ADDIBA GLOBAL TRUST & COMPLIANCE

Le module central est une cible fonctionnelle à concevoir séparément. Ce document ne l'implémente pas et ne l'ajoute pas à l'interface actuelle.

### Registre de contrôles
Chaque contrôle doit comporter :
- identifiant unique et référentiel/source ;
- exigence et composant concerné ;
- criticité et justification ;
- responsable et fréquence ;
- méthode de vérification (automatisée ou manuelle) ;
- statut : non évalué, conforme vérifié, écart constaté, bloqué ou non applicable justifié ;
- date du dernier contrôle et prochaine échéance ;
- preuve liée, empreinte/intégrité si disponible ;
- ticket correctif, échéance et historique des décisions.

### Registre des risques et incidents
Suivre les risques, vulnérabilités, incidents, impact, priorité, responsable, mesures temporaires, correction, validation de fermeture et leçons apprises. Les données sensibles doivent rester dans un espace protégé avec accès journalisé.

### Preuves et rapports
Les preuves doivent être datées, attribuées, traçables, minimisées et protégées contre l'altération. Les rapports doivent distinguer clairement :
- contrôles prévus ;
- contrôles exécutés ;
- contrôles réussis ;
- contrôles échoués ou non exécutés ;
- exceptions acceptées et leur date d'expiration.

Un tableau de bord ne doit jamais afficher « conforme » sur la seule base d'une configuration supposée ou d'un contrôle non exécuté.

## 4. Domaines de contrôle prioritaires

### Gouvernance et inventaire
- inventaire des applications, API, données, fournisseurs, environnements et propriétaires ;
- classification des données et cartographie des flux ;
- analyse de risque avant toute nouvelle fonctionnalité ou intégration ;
- gestion des changements avec revue et retour arrière documenté.

### Identité et accès
- authentification robuste et gestion sécurisée des sessions ;
- autorisations côté serveur, vérifiées à chaque opération sensible ;
- moindre privilège, séparation des rôles et revue périodique des comptes ;
- protection des opérations d'administration et journalisation des actions critiques.

### Application, API et données
- validation des entrées et encodage des sorties ;
- protections contre les vulnérabilités web et API pertinentes ;
- contrôle d'accès objet et tests d'isolation entre comptes/organisations ;
- chiffrement en transit et au repos selon le contexte ;
- gestion, rotation et révocation des secrets ;
- politiques de conservation, suppression et minimisation des données.

### Détection, réponse et résilience
- journaux sans secrets ni données excessives ;
- alertes exploitables et surveillance des événements sensibles ;
- procédure d'incident, escalade, communication et conservation des preuves ;
- sauvegardes, tests de restauration et objectifs de reprise documentés ;
- suivi des dépendances et correctifs de sécurité.

### Accessibilité WCAG 2.2
- navigation clavier et focus visible ;
- structure sémantique, titres et libellés explicites ;
- contrastes, zoom/reflow et alternatives textuelles ;
- messages d'erreur compréhensibles et aides à la saisie ;
- tests automatisés complétés par vérifications manuelles au clavier et avec technologies d'assistance.

## 5. Portes de validation avant mise en production

Aucune fonctionnalité sensible ne doit être déclarée prête sur la seule base de ce document. Avant déploiement, exiger selon le risque :
1. revue de code et de configuration ;
2. tests unitaires, intégration, autorisation et non-régression ;
3. scans de dépendances, secrets et vulnérabilités ;
4. tests manuels de sécurité et d'accessibilité ;
5. preuves conservées et écarts critiques corrigés ;
6. approbation explicite et plan de retour arrière.

Les contrôles doivent être exécutés dans un environnement autorisé, sans perturber les utilisateurs ni les données de production.

## 6. Plan de mise en œuvre proposé

- **Étape 0 — inventaire :** confirmer l'état réel des dépôts, environnements, intégrations et contrôles existants.
- **Étape 1 — cartographie :** établir une matrice ASVS / NIST CSF 2.0 / WCAG 2.2 adaptée aux composants ADDIBA.
- **Étape 2 — preuves :** exécuter les contrôles non intrusifs, enregistrer les résultats et qualifier les écarts.
- **Étape 3 — remédiation :** proposer chaque correction dans une branche isolée avec tests et revue.
- **Étape 4 — module :** concevoir puis prototyper ADDIBA GLOBAL TRUST & COMPLIANCE dans une branche dédiée, après validation de l'architecture, des rôles et de la protection des preuves.
- **Étape 5 — assurance :** audit indépendant lorsque nécessaire ; publier uniquement les résultats réellement démontrés.

## 7. Critères d'acceptation de cette proposition

- aucun fichier existant n'est remplacé ;
- aucune interface ni fonctionnalité n'est modifiée ;
- aucune donnée réelle, clé ou secret n'est ajouté ;
- les statuts de conformité restent « non évalué » jusqu'à preuve ;
- chaque implémentation ultérieure est isolée, testée et soumise à revue.

## 8. Sources de référence

- OWASP Application Security Verification Standard (ASVS) : https://owasp.org/www-project-application-security-verification-standard/
- NIST Cybersecurity Framework 2.0 : https://www.nist.gov/cyberframework
- W3C Web Content Accessibility Guidelines (WCAG) 2.2 : https://www.w3.org/TR/WCAG22/

Ce document est un cadre de travail interne. Il ne constitue ni une certification, ni un avis juridique, ni une preuve que les contrôles sont déjà en place.
