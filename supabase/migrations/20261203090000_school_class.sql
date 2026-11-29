-- Class (11a–11d) and one group per class.
--
-- Run once in Supabase: Dashboard → SQL Editor → paste this file → Run.
-- Safe to run again.
--
--  * profiles.school_class: the student's class, asked once in the app
--  * communities.class_key: marks the four class groups ("Klasse 11a" …)
--  * set_my_class(): saves the class and puts the student into that class's
--    group (and out of the other class groups). The group is created the first
--    time someone picks that class; it belongs to the admin, so nobody can
--    delete it by accident.

alter table public.profiles add column if not exists school_class text;
alter table public.profiles drop constraint if exists profiles_school_class_valid;
alter table public.profiles add constraint profiles_school_class_valid
  check (school_class is null or school_class in ('11a', '11b', '11c', '11d'));

alter table public.communities add column if not exists class_key text;
alter table public.communities drop constraint if exists communities_class_key_valid;
alter table public.communities add constraint communities_class_key_valid
  check (class_key is null or class_key in ('11a', '11b', '11c', '11d'));
create unique index if not exists communities_class_key_idx on public.communities (class_key) where class_key is not null;

-- Class groups can't be deleted from the app (only normal groups by their creator).
drop policy if exists "communities: creator deletes" on public.communities;
create policy "communities: creator deletes" on public.communities for delete to authenticated
  using (created_by = (select auth.uid()) and class_key is null);

create or replace function public.set_my_class(p_class text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid   uuid := auth.uid();
  v_id    uuid;
  v_owner uuid;
  v_code  text;
  v_abc   text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if p_class is null or p_class not in ('11a', '11b', '11c', '11d') then
    raise exception 'invalid class' using errcode = '22023';
  end if;

  update public.profiles set school_class = p_class where user_id = v_uid;
  if not found then
    raise exception 'no profile' using errcode = 'P0002';
  end if;

  -- Changed class: leave the other class groups.
  delete from public.community_members m
  using public.communities c
  where m.community_id = c.id
    and m.user_id = v_uid
    and c.class_key is not null
    and c.class_key <> p_class;

  select id into v_id from public.communities where class_key = p_class;
  if v_id is null then
    select user_id into v_owner from public.admins limit 1;
    v_owner := coalesce(v_owner, v_uid);
    loop
      v_code := '';
      for i in 1..6 loop
        v_code := v_code || substr(v_abc, 1 + floor(random() * length(v_abc))::int, 1);
      end loop;
      begin
        insert into public.communities (name, code, created_by, class_key)
        values ('Klasse ' || p_class, v_code, v_owner, p_class)
        returning id into v_id;
        exit;
      exception when unique_violation then
        -- someone else created this class group at the same moment, or the code was taken
        select id into v_id from public.communities where class_key = p_class;
        exit when v_id is not null;
      end;
    end loop;
  end if;

  insert into public.community_members (community_id, user_id) values (v_id, v_uid)
  on conflict do nothing;
  return jsonb_build_object('id', v_id, 'class', p_class);
end;
$$;
revoke execute on function public.set_my_class(text) from public, anon;
grant execute on function public.set_my_class(text) to authenticated;

-- 11d's Art course is always McCombie's: label the 11d Art exam accordingly.
update public.school_exams set title = 'mcm'
where subject = 'kunst' and classes = '11d' and coalesce(title, '') = '';
