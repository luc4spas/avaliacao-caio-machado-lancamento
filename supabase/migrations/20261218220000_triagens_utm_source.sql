-- Origem do lead para medir campanha/criativo sem enviar dado de saúde
-- para plataformas de anúncio. Valores vêm da URL pública de entrada.
alter table public.triagens
  add column if not exists utm_source text not null default '',
  add column if not exists utm_medium text not null default '',
  add column if not exists utm_campaign text not null default '',
  add column if not exists utm_content text not null default '';

alter table public.triagens
  add constraint triagens_utm_source_length check (length(utm_source) <= 120),
  add constraint triagens_utm_medium_length check (length(utm_medium) <= 120),
  add constraint triagens_utm_campaign_length check (length(utm_campaign) <= 120),
  add constraint triagens_utm_content_length check (length(utm_content) <= 120);
