-- ADDIBA: seul le fondateur peut rendre un projet visible publiquement.
-- Les autres rôles peuvent continuer à gérer les projets selon leurs politiques RLS,
-- mais ne peuvent ni publier ni dépublier un projet.
create or replace function private.enforce_founder_public_project_visibility()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_is_founder boolean;
begin
  select exists (
    select 1
    from public.profils p
    where p.id = (select auth.uid())
      and p.role = 'fondateur'
  ) into v_is_founder;

  if tg_op = 'INSERT' then
    if new.public_visible is true and not v_is_founder then
      raise exception 'Seul le fondateur ADDIBA peut publier un projet.'
        using errcode = '42501';
    end if;
  elsif tg_op = 'UPDATE' then
    if new.public_visible is distinct from old.public_visible
       and not v_is_founder then
      raise exception 'Seul le fondateur ADDIBA peut modifier la visibilité publique d’un projet.'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_founder_public_project_visibility() from public;
revoke all on function private.enforce_founder_public_project_visibility() from anon;
revoke all on function private.enforce_founder_public_project_visibility() from authenticated;

drop trigger if exists projets_founder_public_visibility_only on public.projets;
create trigger projets_founder_public_visibility_only
before insert or update of public_visible on public.projets
for each row
execute function private.enforce_founder_public_project_visibility();

comment on function private.enforce_founder_public_project_visibility()
is 'Empêche les utilisateurs non fondateurs de publier ou dépublier les projets ADDIBA.';
