create table churches (
    id uuid primary key,
    slug varchar(120) not null unique,
    name varchar(255) not null
);

create table songs (
    id uuid primary key,
    church_id uuid not null references churches(id),
    artist varchar(255) not null,
    bpm integer not null,
    musical_key varchar(8) not null,
    title varchar(255) not null
);

create index idx_songs_church_title on songs(church_id, title);

create table song_slides (
    song_id uuid not null references songs(id) on delete cascade,
    position integer not null,
    content varchar(2000),
    primary key (song_id, position)
);

create table song_tags (
    song_id uuid not null references songs(id) on delete cascade,
    position integer not null,
    tag varchar(255),
    primary key (song_id, position)
);

create table service_plans (
    id uuid primary key,
    church_id uuid not null references churches(id),
    leader varchar(255) not null,
    location varchar(255) not null,
    starts_at timestamp not null,
    status varchar(30) not null,
    title varchar(255) not null
);

create index idx_service_plans_church_date on service_plans(church_id, starts_at);

create table service_items (
    id uuid primary key,
    church_id uuid not null references churches(id),
    service_plan_id uuid not null references service_plans(id) on delete cascade,
    detail varchar(255) not null,
    duration_seconds integer not null,
    position integer not null,
    title varchar(255) not null,
    type varchar(30) not null
);
