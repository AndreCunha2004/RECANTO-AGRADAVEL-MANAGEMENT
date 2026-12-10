# Painel Recanto Agradável

Painel web com indicadores de receita, taxas, ocupação e diária média de um aluguel por temporada, com comparativo entre anos, mês a mês, sazonalidade e registro de custos e reservas por fora da plataforma.

O site é estático (HTML, CSS e JavaScript, com Chart.js e a biblioteca do Supabase servidos do próprio repositório). Os dados ficam no Supabase e só aparecem depois do login.

## Estrutura
- `index.html`, `estilo.css`, `js/`: interface do painel (ordem de carga em `auth.js`)
- `auth.js`: login e carga dos dados (totais, reservas programadas e lançamentos)
- `config.js`: endereço do projeto e chave pública
- `supabase/schema.sql`: tabelas e regras de acesso
- `.github/workflows/manter-ativo.yml`: consulta semanal que mantém o banco ativo

## Para quem for mexer no código

- Comece por [`AGENTS.md`](AGENTS.md): regras, comandos e onde está cada coisa.
- Antes de publicar: `node scripts/verificar.mjs` (também roda no GitHub Actions).
- Documentos: [arquitetura](docs/architecture.md), [qualidade](docs/quality.md), [setup e evidências](docs/setup.md), [handoff](docs/handoff.md), [design](DESIGN.md).
