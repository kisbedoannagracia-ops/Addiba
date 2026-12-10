-- Restrict internal authorization helpers to authenticated users.
-- Keep anonymous read access limited to projects explicitly published by the founder.
--
-- The helpers live in the addiba_internal schema, which must stay out of the
-- schemas exposed by the PostgREST API. Revoking schema usage from anon and
-- public, and execute from those roles, keeps the helpers callable only by
-- authenticated users from policies RLS and RPC.

drop policy if exists projets_select_access on public.projets;
drop policy if exists projets_public_read on public.projets;
drop policy if exists projets_authenticated_read on public.projets;

create policy projets_public_read
on public.projets
for select
to anon
using (public_visible is true);

create policy projets_authenticated_read
on public.projets
for select
to authenticated
using (
  public_visible is true
  or (select addiba_internal.est_fondateur())
  or (
    entreprise_id is not null
    and (select addiba_internal.est_membre_entreprise(entreprise_id))
  )
  or (
    marque_id is not null
    and (select addiba_internal.est_responsable_marque(marque_id))
  )
);

revoke usage on schema addiba_internal from public, anon;
grant usage on schema addiba_internal to authenticated;

revoke execute on function addiba_internal.est_fondateur() from anon, public;
revoke execute on function addiba_internal.est_membre_entreprise(uuid) from anon, public;
revoke execute on function addiba_internal.est_responsable_marque(bigint) from anon, public;

grant execute on function addiba_internal.est_fondateur() to authenticated;
grant execute on function addiba_internal.est_membre_entreprise(uuid) to authenticated;
grant execute on function addiba_internal.est_responsable_marque(bigint) to authenticated;
