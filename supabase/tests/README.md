# Tests pgTAP — sécurité de base

Ces tests vérifient uniquement le catalogue PostgreSQL : activation RLS et présence de policies.

## Exécution sûre
1. Reconstruire une base locale/sandbox à partir des migrations versionnées et confirmer que le schéma correspond au projet cible.
2. Vérifier la version de la Supabase CLI avec `supabase --version` et consulter `supabase test db --help`.
3. Activer pgTAP uniquement dans la base locale si nécessaire.
4. Exécuter `supabase test db`.
5. Conserver la sortie expurgée avec commit, date UTC et version CLI.

## Limites
- Ne jamais exécuter sur la base de production.
- Ces tests ne prouvent pas l'isolation entre utilisateurs, l'autorisation des RPC, la sécurité Edge, ni la conformité ASVS.
- Si le schéma local n'est pas reproductible à partir des migrations, arrêter et réconcilier les sources avant les tests d'autorisation.
- Aucun test n'est réputé réussi avant exécution et conservation de sa sortie.
