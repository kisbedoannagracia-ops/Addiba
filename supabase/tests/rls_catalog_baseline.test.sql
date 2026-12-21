begin;
-- Catalogue uniquement : aucune donnée métier n'est lue ou modifiée.
-- Exécution locale/sandbox seulement.
create extension if not exists pgtap with schema extensions;
select plan(3);
select ok(exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p')), 'Le schéma public contient des tables à contrôler');
select is((select count(*)::bigint from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and not c.relrowsecurity), 0::bigint, 'Toutes les tables publiques activent RLS');
select is((select count(*)::bigint from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and not exists(select 1 from pg_policy p where p.polrelid=c.oid)), 0::bigint, 'Chaque table publique possède au moins une policy RLS explicite');
select * from finish();
rollback;
