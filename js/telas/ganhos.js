/* Recanto Agradável: Tela Ganhos. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.ganhos=pg=>{
  const nm=noitesPorMes(), prog={}, progBruto={}, progTaxa={};
  RES.filter(r=>r.status==='programada').forEach(r=>{const k=r.pagamento.slice(0,7);prog[k]=r2((prog[k]||0)+r.liquido);progBruto[k]=r2((progBruto[k]||0)+(r.tipo==='reserva'?r.bruto:0));progTaxa[k]=r2((progTaxa[k]||0)+r.taxa);});
  const ultimo=[TODOS[TODOS.length-1]].concat(Object.keys(prog)).sort().pop();
  const meses=listaMeses(TODOS[0],ultimo);
  if(!mesGanho||!meses.includes(mesGanho))mesGanho=HOJE.slice(0,7)<=ultimo&&meses.includes(HOJE.slice(0,7))?HOJE.slice(0,7):meses[meses.length-1];
  const i=meses.indexOf(mesGanho), janela=meses.slice(Math.max(0,Math.min(i-4,meses.length-7)),Math.max(0,Math.min(i-4,meses.length-7))+7);
  const pago=m=>DADOS.meses[m]?DADOS.meses[m][1]:0;
  const g=areaGrafico('Pago e programado por mês');
  pg.append(cartao('Resumo',[g.caixa,legenda([[COR.liquido,'Pago'],[COR.programado,'Programado']])]));
  desenha(g.cv,{type:'bar',data:{labels:janela.map(rot),datasets:[
      {label:'Pago',data:janela.map(pago),backgroundColor:janela.map(m=>m===mesGanho?COR.liquido:COR.pagoOutros),borderRadius:6,maxBarThickness:40},
      {label:'Programado',data:janela.map(m=>prog[m]||0),backgroundColor:COR.programadoFundo,borderColor:COR.liquido,borderWidth:1.5,borderRadius:6,maxBarThickness:40}]},
    options:{maintainAspectRatio:false,scales:escalas(eixoR,true),onClick:(e,els)=>{if(els.length){mesGanho=janela[els[0].index];render();}},
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.dataset.label+': '+brl(c.parsed.y)}}}}});
  const ant=el('button',{type:'button','aria-label':'Mês anterior',text:'‹'}), prox=el('button',{type:'button','aria-label':'Próximo mês',text:'›'});
  if(i<=0)ant.disabled=true;if(i>=meses.length-1)prox.disabled=true;
  ant.addEventListener('click',()=>{mesGanho=meses[i-1];render();});prox.addEventListener('click',()=>{mesGanho=meses[i+1];render();});
  const pills=el('div',{class:'chips'},janela.map(m=>{const b=el('button',{type:'button',class:'mes'+(m===mesGanho?' ponta':''),text:NOMES[+m.slice(5)-1]+(m.slice(0,4)!==mesGanho.slice(0,4)?'/'+m.slice(2,4):'')});b.addEventListener('click',()=>{mesGanho=m;render();});return b;}));
  pg.append(el('div',{class:'mes-nav'},[ant,pills,prox]));
  const d=DADOS.meses[mesGanho], p=pago(mesGanho), pr=prog[mesGanho]||0, titulo=NOMES_L[+mesGanho.slice(5)-1]+' de '+mesGanho.slice(0,4);
  const bruto=(d?d[0]:0)+(progBruto[mesGanho]||0), taxa=(d?r2(d[0]-d[1]):0)+(progTaxa[mesGanho]||0), ajustes=r2(RES.filter(r=>r.status==='programada'&&r.tipo==='ajuste'&&r.pagamento.slice(0,7)===mesGanho).reduce((s,r)=>s+r.liquido,0));
  const oc=nm[mesGanho]||0;
  pg.append(cartao(titulo.charAt(0).toUpperCase()+titulo.slice(1),[el('div',{class:'linhas'},[
    linha('Pago',brl(p),COR.liquido),linha('Programado',brl(pr),COR.programado),el('div',{class:'linha total-g'},[el('span',{class:'n',text:'Total (BRL)'}),el('span',{text:brl(r2(p+pr))})])]),
    acord('Detalhamento dos pagamentos',[el('div',{class:'linhas'},[linha('Ganhos brutos',brl(r2(bruto))),linha('Ajustes',brl(ajustes)),linha('Taxa de serviço',brl(-r2(taxa))),linha('Total',brl(r2(p+pr)))])]),
    acord('Taxa de ocupação',[el('div',{class:'linhas'},[linha('Noites ocupadas',num(oc),null,'de '+diasNoMes(mesGanho)+' dias'),linha('Ocupação',pct(oc/diasNoMes(mesGanho)))]),
      el('p',{class:'suave',text:'Calculada pelas datas das estadias, sobre os dias corridos do mês. O Airbnb desconta as datas bloqueadas, por isso o percentual dele pode ser maior.'})])]));
};
