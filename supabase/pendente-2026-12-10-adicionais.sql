-- ============================================================
-- PENDENTE (NÃO APLICADO): Adicionais como receita ligada a uma reserva — 10/12/2026
-- Pessoa extra, pet ou outro valor cobrado à parte do hóspede (ex.: Pix na chegada).
-- Aplicar só com o OK do André; depois de aplicar e testar (membro, outro usuário, sem login),
-- mover este bloco para o fim do schema.sql e apagar este arquivo.
-- Enquanto não for aplicado, o painel funciona normalmente e só esconde os adicionais.
-- ============================================================
create table if not exists public.adicionais (
  id uuid primary key default gen_random_uuid(),
  reserva_ref text not null check (reserva_ref ~ '^(airbnb|fora):[A-Za-z0-9-]{3,64}$'),
  data date not null,
  tipo text not null check (tipo in ('Pessoa extra', 'Pet', 'Outro')),
  descricao text not null default '' check (char_length(descricao) <= 200),
  valor numeric not null check (valor > 0),
  criado_em timestamptz not null default now(),
  editado_em timestamptz,
  criado_por uuid default auth.uid()
);
alter table public.adicionais enable row level security;
revoke all on public.adicionais from anon;
grant select, insert, update, delete on public.adicionais to authenticated;
create policy membros_tudo on public.adicionais for all to authenticated
  using ((select privado.eh_membro())) with check ((select privado.eh_membro()));
create index if not exists adicionais_reserva_ref on public.adicionais (reserva_ref);
alter publication supabase_realtime add table public.adicionais;
