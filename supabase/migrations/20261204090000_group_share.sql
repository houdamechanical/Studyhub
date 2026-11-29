-- "NC in Gruppen teilen": group leaderboards only show members who allow it –
-- in all their groups, or only in the groups they pick.
--
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- Safe to run again.
--
--  * profiles.share_in_groups: share in ALL my groups (off by default – nobody's
--    NC shows up in a group, class groups included, until they choose).
--  * community_members.share_nc: share in THIS group only ("bestimmte Gruppen").
--  * set_group_share(): turns that per-group switch on/off for your own membership.
--  * get_community_board(): members who don't share are left out; you always
--    see your own line. Sharing with single friends is separate and unchanged.

alter table public.profiles add column if not exists share_in_groups boolean not null default false;
alter table public.community_members add column if not exists share_nc boolean not null default false;

create or replace function public.set_group_share(p_community uuid, p_on boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  update public.community_members set share_nc = coalesce(p_on, false)
  where community_id = p_community and user_id = auth.uid();
  if not found then
    raise exception 'not a member' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.set_group_share(uuid, boolean) from public, anon;
grant execute on function public.set_group_share(uuid, boolean) to authenticated;

create or replace function public.get_community_board(p_community uuid, p_subject text, p_semester text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_community_member(p_community) then
    raise exception 'not a member' using errcode = '42501';
  end if;
  return public.board_json(coalesce((
    select jsonb_agg(jsonb_build_object('user_id', user_id, 'value', score, 'extra', n))
    from (
      select sp.user_id, avg(sp.points) / 15 as score, sum(sp.n)::int as n
      from public.subject_points(p_semester) sp
      join public.community_members m on m.user_id = sp.user_id and m.community_id = p_community
      join public.profiles pr on pr.user_id = sp.user_id
      where (p_subject is null or sp.subject = p_subject)
        and (pr.share_in_groups or m.share_nc or sp.user_id = auth.uid())
      group by sp.user_id
    ) t
  ), '[]'::jsonb));
end;
$$;
