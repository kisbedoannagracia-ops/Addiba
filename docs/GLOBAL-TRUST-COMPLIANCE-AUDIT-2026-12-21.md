# ADDIBA — constats techniques GLOBAL TRUST & COMPLIANCE
**Date de collecte : 21 décembre 2026 (UTC).**  
**Périmètre :** dépôt GitHub `main` et projet Supabase ADDIBA actuellement accessible en lecture seule. Ce rapport n'est ni un audit d'intrusion, ni une certification, ni une preuve de conformité.

## Résumé
- Projet Supabase accessible : état `ACTIVE_HEALTHY`, PostgreSQL 17.12.
- 26 tables du schéma `public` observées; RLS activée sur les 26.
- 26 tables ont au moins une policy RLS; aucune table publique contrôlée n'est dépourvue de policy.
- 19 migrations enregistrées côté Supabase; seulement 2 fichiers SQL de migration présents dans le dépôt.
- Deux Edge Functions actives : `addiba-web-search` (v23, `verify_jwt=false`) et `addiba-ai-assistant` (v2, `verify_jwt=true`).
- Des écarts de configuration entre le dépôt et le projet Supabase doivent être réconciliés avant tout déploiement.

## Constats prioritaires

### A1 — Référence Supabase du frontend non alignée
Le fichier `src/core/supabase-config.js` sur `main` référence l'ancien projet `anvbm...`, qui n'est pas accessible dans cette session. Le projet `qbb...` actuellement accessible est bien actif et les journaux des dernières 24 heures montrent des appels authentifiés réussis vers lui depuis l'ancien domaine GitHub Pages `kisbedoanna932-stack.github.io`. Il existe donc un écart entre le fichier de configuration versionné sur `main` et le trafic observé en production. Il faut confirmer le domaine canonique et l'environnement public exact avant de modifier la production.

**Action proposée :** PR #279, brouillon uniquement. Elle propose l'URL et la clé publishable du projet accessible. Ne pas fusionner avant confirmation du backend de production et réconciliation des migrations.

### A2 — Champ de relation entreprise incohérent
Le frontend `src/domains/auth/auth.js` filtre `membres_entreprises` sur `utilisateur_id`. Le schéma actuellement inspecté expose `user_id`. Cela peut empêcher le chargement de l'appartenance d'un compte à une entreprise.

**Action proposée :** correction isolée dans la PR #279 (`user_id`). Valider le parcours réel avec comptes de test avant fusion.

### A3 — Historique des migrations non reproductible depuis le dépôt
Supabase déclare 19 migrations appliquées. Le dépôt contient deux fichiers SQL dans `supabase/migrations/`; leurs objets et schémas (`addiba_internal.*`) ne correspondent pas aux helpers observés dans la base (`private.*`). Les noms/versions ne permettent pas de reconstituer les 19 scripts exacts.

**Action obligatoire :** récupérer les scripts exacts depuis l'historique source ou les sauvegardes, comparer les définitions et les empreintes, puis valider une restauration isolée. Ne jamais réinitialiser la base active ni fabriquer des migrations à partir de leurs seuls noms.

### A4 — Origine CORS à confirmer avant migration de domaine
Les fonctions Edge actives autorisent `https://kisbedoanna932-stack.github.io`. Les journaux récents montrent que ce domaine est encore effectivement utilisé et que plusieurs appels API au projet `qbb...` aboutissent en HTTP 200. Aucun appel depuis `https://kisbedoannagracia-ops.github.io` n'a été observé dans l'échantillon des dernières 24 heures. L'origine actuelle n'est donc pas déclarée incorrecte : il faut d'abord confirmer quel domaine est le domaine canonique. Ne pas remplacer l'origine sur la seule base du nouveau lien GitHub Pages.

**Action :** versionner les sources exactes des fonctions, confirmer les domaines réellement utilisés, puis tester OPTIONS et les appels authentifiés/non authentifiés en préproduction avant tout redéploiement.

### A5 — Recherche Web sans JWT ni limite de débit visible
`addiba-web-search` est active avec `verify_jwt=false`. La source consultée utilise une clé Tavily côté serveur et n'expose pas de contrôle d'authentification applicatif ni de limitation de débit. L'endpoint peut donc être appelé directement, indépendamment du contrôle CORS, avec un risque d'abus de quota.

**Action :** définir le niveau d'accès voulu (public ou connecté), ajouter une limitation de débit côté serveur, quotas et journalisation minimisée; tester les abus avant activation.

### A6 — Fournisseur IA ADDIBA différent de l'OpenAI attendu
La fonction active `addiba-ai-assistant` attend le secret `GROQ_API_KEY` et appelle l'API Groq avec le modèle `openai/gpt-oss-120b`. Elle ne lit pas `OPENAI_API_KEY`. Le code impose un JWT, ce qui est positif, mais aucun contrôle de débit par utilisateur n'est visible dans la source consultée.

**Action :** décider explicitement du fournisseur cible. Si OpenAI est retenu, préparer une version dédiée avec `OPENAI_API_KEY`, modèle validé dans la documentation OpenAI courante, limites d'usage et tests. Ne jamais copier les secrets dans Git ou les rapports.

### A7 — Protection contre les mots de passe compromis désactivée
Supabase Security Advisor signale `auth_leaked_password_protection` comme désactivée.

**Action :** activer lorsque le plan/configuration le permet; documenter tout blocage tarifaire et prévoir une mesure compensatoire.

### A8 — Erreurs runtime visibles dans les journaux récents
Dans l'échantillon des dernières 24 heures du projet `qbb...`, les appels à `/rest/v1/membres_entreprises` ont renvoyé 17 réponses HTTP 400. Le code versionné utilise `utilisateur_id`, alors que la table actuelle contient `user_id`; l'incohérence est cohérente avec ces erreurs et la correction proposée figure dans la PR #279.

Le même échantillon montre 51 réponses HTTP 404 sur `/rest/v1/rpc/addiba_founder_vault_is_owner`. Aucun objet PostgreSQL de ce nom n'a été trouvé dans les fonctions du projet. Il faut identifier l'appelant, retrouver le contrat attendu et rétablir une fonction/RPC uniquement après revue de son besoin et de ses permissions; ne pas créer une RPC privilégiée simplement pour faire disparaître le 404.

La fonction `addiba-web-search` a enregistré 90 réponses HTTP 200 et 3 réponses HTTP 502 dans l'échantillon consulté. Cela confirme son utilisation réelle, mais ne remplace pas un test fonctionnel ni une analyse des erreurs fournisseur.

## Résultats de contrôles de base
- RLS : 26/26 tables publiques activées; 26/26 ont au moins une policy.
- Privilèges : le rôle `authenticated` ne dispose pas du privilège SQL UPDATE sur la table `profils` ni sur la colonne `role`; le scénario direct d'auto-promotion par UPDATE n'est donc pas autorisé par ces privilèges.
- Helpers privés : fonctions `SECURITY DEFINER` observées avec `search_path` vide; les helpers métier refusent l'exécution à `anon` et sont exécutables par `authenticated`.
- Storage : bucket `addiba-documents` privé; limite 50 MiB; aucun type MIME autorisé n'est configuré au niveau du bucket. Les policies filtrent le bucket et les dossiers propriétaires; une revue de validation réelle du contenu reste nécessaire.
- Security Advisor : protection contre mots de passe compromis désactivée.
- Performance Advisor : 14 clés étrangères sans index couvrant; 2 policies avec appels Auth réévalués par ligne sur `notifications`; 33 index signalés inutilisés; 3 groupes de policies permissives multiples sur ALTEVA. Ne pas supprimer ni ajouter d'index sans analyse de charge.
- Health Advisor : aucun finding renvoyé lors de cette collecte.
- Données : les nombres de lignes retournés par l'inventaire ne sont pas reproduits dans ce rapport.

## Dépendances, tests et CI
- `src/core/supabase-client.js` importe `@supabase/supabase-js@2` sans version mineure/patch figée.
- `package.json` déclare Node.js `>=24`; le workflow `quality.yml` utilise Node.js 22.
- `tests/README.md` décrit les catégories de tests mais indique qu'aucun test n'est encore déclaré exécuté.
- Le workflow qualité exécute des contrôles statiques et un build de bundle mobile; il ne remplace pas les tests Auth/RLS multi-comptes, les tests E2E ou l'audit WCAG manuel.
- Le service worker met en cache les ressources du site; il exclut explicitement les routes API, Auth et Storage de la stratégie de cache.

## Actions à exécuter dans l'ordre
1. Confirmer quel projet Supabase sert réellement le site public et obtenir l'accès en lecture seule à l'ancien projet référencé.
2. Réconcilier les 19 migrations du projet avec les fichiers SQL versionnés.
3. Corriger et tester le champ `user_id` avec des comptes fictifs.
4. Versionner les sources Edge Functions, corriger CORS et ajouter des limites d'usage.
5. Décider du fournisseur IA et valider les secrets côté serveur sans les exposer.
6. Ajouter des tests automatiques unitaires, intégration, multi-comptes, stockage et E2E.
7. Exécuter l'audit WCAG 2.2 AA automatique et manuel.
8. Corriger les alertes performance après mesure, sans suppression préventive d'index.
9. Tester restauration et reprise en environnement isolé.
10. Déployer seulement après revue humaine, approbation explicite et plan de retour arrière.

## Limites
Aucun test d'intrusion, test multi-comptes réel, test de restauration, test WCAG complet ou test navigateur de bout en bout n'a été exécuté. Aucune modification Supabase, aucun changement de données et aucun déploiement n'ont été effectués pendant cette collecte.
