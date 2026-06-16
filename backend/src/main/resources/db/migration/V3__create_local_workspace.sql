insert into churches (id, slug, name)
select '00000000-0000-0000-0000-000000000001', 'local-workspace', 'Mi iglesia'
where not exists (
    select 1 from churches where id = '00000000-0000-0000-0000-000000000001'
);
