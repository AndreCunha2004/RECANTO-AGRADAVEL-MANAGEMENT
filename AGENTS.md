# Recanto Agradável — instruções para agentes

Painel de gestão do aluguel por temporada da casa Recanto Agradável (família Cunha). Site estático no GitHub Pages, dados no Supabase atrás de login. Interface em português do Brasil.

Leia antes de mudar algo: `docs/architecture.md` (estrutura e decisões), `DESIGN.md` (interface), `docs/quality.md` (checagens), `docs/setup.md` (o que está configurado e com que evidência), `docs/handoff.md` (trabalho em andamento).

## Comandos

- Verificar o repositório: `node scripts/verificar.mjs` (sem dependências; roda também no GitHub Actions).
- Servir localmente: `python3 -m http.server 8777` na raiz e abrir `http://localhost:8777/` (o login usa o Supabase real).
- Não há build, npm, testes automatizados de interface nem lint. Não invente esses comandos; marque como "não disponível".

## Regras que não mudam

- **Dados pessoais nunca no repositório:** nomes de hóspedes, códigos de reserva, valores, e-mails, links de calendário com token, chaves privadas. O repositório é público. Exemplos usam nomes fictícios.
- **Segredos ficam no Supabase:** a chave pública (`sb_publishable_…`) pode ir no site; a service role e tokens só nas Edge Functions ou em tabelas sem política de leitura.
- **Toda tabela nova tem RLS** com `(select privado.eh_membro())`. Dados por pessoa usam também `user_id = (select auth.uid())`.
- **Números conferidos:** o líquido por mês precisa bater com os relatórios do Airbnb. Nenhum valor estimado aparece como real.
- **Os três usuários são administradores** e podem criar, editar e excluir tudo.
- **Roteiro validado é executado na ordem** antes de começar outro; o que ficar para trás é dito na entrega.

## Como trabalhar

- Leia o código e os documentos relevantes antes de editar. Faça a menor mudança completa e reaproveite os padrões existentes (`el()`, `cartao()`, `linha()`, `kpi()`, `abreLancamento()`).
- Texto de usuário entra na tela só por `textContent` (o `el()` faz isso com `text:`). `html:` só para ícones constantes.
- Mudança no banco: aplicar a migração, testar o acesso como membro, como outro usuário e sem login, e registrar o SQL em `supabase/schema.sql` (sem dados).
- Mudança de comportamento atualiza o documento dono: `docs/architecture.md`, `DESIGN.md`, `docs/quality.md` ou `docs/setup.md`.
- Separe **arquivo presente**, **configurado** e **testado de verdade**. O que não rodou fica escrito como não rodou.
- Trabalho que não termina na sessão: atualize `docs/handoff.md`. Ao retomar, confira arquivos, Git e o Supabase antes de confiar no handoff.
- Publicar, apagar dados, mudar agendamentos ou custos do Supabase exigem pedido explícito do André.

## Cópia de segurança

O artefato "Painel Recanto Agradável" no Claude é mantido igual ao site como reserva. Ele roda sem login e sem dados pessoais: nunca leve nomes ou códigos para ele.
