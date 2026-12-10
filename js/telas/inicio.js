/* Recanto Agradável: Tela Início. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
const INICIO_PADRAO=['nacasa','chegadas','mes','atalhos','atual'];
PG.inicio=pg=>{
  const h=new Date().getHours(), saud=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  const reservas=todasReservas();
  const naCasa=reservas.filter(r=>r.entrada<=HOJE&&r.saida>HOJE).sort((x,y)=>x.saida.localeCompare(y.saida));
  const proximas=reservas.filter(r=>r.entrada>HOJE).sort((x,y)=>x.entrada.localeCompare(y.entrada));
  pg.append(el('p',{id:'avisoOrdem',class:'so-leitor','aria-live':'polite'}),el('p',{class:'ini-saud',text:saud+'.'}),
    el('p',{class:'ini-sub',text:naCasa.length?'A casa está ocupada.':proximas.length?'A casa está livre. A próxima chegada é '+DIA_MES(proximas[0].entrada)+'.':'A casa está livre e não há reserva marcada.'}));

  const quem=r=>r.hospede||('Reserva de '+DIA_MES(r.entrada));
  const cartaoHosp=(r,rot)=>{const b=el('button',{type:'button',class:'ini-agora'},[el('span',{class:'av'+(r.origem==='fora'?' fora':''),'aria-hidden':'true',text:iniciais(r)}),
    el('span',{class:'qm'},[el('b',{text:quem(r)}),el('span',{text:rot+(r.origem==='fora'?' · '+r.canal:'')})]),el('span',{class:'vl',text:brl(r.valor)})]);
    b.addEventListener('click',()=>{filtroRes=r.saida<HOJE?'concluidas':r.entrada<=HOJE?'agora':'proximas';buscaRes=r.hospede||'';ir('reservas');});return b;};
  const blocos={};
  const ALCA='<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>';
  const alca=nome=>el('button',{type:'button',class:'alca','aria-label':'Mover o bloco '+nome+': arraste para cima ou para baixo, ou use as setas'},[icone(ALCA)]);
  if(naCasa.length) blocos.nacasa=cartao('Na casa agora',naCasa.map(r=>cartaoHosp(r,'Sai '+DIA_MES(r.saida)+(r.horaSaida?' às '+r.horaSaida:'')+' · '+diasEntre(HOJE,r.saida)+(diasEntre(HOJE,r.saida)===1?' noite':' noites')+' restando')),alca('Na casa agora'));
  if(proximas.length) blocos.chegadas=cartao('Próximas chegadas',proximas.slice(0,3).map(r=>{const d=diasEntre(HOJE,r.entrada);
    return cartaoHosp(r,(d===0?'Chega hoje':d===1?'Chega amanhã':'Chega em '+d+' dias')+(r.horaEntrada?' às '+r.horaEntrada:'')+' · '+DIA_MES(r.entrada)+' a '+DIA_MES(r.saida));}),alca('Próximas chegadas'));

  const ym=HOJE.slice(0,7), d=DADOS.meses[ym], pago=d?d[1]:0;
  const prog=r2(RES.filter(r=>r.status==='programada'&&r.pagamento&&r.pagamento.slice(0,7)===ym).reduce((s,r)=>s+r.liquido,0));
  const oc=noitesTodasPorMes()[ym]||0, fora=r2(reservasFora.filter(c=>c.entrada.slice(0,7)===ym).reduce((s,c)=>s+c.valor,0)), gastos=r2(custos.filter(c=>c.data.slice(0,7)===ym).reduce((s,c)=>s+c.valor,0));
  blocos.mes=cartao(NOMES_L[+ym.slice(5)-1].replace(/^./,c=>c.toUpperCase())+' de '+ym.slice(0,4),[
    el('div',{class:'linhas'},[linha('Recebido do Airbnb',brl(pago),COR.liquido),linha('Programado do Airbnb',brl(prog),COR.programado),fora?linha('Reservas por fora',brl(fora),COR.fora):null,
      custoEstado==='pronto'&&gastos?linha('Custos lançados',brl(-gastos),COR.taxa):null,
      el('div',{class:'linha total-g'},[el('span',{class:'n',text:'Total do mês'}),el('span',{class:'ajusta',text:brl(r2(pago+prog+fora-(custoEstado==='pronto'?gastos:0)))})]),
      linha('Ocupação do mês',pct(oc/diasNoMes(ym)),null,num(oc)+(oc===1?' noite':' noites'))])],alca('Mês corrente'));

  const ats=[['+lanc','Novo lançamento','<path d="M12 5v14M5 12h14"/>'],['calendario','Calendário','<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15l2 2 4-4"/>'],['reservas','Ver reservas','<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'],
    ['ganhos','Ganhos','<path d="M5 20V10M10 20V4M15 20v-8M20 20V7"/>'],['visao','Visão geral','<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>']];
  blocos.atalhos=cartao('Atalhos',[el('div',{class:'atalhos-ini'},ats.map(([id,t,ic])=>{
    const b=el('button',{type:'button'},[icone(ic),el('span',{text:t})]);b.addEventListener('click',()=>id==='+lanc'?abreLancamento():ir(id));return b;}))],alca('Atalhos'));

  const ev=[];
  RES.filter(r=>r.tipo==='reserva'&&r.status!=='programada'&&r.pagamento&&r.pagamento<=HOJE).forEach(r=>ev.push({q:r.pagamento,t:'Repasse recebido',s:quem(r),v:brl(r.liquido)}));
  custos.forEach(c=>ev.push({q:c.data,t:'Custo lançado',s:c.categoria+(c.descricao?' · '+c.descricao:''),v:'-'+brl(c.valor)}));
  reservasFora.forEach(c=>ev.push({q:c.entrada,t:c.hospede?'Reserva: '+c.hospede:'Reserva por fora',s:c.canal+' · '+DIA_MES(c.entrada)+' a '+DIA_MES(c.saida),v:brl(c.valor)}));
  ev.sort((x,y)=>y.q.localeCompare(x.q));
  blocos.atual=cartao('Atualizações',[ev.length?el('div',{class:'atual'},ev.slice(0,6).map(e=>el('div',{class:'at-i'},[
      el('span',{class:'at-t'},[el('b',{text:e.t}),el('span',{text:e.s})]),
      el('span',{class:'at-v'},[el('b',{text:e.v}),el('span',{text:dataBR(e.q)})])]))):el('p',{class:'suave',text:'Nada registrado ainda.'})],alca('Atualizações'));

  const salva=(prefs().ordem_inicio||[]).filter(k=>INICIO_PADRAO.includes(k));
  salva.concat(INICIO_PADRAO.filter(k=>!salva.includes(k))).filter(k=>blocos[k]).forEach(k=>{blocos[k].dataset.bloco=k;pg.append(blocos[k]);});
};
