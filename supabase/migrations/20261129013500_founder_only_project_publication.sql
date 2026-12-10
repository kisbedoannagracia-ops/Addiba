-- ADDIBA: seul le fondateur peut rendre un projet visible publiquement.
-- Les autres rôles peuvent continuer à gérer les projets selon leurs politiques RLS,
-- mais ne peuvent ni publier ni dépublier un projet.
--
-- Le contrôle du rôle fondateur est délégué à addiba_internal.est_fondateur()
-- (SECURITY DEFINER, search_path vide) : une seule définition du rôle fondateur
-- pour les policies RLS et ce déclencheur.
-- Ce déclencheur est SECURITY DEFINER pour ne pas dépendre des policies RLS
-- sur public.profils lors de la lecture du rôle. Il doit être créé et possédé
-- par le propriétaire de public.profils (postgres).
--
-- Le schéma des helpers d'autorisation est addiba_internal : il ne doit pas
-- figurer dans les schémas exposés par l'API PostgREST.

drop function if exists private.enforce_founder_public_project_visibility();

create or replace function addiba_internal.enforce_founder_public_project_visibility()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.public_visible is true
       and not (select addiba_internal.est_fondateur()) then
      raise exception 'Seul le fondateur ADDIBA peut publier un projet.'
        using errcode = '42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.public_visible is distinct from old.public_visible
       and not (select addiba_internal.est_fondateur()) then
      raise exception 'Seul le fondateur ADDIBA peut modifier la visibilité publique d’un projet.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function addiba_internal.enforce_founder_public_project_visibility() from public;
revoke all on function addiba_internal.enforce_founder_public_project_visibility() from anon;
revoke all on function addiba_internal.enforce_founder_public_project_visibility() from authenticated;

drop trigger if exists projets_founder_public_visibility_only on public.projets;
create trigger projets_founder_public_visibility_only
before insert or update of public_visible on public.projets
for each row
execute function addiba_internal.enforce_founder_public_project_visibility();

comment on function addiba_internal.enforce_founder_public_project_visibility()
is 'Empêche les utilisateurs non fondateurs de publier ou dépublier les projets ADDIBA.';
