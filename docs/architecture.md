# Arquitetura

## Visão geral

```
GitHub Pages (público, sem dados)          Supabase (projeto bvralcbsvnzioqdqlxwd)
index.html  tema.js  config.js             Auth (senha ou link por e-mail; cadastro público desligado)
auth.js ──── login, carga, ponte de dados ─► Postgres com RLS (só os 3 e-mails de usuarios_permitidos)
app.js  ──── telas, gráficos, lançamentos   Storage: bucket privado "anexos"
estilo.css   sw.js (avisos no celular)      Edge Functions: avisos, calendario
manifest.json  icones/  vendor/            pg_cron: avisos-diarios, calendario-airbnb
```

## Arquivos

| Arquivo | Papel |
|---|---|
| `index.html` | Casca, CSP, manifesto do app, ordem dos scripts |
| `tema.js` | Aplica claro/escuro antes do CSS (evita piscar) |
| `config.js` | URL do Supabase e chave pública |
| `auth.js` | Login, leitura das tabelas, monta `window.DADOS`, ponte `window.claude` (db e anexos), preferências, avisos (Web Push), sincronizar calendário |
| `app.js` | Seções (`SECOES`, `PG.*`), gráficos (Chart.js), lançamento (`abreLancamento`), calendário, notificações do sino |
| `estilo.css` | Tokens de cor (claro e `[data-esquema=escuro]`) e componentes |
| `sw.js` | Recebe push e abre a tela certa; não guarda cache |
| `supabase/schema.sql` | Histórico do banco (sem dados) |
| `supabase/functions/*` | Código das Edge Functions publicadas |

A ponte `window.claude` existe para o mesmo `app.js` rodar no site (Supabase) e no artefato do Claude (banco do próprio artefato).

## Dados

| Tabela | Conteúdo | Quem lê/escreve |
|---|---|---|
| `meses`, `anos`, `config` | Totais dos relatórios do Airbnb | Membros |
| `reservas_airbnb` | Reservas, resoluções e créditos do Airbnb (com hóspede e horários) | Membros |
| `reservas` | Reservas por fora (hóspede, datas, horários, valor, canal, contato) | Membros |
| `custos` | Custos, com vínculo opcional `reserva_ref` (`airbnb:<código>` ou `fora:<id>`) | Membros |
| `bloqueios` | Reservas e bloqueios lidos do iCal do Airbnb | Membros leem; servidor grava |
| `preferencias` | Tema e ordem do Início por pessoa | Cada um a sua |
| `inscricoes_push` | Aparelhos que recebem avisos | Cada um os seus |
| `push_segredos`, `calendario_fontes`, `avisos_enviados` | Chaves, tokens e controle de envio | Só o servidor |

## Decisões

- **Sem build e sem framework:** um arquivo de app em JS puro, servido como está. Simples de publicar no GitHub Pages; custo: `app.js` grande (ver `docs/quality.md`).
- **Ganhos e taxas só com dados do Airbnb;** reservas por fora entram em Início, Reservas, Calendário, ocupação do mês e avisos.
- **Ocupação do calendário** desconta os dias bloqueados, como o Airbnb.
- **Avisos:** a Edge Function `avisos` gera as chaves VAPID no servidor; o `pg_cron` chama às 8h07 de Brasília com um segredo lido do banco.
- **Calendário:** a Edge Function `calendario` lê o iCal do Airbnb a cada 3 horas e publica um iCal das reservas por fora (sem nomes) para o Airbnb bloquear as datas.
