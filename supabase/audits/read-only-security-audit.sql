-- ADDIBA — audit de sécurité Supabase en lecture seule
-- Exécuter dans Supabase SQL Editor. Cette requête ne modifie aucune donnée,
-- policy, fonction, table, index ou configuration.
-- Le résultat est un unique document JSONB pour faciliter son archivage.

WITH public_tables AS (
  SELECT c.oid, n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind IN ('r', 'p')
),
policies AS (
  SELECT *
  FROM pg_policies
  WHERE schemaname = 'public'
),
multiple_policies AS (
  SELECT tablename, cmd, roles, count(*) AS policy_count,
         jsonb_agg(policyname ORDER BY policyname) AS policy_names
  FROM policies
  GROUP BY tablename, cmd, roles
  HAVING count(*) > 1
),
public_definers AS (
  SELECT p.oid, n.nspname, p.proname,
         pg_get_function_identity_arguments(p.oid) AS arguments,
         p.proacl AS execute_acl,
         p.proconfig AS function_config,
         pg_get_functiondef(p.oid) AS definition
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.prosecdef
),
-- Toutes les fonctions du schéma interne sont listées, y compris celles qui
-- ne sont pas SECURITY DEFINER : un helper non SECURITY DEFINER serait une
-- dérive de configuration que cet audit doit rendre visible et non masquer.
internal_helpers AS (
  SELECT p.oid, n.nspname, p.proname,
         pg_get_function_identity_arguments(p.oid) AS arguments,
         p.prosecdef AS is_security_definer,
         p.proacl AS execute_acl,
         p.proconfig AS function_config,
         pg_get_functiondef(p.oid) AS definition
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'addiba_internal'
)
SELECT jsonb_pretty(jsonb_build_object(
  'generated_at_utc', now() AT TIME ZONE 'UTC',
  'scope', 'Read-only metadata audit; no changes performed.',
  'public_tables_without_rls',
    (SELECT coalesce(jsonb_agg(format('%I.%I', nspname, relname)
                               ORDER BY nspname, relname), '[]'::jsonb)
     FROM public_tables WHERE NOT relrowsecurity),
  'public_table_count', (SELECT count(*) FROM public_tables),
  'public_table_count_with_rls', (SELECT count(*) FROM public_tables WHERE relrowsecurity),
  'public_policies',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'table', tablename, 'name', policyname, 'roles', roles,
       'command', cmd, 'using', qual, 'with_check', with_check
     ) ORDER BY tablename, policyname), '[]'::jsonb) FROM policies),
  'policies_with_unrestricted_true_predicate',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'table', tablename, 'name', policyname, 'roles', roles,
       'command', cmd, 'using', qual, 'with_check', with_check
     ) ORDER BY tablename, policyname), '[]'::jsonb)
     FROM policies WHERE qual = 'true' OR with_check = 'true'),
  'update_policies_without_with_check',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'table', tablename, 'name', policyname, 'roles', roles, 'using', qual
     ) ORDER BY tablename, policyname), '[]'::jsonb)
     FROM policies WHERE cmd = 'UPDATE' AND with_check IS NULL),
  'multiple_permissive_policy_groups',
    (SELECT coalesce(jsonb_agg(to_jsonb(m) ORDER BY tablename, cmd), '[]'::jsonb)
     FROM multiple_policies m),
  'public_security_definer_functions',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'name', proname, 'arguments', arguments,
       'execute_acl', execute_acl, 'configuration', function_config,
       'definition', definition
     ) ORDER BY proname), '[]'::jsonb) FROM public_definers),
  'internal_helpers',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'name', proname, 'arguments', arguments,
       'is_security_definer', is_security_definer,
       'execute_acl', execute_acl, 'configuration', function_config,
       'definition', definition
     ) ORDER BY proname), '[]'::jsonb) FROM internal_helpers),
  'public_views',
    (SELECT coalesce(jsonb_agg(jsonb_build_object(
       'name', c.oid::regclass::text, 'options', c.reloptions,
       'definition', pg_get_viewdef(c.oid, true)
     ) ORDER BY c.oid::regclass::text), '[]'::jsonb)
     FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relkind = 'v')
));
