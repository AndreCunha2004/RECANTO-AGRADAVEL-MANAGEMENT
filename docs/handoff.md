# Handoff

Atualizado em 02/12/2026. Ao retomar, confira arquivos, Git e Supabase antes de confiar neste texto.

- **Objetivo atual:** painel único de reservas (Airbnb + por fora), custos e calendário, com avisos no celular.
- **Estado verificado:** lançamento Custo/Reserva com edição, calendário com bloqueios do Airbnb, Edge Functions `avisos` e `calendario` com agendamentos, tema claro/escuro e Início organizável publicados (commit `6a926b9` e seguintes).
- **Pendente com André:** ligar os avisos no iPhone (sino > Ligar avisos > Enviar teste); colar o link de exportação do calendário no Airbnb ("Conectar a outro site"); conferir no painel do Supabase que o cadastro público está desligado e a confirmação de e-mail ligada.
- **Em construção (02/12, NÃO publicado):** seção "Importar" — backup dos dados (`window.recantoExportarDados`) e importação do CSV do Airbnb (`window.recantoImportarAirbnb` + parser `analisaCsvAirbnb`). Mudanças feitas direto no repo: `auth.js` (2 funções + helper `mapResAirbnb`), `app.js` (parser + `PG.importar` + item no SECOES), `estilo.css` (bloco "Importar"), `docs/importacao-airbnb.md` (roteiro). Sintaxe ok, `verificar.mjs` sem erros, parser testado contra os CSVs reais (upcoming 9 reservas; completed 65 reservas + 68 repasses). **Falta:** ver rodando no navegador (precisa de login no site ou rebuild do artefato espelho), back-port para as fontes em `/home/claude/build`, e `git push` (publicação) — só com OK do André. Reconciliação: a importação grava só o detalhe em `reservas_airbnb`; NÃO sobrescreve `meses`/`anos`.
- **Rodada autônoma 10/12/2026 (branch `recarga-2026-12-10`, NÃO publicada):** `app.js` dividido em `js/`; Importar testado no navegador com Supabase simulado e 4 bugs de gravação corrigidos; adicionais (pessoa extra, pet) e "Airbnb × reserva por fora" feitos. Detalhes e pendências em `RECARGA-2026-12-10.md`. A tabela `adicionais` precisa ser criada (`supabase/pendente-2026-12-10-adicionais.sql`) com o OK do André.
- **Dado a decidir:** `reservas_airbnb` tem 2 códigos repetidos e 2 sem código (não tocados). Limpeza aguarda decisão.
- **Próximo trabalho sugerido, em ordem:**
  1. Fechar a seção Importar (ver no navegador + back-port + push com OK).
  2. Adicionais (pessoa extra, pet) como receita ligada à reserva.
  3. Planejamento: taxa efetiva do Airbnb × reserva por fora.
  4. Dividir `app.js` por seção, com checagens de clique antes e depois.
- **Bloqueios:** envio de push só pode ser confirmado num iPhone com o site instalado na Tela de Início.
- **Recursos:** nenhum processo ou banco temporário aberto.
