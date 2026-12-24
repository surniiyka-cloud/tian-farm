-- Run only when the game owner approves the new server-side feature.
-- Bounded aggregate. Every matching row contributes at least one, so scanning
-- at most 12 positive contributors is enough to cap progress exactly at 12.
-- No ids, names, sessions, tokens, saves, or individual counts are returned.
begin;
create or replace function public.farm_community_goal(p_event_key text)
returns integer
language sql stable security invoker
set search_path = ''
as $$
 select case when p_event_key ~ '^20[0-9]{2}-(new-year|spring|may|harvest)$'
 then least(12, coalesce(sum(t.contribution),0))::integer else 0 end
 from (
   select least(40,case
     when (state #>> array['special','events',p_event_key,'count']) ~ '^[1-9][0-9]?$'
     then (state #>> array['special','events',p_event_key,'count'])::integer
     else 0 end) as contribution
   from public.farm_players
   where p_event_key ~ '^20[0-9]{2}-(new-year|spring|may|harvest)$'
     and (state #>> array['special','events',p_event_key,'count']) ~ '^[1-9][0-9]?$'
   limit 12
 ) t;
$$;
revoke all on function public.farm_community_goal(text) from public, anon, authenticated;
grant execute on function public.farm_community_goal(text) to service_role;
commit;
-- Verify only after deployment (privilege checks expose no user data):
-- SELECT has_function_privilege('anon','public.farm_community_goal(text)','EXECUTE') AS anon,
--        has_function_privilege('authenticated','public.farm_community_goal(text)','EXECUTE') AS authenticated,
--        has_function_privilege('service_role','public.farm_community_goal(text)','EXECUTE') AS service_role;
