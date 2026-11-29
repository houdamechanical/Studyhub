-- "Noten in Gruppen teilen": group leaderboards only show members who allow it.
--
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- Safe to run again.
--
--  * profiles.share_in_groups: off by default – nobody's NC shows up in a group
--    (class groups included) until they switch it on in Settings.
--  * get_community_board(): members who don't share are left out; you always
--    see your own line. Sharing with single friends is separate and unchanged.

alter table public.profiles add column if not exists share_in_groups boolean not null default false;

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
        and (pr.share_in_groups or sp.user_id = auth.uid())
      group by sp.user_id
    ) t
  ), '[]'::jsonb));
end;
$$;
