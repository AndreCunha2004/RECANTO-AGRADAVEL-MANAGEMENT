# Setup e evidências

Registro do que está configurado, com a evidência e a data. "Configurado" e "testado de verdade" são coisas diferentes.

## Hospedagem

| Item | Estado | Evidência |
|---|---|---|
| GitHub Pages (branch main, raiz) | No ar | Acesso e login de André em 25/11/2026 |
| Workflow `manter-ativo.yml` | Ativo, segunda e quinta | Evita a pausa do plano gratuito |
| Workflow `verificar.yml` | Criado em 30/11/2026 | Roda em cada push |

## Supabase (bvralcbsvnzioqdqlxwd)

| Item | Estado | Evidência |
|---|---|---|
| Tabelas e RLS | Ver `docs/architecture.md` e `supabase/schema.sql` | Testes de acesso (membro, outro usuário, intruso, anônimo) em 25 e 27/11/2026 |
| Auth | Senha e link por e-mail; Site URL = endereço do Pages; cadastro público desligado | Informado por André; não verificado por ferramenta |
| Proteção contra senha vazada | Desligada | Aviso do assessor; aceito |
| Edge Function `avisos` | Publicada (verify_jwt desligado, autenticação no código) | Simulação com data forçada, 401 sem acesso, rodada sem aparelhos em 27/11/2026 |
| Edge Function `calendario` | Publicada | Sincronização: 16 eventos (9 reservas, 7 bloqueios); exportação e 404 com token errado em 27/11/2026 |
| pg_cron `avisos-diarios` | `7 11 * * *` (8h07 de Brasília) | Agendado; envio real a um iPhone ainda não observado |
| pg_cron `calendario-airbnb` | `53 */3 * * *` | Agendado |
| Link de exportação no Airbnb (reservas por fora) | Pendente de André | — |

## Artefato de backup

"Painel Recanto Agradável" no Claude, privado, atualizado junto com o site (sem login, sem dados pessoais).

## Backup mensal dos dados

Tarefa agendada do Claude "Backup mensal do Recanto", todo dia 1 às 20:13 (Brasília), presa ao computador do André. Copia as tabelas do Supabase (sem segredos, sem link de calendário, sem anexos) para a pasta `recanto-backup\dados\` no OneDrive dele — fora do GitHub. O guia da rotina fica no próprio OneDrive. Caminhos de dados pessoais não entram no repositório.

## Ambiente de trabalho do Claude

O site é gerado a partir de fontes de trabalho fora do repositório (`/home/claude/build`: app.js, extra.css, body.html e os scripts `repo.py`/`monta.py`), que também montam o artefato com os dados locais. Risco: se alguém editar os arquivos do repositório direto, a próxima geração sobrescreve. Enquanto isso não muda, a regra é: **o repositório publicado é a referência**; antes de gerar de novo, compare e traga para as fontes qualquer mudança feita direto no repositório.

**Atualização 10/12/2026:** desde 05/12/2026 o desenvolvimento é pelo Claude Code direto no repositório (o repositório é a fonte). O `app.js` foi dividido em `js/`; as fontes antigas em `/home/claude/build` ficaram desatualizadas e **não devem ser usadas para gerar o site** (sobrescreveriam a divisão). O artefato espelho precisa ser refeito a partir do repositório.

## Validações registradas

| Data | O quê | Resultado |
|---|---|---|
| 27/11/2026 | axe-core, 13 seções + folha + gaveta, 2 temas, 390 e 1366 px | 0 violações |
| 27/11/2026 | html-validate (site e artefato) | 0 erros |
| 27/11/2026 | Fluxo de lançamento completo (painel de teste) | Todos os passos ok |
| 30/11/2026 | `node scripts/verificar.mjs` | Sem erros; teste negativo pegou 7 de 7 problemas plantados |
| 30/11/2026 | Revisão de segurança só leitura | Relatório privado; 1 médio, 3 baixos, 1 hipótese |
| 10/12/2026 | Divisão do `app.js` em `js/`: nomes e linhas conferidos; 14 telas comparadas com a versão anterior (Supabase simulado, 1280 e 390 px) | Iguais; console sem erros |
| 10/12/2026 | Importar com `tests/airbnb-exemplo.csv` (Supabase simulado) | 4 bugs de gravação corrigidos; depois 2 novas, 1 atualizada, 1 recusada, sem duplicar |
| 10/12/2026 | Adicionais e "Airbnb × reserva por fora" (Supabase simulado, com e sem a tabela `adicionais`) | Lançar, editar, excluir e somar ok; sem a tabela, tudo some sem erro. **Banco real não testado** (migração pendente) |

## Origem do método

Instruções para agentes, documentos com dono, handoff, separação entre configurado e testado, revisão de segurança e avaliação do agente adaptados do Vibe Coding Toolkit de Matheus Gomes (MIT), revisão 7ef68dd. Next.js, Drizzle, ESLint e as ferramentas de terminal do toolkit não se aplicam a este projeto.
