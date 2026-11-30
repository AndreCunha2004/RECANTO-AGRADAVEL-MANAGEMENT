#!/usr/bin/env node
// Verificação do repositório do Recanto Agradável. Sem dependências: `node scripts/verificar.mjs [pasta]`.
// Falha (código 1) em: JS com erro de sintaxe, JSON inválido, CSP enfraquecida, arquivo local referenciado que não existe,
// segredo ou dado pessoal no repositório público. Arquivos acima de 350 linhas viram aviso, não falha.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import vm from 'node:vm';

const raiz = process.argv[2] || process.cwd();
const erros = [], avisos = [], ok = [];
const ignorar = new Set(['.git', 'node_modules', 'vendor', 'icones']);
const arquivos = [];
(function anda(d) {
  for (const n of readdirSync(d)) {
    if (ignorar.has(n)) continue;
    const p = join(d, n), s = statSync(p);
    if (s.isDirectory()) anda(p); else arquivos.push(p);
  }
})(raiz);
const rel = p => relative(raiz, p);
const texto = p => readFileSync(p, 'utf8');

// 1. Sintaxe dos scripts do navegador (só analisa, não executa)
for (const p of arquivos.filter(p => extname(p) === '.js' && !p.includes(`${join('supabase', 'functions')}`))) {
  try { new vm.Script(texto(p), { filename: rel(p) }); ok.push(`sintaxe ${rel(p)}`); }
  catch (e) { erros.push(`sintaxe: ${rel(p)}: ${e.message}`); }
}
// 2. JSON
for (const p of arquivos.filter(p => extname(p) === '.json')) {
  try { JSON.parse(texto(p)); ok.push(`json ${rel(p)}`); } catch (e) { erros.push(`json: ${rel(p)}: ${e.message}`); }
}
// 3. index.html: CSP e referências locais
const idx = join(raiz, 'index.html');
if (existsSync(idx)) {
  const h = texto(idx);
  const csp = (h.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  const scr = (csp.match(/script-src([^;]*)/) || [])[1] || '';
  if (!csp) erros.push('csp: index.html sem Content-Security-Policy');
  else if (!/default-src 'none'/.test(csp)) erros.push("csp: default-src deveria ser 'none'");
  else if (/unsafe-inline|unsafe-eval|\*/.test(scr)) erros.push(`csp: script-src enfraquecido (${scr.trim()})`);
  else ok.push('csp');
  for (const [, ref] of h.matchAll(/(?:src|href)="([^"#?]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(ref)) continue;
    if (!existsSync(join(raiz, ref))) erros.push(`referência: index.html aponta para ${ref}, que não existe`);
  }
}
// 4. Segredos e dados pessoais (o repositório é público)
const regras = [
  [/sb_secret_[A-Za-z0-9_-]{10,}/, 'chave secreta do Supabase'],
  [/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/, 'token JWT (service role?)'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/airbnb\.[a-z.]+\/calendar\/ical\/\d+\.ics\?t=[A-Za-z0-9]+/, 'link do calendário do Airbnb com token'],
  [/functions\/v1\/calendario\?t=[0-9a-f]{16,}/, 'link de exportação do calendário com token'],
  [/\bHM[A-Z0-9]{8}\b/, 'código de reserva do Airbnb'],
  [/\b(?:\+?55\s?)?\(?\d{2}\)?\s?9\d{4}-?\d{4}\b/, 'telefone'],
];
const emailOk = /(noreply|users\.noreply\.github\.com|\.invalid$|example\.(com|org)$|exemplo\.)/;
for (const p of arquivos) {
  if (/\.(png|jpe?g|webp|ico|woff2?|pdf)$/i.test(p) || rel(p) === join('scripts', 'verificar.mjs')) continue;
  const t = texto(p);
  for (const [re, nome] of regras) { const m = t.match(re); if (m) erros.push(`dado sensível: ${rel(p)}: ${nome} (${m[0].slice(0, 12)}…)`); }
  for (const [e] of t.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) {
    if (/^(web-push|supabase-js|functions-js)@/.test(e) || /@\d/.test(e)) continue; // pacotes npm
    if (!emailOk.test(e)) erros.push(`dado sensível: ${rel(p)}: e-mail ${e.replace(/^(.).*@/, '$1…@')}`);
  }
}
// 5. Tamanho dos arquivos (teto de referência: 350 linhas)
for (const p of arquivos.filter(p => /\.(js|ts|css|html|mjs)$/.test(p))) {
  const n = texto(p).split('\n').length;
  if (n > 350) avisos.push(`tamanho: ${rel(p)} tem ${n} linhas (referência: 350)`);
}

console.log(`Verificados ${arquivos.length} arquivos em ${raiz}`);
console.log(`ok: ${ok.length} checagens`);
for (const a of avisos) console.log('aviso  ' + a);
for (const e of erros) console.log('ERRO   ' + e);
console.log(erros.length ? `\n${erros.length} erro(s).` : '\nSem erros.');
process.exit(erros.length ? 1 : 0);
