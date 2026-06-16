delete from service_items
where service_plan_id in (
    select id from service_plans
    where church_id = '00000000-0000-0000-0000-000000000001'
      and title = 'Reunión Dominical'
      and starts_at = timestamp '2026-06-21 10:00:00'
);

delete from service_plans
where church_id = '00000000-0000-0000-0000-000000000001'
  and title = 'Reunión Dominical'
  and starts_at = timestamp '2026-06-21 10:00:00';

delete from song_slides where song_id in (
    select id from songs
    where church_id = '00000000-0000-0000-0000-000000000001'
      and (
        (title = 'Tu Fidelidad' and artist = 'Majo y Dan')
        or (title = 'Digno y Santo' and artist = 'Christine D''Clario')
        or (title = 'La Bondad de Dios' and artist = 'Essential Worship')
      )
);

delete from song_tags where song_id in (
    select id from songs
    where church_id = '00000000-0000-0000-0000-000000000001'
      and (
        (title = 'Tu Fidelidad' and artist = 'Majo y Dan')
        or (title = 'Digno y Santo' and artist = 'Christine D''Clario')
        or (title = 'La Bondad de Dios' and artist = 'Essential Worship')
      )
);

delete from songs
where church_id = '00000000-0000-0000-0000-000000000001'
  and (
    (title = 'Tu Fidelidad' and artist = 'Majo y Dan')
    or (title = 'Digno y Santo' and artist = 'Christine D''Clario')
    or (title = 'La Bondad de Dios' and artist = 'Essential Worship')
  );

delete from churches
where id = '00000000-0000-0000-0000-000000000001'
  and not exists (select 1 from songs where church_id = churches.id)
  and not exists (select 1 from service_plans where church_id = churches.id);
