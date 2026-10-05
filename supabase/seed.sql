-- Phase 1 metadata only; full community and learning fixtures belong to Phase 2.
insert into public.topics(slug,title,category,introduction,is_published,is_development_seed) values
('free-will-qadr','Free Will & Qadr','Theology','Divine decree, human agency, and the questions between them.',true,true),
('hadith-preservation','The preservation of hadith','Hadith','Transmission, memory, and the development of a scholarly discipline.',true,true),
('al-andalus','Al-Andalus','History','A meeting place of languages, ideas, and intellectual traditions.',true,true),
('charity','The ethics of giving','Ethics','Charity, responsibility, and the common good.',true,true),
('prophethood','Prophethood','Qur’an','Revelation, messengers, and moral responsibility.',true,true),
('islamic-finance','Islamic finance','Fiqh','Trade, fairness, and differing approaches to financial ethics.',true,true),
('women-in-islam','Women in Islam','Society','Texts, interpretive traditions, and historical experiences.',true,true),
('islamic-philosophy','Reason & revelation','Philosophy','Questions at the meeting of philosophy and theology.',true,true),
('islamic-golden-age','Cultures of knowledge','Civilisation','Books, translation, and institutions of learning.',true,true)
on conflict(slug) do nothing;
insert into public.sources(id,category,title,reference,source_url,is_published,is_development_seed)
values('30000000-0000-4000-8000-000000000049','QURAN','Surah Al-Qamar','Qur’an 54:49','https://quran.com/54/49',true,true)
on conflict(id) do nothing;
insert into public.quran_verses(id,source_id,surah,ayah)
values('31000000-0000-4000-8000-000000000049','30000000-0000-4000-8000-000000000049',54,49)
on conflict(id) do nothing;
insert into public.topic_sources(topic_id,source_id)
select id,'30000000-0000-4000-8000-000000000049' from public.topics where slug='free-will-qadr'
on conflict do nothing;
