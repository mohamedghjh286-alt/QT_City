-- QT City V1: تهيئة تسجيل اللاعب والمحفظة وقراءة ساعة العالم.
-- شغّل مرة واحدة. لا يحذف أو يعيد إنشاء أي جدول أو بيانات.

create or replace function public.handle_new_qt_city_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare base_username text; final_username text;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username',split_part(coalesce(new.email,'player'),'@',1)),'[^a-zA-Z0-9_]','','g'));
  if base_username is null or length(base_username)<3 then base_username:='player'; end if;
  final_username := left(base_username,18)||'_'||left(replace(new.id::text,'-',''),5);
  insert into public.player_profiles(id,username,display_name)
  values(new.id,final_username,coalesce(nullif(new.raw_user_meta_data->>'display_name',''),nullif(new.raw_user_meta_data->>'username',''),final_username))
  on conflict(id) do nothing;
  insert into public.player_wallets(player_id,balance) values(new.id,0)
  on conflict(player_id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created_qt_city on auth.users;
create trigger on_auth_user_created_qt_city after insert on auth.users
for each row execute procedure public.handle_new_qt_city_user();

create or replace function public.get_world_settings()
returns table(id integer,game_day_seconds integer,world_started_at timestamptz,paused boolean)
language sql stable security definer set search_path = public
as $$ select ws.id,ws.game_day_seconds,ws.world_started_at,ws.paused from public.world_settings ws where ws.id=1 limit 1; $$;

revoke all on function public.get_world_settings() from public;
grant execute on function public.get_world_settings() to anon,authenticated;
