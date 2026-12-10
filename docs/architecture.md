# Arquitetura

## Visão geral

```
GitHub Pages (público, sem dados)          Supabase (projeto bvralcbsvnzioqdqlxwd)
index.html  tema.js  config.js             Auth (senha ou link por e-mail; cadastro público desligado)
auth.js ──── login, carga, ponte de dados ─► Postgres com RLS (só os 3 e-mails de usuarios_permitidos)
js/     ──── telas, gráficos, lançamentos   Storage: bucket privado "anexos"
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
| `js/*.js` | Painel em scripts clássicos que dividem o escopo global, carregados por `auth.js` (lista `SCRIPTS_APP`) nesta ordem: `base` (utilitários, componentes, gráficos), `estado` (`SECOES`, `PG`, reservas e custos), `lancamento` (`abreLancamento`), `notificacoes` (sino e preferências), `telas/<id>.js` (uma por seção, preenche `PG[id]`), `inicio-arrastar`, `navegacao` (por último: monta o menu e desenha a primeira tela) |
| `estilo.css` | Tokens de cor (claro e `[data-esquema=escuro]`) e componentes |
| `sw.js` | Recebe push e abre a tela certa; não guarda cache |
| `supabase/schema.sql` | Histórico do banco (sem dados) |
| `supabase/functions/*` | Código das Edge Functions publicadas |

A ponte `window.claude` existe para o mesmo painel (`js/`) rodar no site (Supabase) e no artefato do Claude (banco do próprio artefato).

## Dados

| Tabela | Conteúdo | Quem lê/escreve |
|---|---|---|
| `meses`, `anos`, `config` | Totais dos relatórios do Airbnb | Membros |
| `reservas_airbnb` | Reservas, resoluções e créditos do Airbnb (com hóspede e horários) | Membros |
| `reservas` | Reservas por fora (hóspede, datas, horários, valor, canal, contato) | Membros |
| `custos` | Custos, com vínculo opcional `reserva_ref` (`airbnb:<código>` ou `fora:<id>`) | Membros |
| `adicionais` | **Pendente (não aplicada):** receita à parte ligada a uma reserva (pessoa extra, pet, outro), com `reserva_ref` obrigatório. SQL em `supabase/pendente-2026-12-10-adicionais.sql` | Membros |
| `bloqueios` | Reservas e bloqueios lidos do iCal do Airbnb | Membros leem; servidor grava |
| `preferencias` | Tema e ordem do Início por pessoa | Cada um a sua |
| `inscricoes_push` | Aparelhos que recebem avisos | Cada um os seus |
| `push_segredos`, `calendario_fontes`, `avisos_enviados` | Chaves, tokens e controle de envio | Só o servidor |

## Decisões

- **Sem build e sem framework:** JS puro em `js/`, servido como está, sem módulos ES. A ordem de carga fica em `SCRIPTS_APP` no `auth.js`: arquivo novo em `js/` precisa entrar nessa lista. Simples de publicar no GitHub Pages.
- **Ganhos e taxas só com dados do Airbnb;** reservas por fora entram em Início, Reservas, Calendário, ocupação do mês e avisos.
- **Adicionais** (pessoa extra, pet) são receita: entram na ficha da reserva ("Recebido + adicionais − custos") e em Custos e lucro, no mês de entrada da reserva, como a reserva por fora. Não entram em Ganhos nem em Taxas (só dados do Airbnb). Se a tabela não existir, o painel esconde os adicionais sem erro.
- **Airbnb × reserva por fora** (tela Taxas): mostra a taxa efetiva real do período e as reservas por fora reais; o que seria pago ao Airbnb e o valor mínimo por fora são **simulações rotuladas**, nunca valores reais.
- **Ocupação do calendário** desconta os dias bloqueados, como o Airbnb.
- **Avisos:** a Edge Function `avisos` gera as chaves VAPID no servidor; o `pg_cron` chama às 8h07 de Brasília com um segredo lido do banco.
- **Calendário:** a Edge Function `calendario` lê o iCal do Airbnb a cada 3 horas e publica um iCal das reservas por fora (sem nomes) para o Airbnb bloquear as datas.
