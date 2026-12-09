-- "Auswahl zurücksetzen" in Settings: clears the student's class, subjects and
-- Art teacher so the app asks for them again. Grades, quizzes and XP are not touched.
create or replace function public.reset_my_choices()
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  update public.profiles set school_class = null, electives = null, art_teacher = null where user_id = auth.uid();
end;
$$;
revoke execute on function public.reset_my_choices() from public, anon;
grant execute on function public.reset_my_choices() to authenticated;
