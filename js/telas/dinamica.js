/* Recanto Agradável: Tela Tabela dinâmica. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.dinamica=pg=>{
  const GRUPOS={mes:NOMES.map((n,i)=>[n,[i+1]]),tri:[1,2,3,4].map(q=>[q+'º tri',[q*3-2,q*3-1,q*3]]),sem:[['1º sem',[1,2,3,4,5,6]],['2º sem',[7,8,9,10,11,12]]]};
  const cel=(ano,ms)=>{const com=ms.filter(m=>DADOS.meses[ym2(ano,m)]);if(!com.length)return null;const s=soma(com.map(m=>ym2(ano,m)));s.meses=com.join(',');return s;};
  const tot=comp.map(a=>cel(a,[1,2,3,4,5,6,7,8,9,10,11,12]));
  const ehTaxa=pv.valor==='aliq', emPct=pv.como==='pct'&&!ehTaxa;
  const val=(c,k)=>c==null?null:(emPct?(tot[k][pv.valor]?c[pv.valor]/tot[k][pv.valor]:null):c[pv.valor]);
  const fmt=v=>v==null?'—':(ehTaxa||emPct?pct(v):brl(v));
  const variacao=(x,y)=>{if(!x||!y||x.meses!==y.meses)return [null,'—'];
    if(ehTaxa){if(x.aliq==null||y.aliq==null)return [null,'—'];const d=(y.aliq-x.aliq)*100;return [d,(d>=0?'+':'−')+num(Math.abs(d),1)+' p.p.'];}
    const p=x[pv.valor],q=y[pv.valor];if(!p)return [null,'—'];return [(q-p)/p,varia(p,q)];};
  let linhas=GRUPOS[pv.linhas].map(([n,ms],i)=>{const cs=comp.map(a=>cel(a,ms)), vr=variacao(cs[0],cs[1]);return {i,n,v:cs.map((c,k)=>val(c,k)),vr};});
  if(pv.ord){const {col,dir}=pv.ord, pega=l=>col===2?l.vr[0]:l.v[col];
    linhas=linhas.slice().sort((x,y)=>{const p=pega(x),q=pega(y);if(p==null&&q==null)return 0;if(p==null)return 1;if(q==null)return -1;return dir==='desc'?q-p:p-q;});}
  const maximos=comp.map((_,k)=>Math.max(0,...linhas.map(l=>l.v[k]||0)));

  pg.append(seletorComp());
  pg.append(el('div',{class:'controles'},[
    seg([['mes','Mês'],['tri','Trimestre'],['sem','Semestre']],pv.linhas,v=>{pv.linhas=v;render();},'Linhas'),
    seg([['bruto','Bruta'],['liquido','Líquida'],['taxa','Taxa'],['aliq','Taxa efetiva']],pv.valor,v=>{pv.valor=v;render();},'Valor'),
    seg([['valor','Valor'],['pct','% do ano']],emPct?'pct':'valor',v=>{pv.como=v;render();},'Exibição')]));

  const t=el('table',{class:'din'}), cabs=[{t:pv.linhas==='mes'?'Mês':pv.linhas==='tri'?'Trimestre':'Semestre',col:null}].concat(comp.map((a,k)=>({t:a,col:k})),[{t:'Variação',col:2}]);
  t.append(el('thead',{},el('tr',{},cabs.map(c=>{const ativo=pv.ord&&pv.ord.col===c.col&&c.col!=null;
    const b=el('button',{type:'button',text:c.t+(ativo?(pv.ord.dir==='desc'?' ↓':' ↑'):''),'aria-label':c.t+(c.col==null?': voltar à ordem original':': ordenar por esta coluna')});
    b.addEventListener('click',()=>{ if(c.col==null)pv.ord=null; else if(!ativo)pv.ord={col:c.col,dir:'desc'}; else if(pv.ord.dir==='desc')pv.ord={col:c.col,dir:'asc'}; else pv.ord=null; render(); });
    return el('th',{},b);}))));
  const tb=el('tbody');
  linhas.forEach(l=>{const tr=el('tr',{},[el('td',{text:l.n})]);
    l.v.forEach((v,k)=>{const td=el('td',{class:'b',text:fmt(v)});
      if(v>0&&maximos[k]>0){const w=Math.round(v/maximos[k]*100);td.style.backgroundImage='linear-gradient(to left,var(--areia-2) '+w+'%,transparent '+w+'%)';}
      tr.append(td);});
    tr.append(el('td',{text:l.vr[1]}));tb.append(tr);});
  const vt=variacao(tot[0],tot[1]);
  tb.append(el('tr',{class:'total'},[el('td',{text:'Total'})].concat(tot.map((c,k)=>el('td',{text:emPct?(c?pct(1):'—'):fmt(c?c[pv.valor]:null)})),[el('td',{text:vt[1]})])));
  t.append(tb);
  const area=el('textarea',{readonly:'',hidden:'','aria-label':'Tabela em CSV'}), btn=el('button',{type:'button',text:'Copiar tabela (CSV)'});
  btn.addEventListener('click',()=>copiarCsv(btn,area,[cabs.map(c=>c.t).join(';')].concat(linhas.map(l=>[l.n].concat(l.v.map(fmt),[l.vr[1]]).join(';'))).join('\n')));
  pg.append(cartao(NOME_METRICA[pv.valor]+(emPct?', participação no ano':''),[el('div',{class:'rolagem'},t),area],btn));
};
