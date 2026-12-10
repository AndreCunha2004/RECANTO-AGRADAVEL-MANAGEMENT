# Importação de dados do Airbnb (CSV) — roteiro

Objetivo: o André (ou qualquer um dos 3 admins) sobe os CSVs do Airbnb **dentro do
painel**, sem colar nada no chat do Claude. O painel lê, confere, grava e mostra um
diagnóstico do que deu certo/errado — para nunca analisar com número errado.

## 1. Os relatórios do Airbnb (o que mapear)

O Airbnb exporta a lista de reservas/transações em CSV (Reservas → exportar). Vêm em
duas variantes, com o **mesmo** conjunto de colunas (a "completed" só adiciona
`Disponível por data`):

- `*-upcoming-all.csv` — reservas futuras
- `*-completed-all.csv` — reservas concluídas + repasses

O **calendário** NÃO é CSV: é o iCal, já sincronizado sozinho a cada 3h (Edge
Function `calendario`). "Ganhos" e "recebidos" **não são dois arquivos separados** —
estão dentro deste mesmo CSV, separados pela coluna `Tipo`.

### Colunas do CSV → campos do painel (tabela `reservas_airbnb`)

Só as linhas com `Tipo = Reserva` viram reserva:

| Coluna do CSV (Airbnb) | Campo no painel |
|---|---|
| Código de Confirmação | `codigo` (chave) |
| Tipo | `tipo` |
| Hóspede | `hospede` |
| Data da reserva | `data_reserva` |
| Data de início | `entrada` |
| Data de término | `saida` |
| Noites | `noites` |
| Ganhos brutos | `bruto` |
| Taxa de serviço | `taxa` |
| Taxa de limpeza | `limpeza` |
| Taxa de animais de estimação | `pet` |
| Valor | `liquido` (confere: líquido ≈ bruto − taxa) |

Outros `Tipo` **não** viram reserva, mas aparecem no diagnóstico:
- `Payout` / `Pagamento` — dinheiro repassado ao banco (fluxo de caixa).
- `Ajuste de Resolução` / `Pagamento da Resolução` — ressarcimentos/cobranças (pode ser negativo).
- `Créditos Diversos` — créditos avulsos (às vezes em USD).

## 2. Armadilhas confirmadas nos arquivos reais (o que erra número)

1. **Separador decimal misto na MESMA linha.** `Valor`/`Ganhos brutos` usam ponto
   (`2188.00`), mas `Taxa de serviço` às vezes usa vírgula (`398,51`). Um parser
   ingênuo transforma `398,51` em `39851`. → O parser decide o decimal pelo último
   separador de cada campo, por campo.
2. **Datas em MM/DD/AAAA** (padrão EUA): `11/28/2026` = 28/nov. Ler como BR inverte
   dia/mês. → Parser força MM/DD/AAAA → ISO.
3. **Multimoeda.** Aparece linha em USD (crédito). → Não soma com o total em reais;
   marca no diagnóstico.
4. **Líquido ≠ bruto − taxa em algumas reservas antigas** (diferença de ~3–5 reais).
   → Não corrige sozinho; **sinaliza** a linha no diagnóstico para o André conferir.

## 3. Decisão de reconciliação (regra "números conferidos")

Os totais por mês (`meses`) e por ano (`anos`, com `pdf_*`) são a **verdade
reconciliada** com os relatórios oficiais do Airbnb. A importação de CSV:

- **grava o detalhe** por reserva em `reservas_airbnb` (quem, quando, bruto/taxa/líquido)
  — isso alimenta Reservas, Ocupação, Calendário e o detalhe por hóspede;
- **NÃO sobrescreve** os totais reconciliados de `meses`/`anos`;
- **mostra uma conferência**: "a soma do CSV para nov/2026 é R$ X; o total atual do
  painel é R$ Y; diferença R$ Z" — e o André decide se ajusta.

Assim nenhum valor estimado aparece como real.

## 4. Pré-requisitos no banco (conferidos em 02/12/2026)

- RLS de `reservas_airbnb`: política `ALL` com `eh_membro()` → os 3 admins podem
  inserir/atualizar. OK, nada a mudar.
- Já existem 2 códigos repetidos e 2 sem código na tabela (78 linhas). Por isso o
  upsert é feito **casando por código na aplicação** (acha → atualiza; senão →
  insere), sem índice único e **sem apagar nada** existente. Limpeza desses 4
  registros fica para decisão do André.

## 5. A tela (seção nova na aba lateral)

Nome proposto: **"Importar"** (ícone de bandeja/seta pra cima). Fluxo em 3 passos,
espelhando apps de importação (Notion/bancos/Mint):

1. **Escolher arquivo** (.csv) — arrastar ou clicar. Qualquer um dos 3 admins.
2. **Prévia (não grava ainda)** — "Encontrei N reservas, M repasses, K ajustes.
   Período A–B. Bruto R$…, líquido R$…. Novas: x · Atualizadas: y · Iguais: z."
3. **Confirmar importação** — grava e mostra o **diagnóstico**.

### Diagnóstico (igual ao botão de teste de notificação)

- Sucesso: "Importado: x novas, y atualizadas, z ignoradas. Conferência: soma do
  arquivo R$… = gravado R$…. Totais do painel: ver conferência por mês."
- Linhas com problema: lista cada uma com o motivo (data fora do padrão, moeda
  estranha, líquido ≠ bruto−taxa…) + botão **"Copiar diagnóstico"** para o André
  colar no chat do Claude e a gente tratar.

### Botão de "atualizar o portal"?

Não é preciso. Ao confirmar, o painel recalcula sozinho (Reservas, Ocupação,
Calendário) a partir do que foi gravado. O único "botão que age e devolve resposta"
é o próprio diagnóstico da importação.

## 5b. Regras de gravação (corrigidas em 10/12/2026)

Testado com `tests/airbnb-exemplo.csv` (fictício) e o Supabase simulado de `tests/mock-supabase.js`,
que imita as restrições da tabela. Antes da correção, **toda** reserva falhava ao gravar.

- `tipo` grava `reserva` (minúsculo, como a restrição do banco e as telas esperam).
- Campos numéricos vazios no CSV (ex.: sem taxa de pet) gravam `0`, porque as colunas são `not null`.
- `pagamento` (obrigatório) vem da coluna `Data` do CSV; sem ela, usa a data de entrada. Só é gravado em
  reserva **nova**: numa reserva que já existe, status e data de pagamento não mudam.
- Não grava (e lista no diagnóstico): datas ilegíveis, sem valor líquido, código repetido no mesmo arquivo.
- Depois de gravar, as outras telas (Reservas, Ganhos, Calendário) já mostram o que entrou, sem recarregar.

## 6. Ordem de execução

1. [feito] Mapear CSV. 2. [feito] Parser robusto + testado nos arquivos reais.
3. [feito] Conferir banco (RLS/dups). 4. `window.recantoImportarAirbnb()` no auth.js
(upsert por código). 5. Seção "Importar" + prévia + confirmar. 6. Diagnóstico +
conferência de totais. 7. Back-port para as fontes de build, docs, `verificar.mjs`,
teste local. Publicar no site só com OK do André.
