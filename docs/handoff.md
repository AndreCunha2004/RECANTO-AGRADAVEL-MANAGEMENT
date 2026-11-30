# Handoff

Atualizado em 30/11/2026. Ao retomar, confira arquivos, Git e Supabase antes de confiar neste texto.

- **Objetivo atual:** painel único de reservas (Airbnb + por fora), custos e calendário, com avisos no celular.
- **Estado verificado:** lançamento Custo/Reserva com edição, calendário com bloqueios do Airbnb, Edge Functions `avisos` e `calendario` com agendamentos, tema claro/escuro e Início organizável publicados (commit `6a926b9` e seguintes).
- **Pendente com André:** ligar os avisos no iPhone (sino > Ligar avisos > Enviar teste); colar o link de exportação do calendário no Airbnb ("Conectar a outro site"); conferir no painel do Supabase que o cadastro público está desligado e a confirmação de e-mail ligada.
- **Próximo trabalho sugerido, em ordem:**
  1. Exportar uma cópia dos dados (botão em Configurações) — maior risco aberto da revisão de segurança.
  2. Adicionais (pessoa extra, pet) como receita ligada à reserva.
  3. Planejamento: taxa efetiva do Airbnb × reserva por fora.
  4. Dividir `app.js` por seção, com checagens de clique antes e depois.
- **Bloqueios:** envio de push só pode ser confirmado num iPhone com o site instalado na Tela de Início.
- **Recursos:** nenhum processo ou banco temporário aberto.
