/* Supabase falso para testes locais: dados fictícios em memória, nada sai da máquina.
   Uso: no teste do navegador, responder o pedido de vendor/supabase.js com este arquivo
   (ex.: Playwright route) e bloquear tudo que não for 127.0.0.1. Ver docs/quality.md.
   Imita as restrições de reservas_airbnb do supabase/schema.sql (tipo, status, not null). */
(function () {
  const uuid = () => 'id-' + Math.random().toString(36).slice(2, 10);
  const meses = [];
  const add = (ym, b, l) => meses.push({ ym, bruto: b, liquido: l });
  // 2025 e 2026 fictícios
  [['2025-01', 4200, 3600], ['2025-02', 3900, 3350], ['2025-03', 2100, 1800], ['2025-04', 1500, 1290], ['2025-05', 900, 770], ['2025-06', 1800, 1550],
   ['2025-07', 3000, 2580], ['2025-08', 1200, 1030], ['2025-09', 1400, 1200], ['2025-10', 2000, 1720], ['2025-11', 2500, 2150], ['2025-12', 5200, 4470],
   ['2026-01', 4800, 4100], ['2026-02', 4100, 3500], ['2026-03', 2300, 1960], ['2026-04', 1700, 1450], ['2026-05', 1100, 940], ['2026-06', 2000, 1710],
   ['2026-07', 3300, 2820], ['2026-08', 1300, 1110], ['2026-09', 1600, 1370], ['2026-10', 2200, 1880], ['2026-11', 2700, 2310]].forEach(x => add(...x));
  const tot = (a) => meses.filter(m => m.ym.startsWith(a)).reduce((s, m) => ({ b: s.b + m.bruto, l: s.l + m.liquido }), { b: 0, l: 0 });
  const t25 = tot('2025'), t26 = tot('2026');
  const db = {
    meses,
    anos: [
      { ano: 2025, ini: '2025-01', fim: '2025-12', rotulo: '2025', dias: 365, noites: 120, media_estadia: 3.1, imposto_hospede: null, imposto_rotulo: null, outros: 0, pdf_bruto: t25.b, pdf_taxa: t25.b - t25.l, pdf_liquido: t25.l },
      { ano: 2026, ini: '2026-01', fim: '2026-11', rotulo: '2026 (até nov)', dias: 334, noites: 110, media_estadia: 2.9, imposto_hospede: null, imposto_rotulo: null, outros: 0, pdf_bruto: t26.b, pdf_taxa: t26.b - t26.l, pdf_liquido: t26.l }
    ],
    reservas_airbnb: [
      { id: uuid(), codigo: 'XXTESTE001', tipo: 'reserva', status: 'concluida', hospede: 'Fulano Teste', data_reserva: '2026-09-01', entrada: '2026-10-10', saida: '2026-10-13', noites: 3, bruto: 1200, taxa: 186, limpeza: 150, pet: 0, liquido: 1014, pagamento: '2026-10-11', descricao: null, hora_entrada: null, hora_saida: null },
      { id: uuid(), codigo: 'XXTESTE002', tipo: 'reserva', status: 'programada', hospede: 'Beltrana Exemplo', data_reserva: '2026-11-20', entrada: '2026-12-20', saida: '2026-12-27', noites: 7, bruto: 3500, taxa: 542.5, limpeza: 150, pet: 80, liquido: 2957.5, pagamento: '2026-12-21', descricao: null, hora_entrada: '15:00', hora_saida: '11:00' }
    ],
    config: [{ chave: 'atualizado', valor: '2026-11-25' }],
    bloqueios: [{ tipo: 'reserva', inicio: '2026-12-20', fim: '2026-12-27', codigo: 'XXTESTE002', atualizado_em: '2026-12-09T10:00:00Z' },
      { tipo: 'bloqueio', inicio: '2027-01-05', fim: '2027-01-08', codigo: null, atualizado_em: '2026-12-09T10:00:00Z' }],
    custos: [{ id: uuid(), data: '2026-10-15', categoria: 'Limpeza', descricao: 'Faxina de teste', valor: 180, anexo: null, anexo_tipo: '', reserva_ref: null, criado_em: '2026-10-15T12:00:00Z', editado_em: null, criado_por: 'u1' }],
    adicionais: [{ id: uuid(), reserva_ref: 'fora:fora-teste-1', data: '2026-11-05', tipo: 'Pet', descricao: 'Pet fictício', valor: 50, criado_em: '2026-11-05T12:00:00Z', editado_em: null, criado_por: 'u1' }],
    reservas: [{ id: 'fora-teste-1', entrada: '2026-11-05', saida: '2026-11-08', canal: 'Direto', descricao: 'Reserva de teste', valor: 900, anexo: null, anexo_tipo: '', hospede: 'Ciclano Teste', hora_entrada: null, hora_saida: null, hospedes: 4, pets: 0, contato: '', criado_em: '2026-11-01T12:00:00Z', editado_em: null, criado_por: 'u1' }],
    preferencias: [],
    inscricoes_push: []
  };
  window.__MOCKDB = db;
  // restrições do banco real (supabase/schema.sql) que a importação precisa respeitar
  const DEFAULTS = { reservas_airbnb: { noites: 0, bruto: 0, taxa: 0, limpeza: 0, pet: 0 } };
  const NOT_NULL = { reservas_airbnb: ['tipo', 'status', 'noites', 'bruto', 'taxa', 'limpeza', 'pet', 'liquido', 'pagamento'],
    adicionais: ['reserva_ref', 'data', 'tipo', 'valor'] };
  const CHECK = { reservas_airbnb: { tipo: ['reserva', 'resolucao', 'credito', 'ajuste'], status: ['concluida', 'programada'] },
    adicionais: { tipo: ['Pessoa extra', 'Pet', 'Outro'] } };
  // para simular tabela que ainda não existe no banco: window.__MOCK_SEM_TABELAS = ['adicionais'] (antes de carregar a página)
  const semTabela = t => (window.__MOCK_SEM_TABELAS || []).includes(t);
  function viola(tabela, r) {
    for (const c of NOT_NULL[tabela] || []) if (r[c] == null) return { code: '23502', message: 'null value in column "' + c + '" violates not-null constraint' };
    for (const [c, ok] of Object.entries(CHECK[tabela] || {})) if (!ok.includes(r[c])) return { code: '23514', message: 'new row violates check constraint on "' + c + '"' };
    return null;
  }
  const log = window.__MOCKLOG = [];
  const ouvintes = {};
  function query(tabela) {
    const st = { op: 'select', filtros: [], ordem: null, payload: null, single: false };
    const exec = () => {
      log.push({ tabela, op: st.op, payload: st.payload });
      if (semTabela(tabela)) return { data: null, error: { code: '42P01', message: 'relation "public.' + tabela + '" does not exist' } };
      const linhas = db[tabela] || (db[tabela] = []);
      const passa = r => st.filtros.every(f => f(r));
      if (st.op === 'insert') {
        const novas = (Array.isArray(st.payload) ? st.payload : [st.payload]).map(p => Object.assign({ id: uuid(), criado_em: new Date().toISOString() }, DEFAULTS[tabela] || {}, p));
        for (const n of novas) { const e = viola(tabela, n); if (e) return { data: null, error: e }; }
        novas.forEach(n => linhas.push(n)); return { data: null, error: null };
      }
      if (st.op === 'update') {
        const alvo = linhas.filter(passa);
        for (const r of alvo) { const e = viola(tabela, Object.assign({}, r, st.payload)); if (e) return { data: null, error: e }; }
        alvo.forEach(r => Object.assign(r, st.payload)); return { data: null, error: null };
      }
      if (st.op === 'delete') { db[tabela] = linhas.filter(r => !passa(r)); return { data: null, error: null }; }
      if (st.op === 'upsert') { const k = st.onConflict || 'id'; const ex = linhas.find(r => r[k] === st.payload[k]); if (ex) Object.assign(ex, st.payload); else linhas.push(Object.assign({}, st.payload)); return { data: null, error: null }; }
      let out = linhas.filter(passa).map(r => Object.assign({}, r));
      if (st.ordem) out.sort((a, b) => String(a[st.ordem]).localeCompare(String(b[st.ordem])));
      if (st.single) return { data: out[0] || null, error: null };
      return { data: out, error: null };
    };
    const b = {
      select() { return b; }, order(c) { st.ordem = c; return b; },
      eq(c, v) { st.filtros.push(r => r[c] === v); return b; },
      in(c, arr) { st.filtros.push(r => arr.includes(r[c])); return b; },
      insert(p) { st.op = 'insert'; st.payload = p; return b; },
      update(p) { st.op = 'update'; st.payload = p; return b; },
      delete() { st.op = 'delete'; return b; },
      upsert(p, o) { st.op = 'upsert'; st.payload = p; st.onConflict = o && o.onConflict; return b; },
      maybeSingle() { st.single = true; return b; }, single() { st.single = true; return b; },
      then(ok, falha) {
        return Promise.resolve().then(exec).then(r => {
          // imita o tempo real: avisa quem escuta a tabela depois de gravar
          if (st.op !== 'select' && !r.error) setTimeout(() => (ouvintes[tabela] || []).forEach(f => f()), 30);
          return r;
        }).then(ok, falha);
      }
    };
    return b;
  }
  const sessao = { user: { id: 'u1', email: 'teste@exemplo.invalid' } };
  window.supabase = {
    createClient() {
      return {
        auth: {
          getSession: async () => ({ data: { session: sessao } }),
          signInWithPassword: async () => ({ error: null }), signInWithOtp: async () => ({ error: null }), signOut: async () => ({ error: null })
        },
        from: query,
        channel() { const c = { on(_e, filtro, f) { if (filtro && filtro.table && typeof f === 'function') (ouvintes[filtro.table] ||= []).push(f); return c; }, subscribe() { return c; } }; return c; },
        storage: { from() { return { upload: async () => ({ error: null }), remove: async () => ({ error: null }), createSignedUrl: async () => ({ data: { signedUrl: 'data:,' }, error: null }) }; } },
        functions: { invoke: async () => ({ data: { airbnb: { ok: true } }, error: null }) }
      };
    }
  };
})();
