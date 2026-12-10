/* Recanto Agradável: Tela Reservas. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.reservas=pg=>{
  const reservas=todasReservas();
  const situacao=r=>{
    if(r.entrada<=HOJE&&r.saida>HOJE)return ['agora','Hospedado agora'];
    if(r.saida===HOJE)return ['agora','Check-out hoje'];
    if(r.entrada>HOJE){const d=diasEntre(HOJE,r.entrada);return ['breve',d===1?'Chega amanhã':d<=14?'Chega em '+d+' dias':'Confirmada'];}
    return ['fim','Concluída'];};
  const grupos={agora:reservas.filter(r=>r.entrada<=HOJE&&r.saida>=HOJE),proximas:reservas.filter(r=>r.entrada>HOJE),concluidas:reservas.filter(r=>r.saida<HOJE),todas:reservas};
  const chips=el('div',{class:'chips-res',role:'group','aria-label':'Filtrar reservas'},[['agora','Hospedados agora'],['proximas','Próximas'],['concluidas','Concluídas'],['todas','Todas']].map(([k,t])=>{
    const b=el('button',{type:'button','aria-pressed':String(filtroRes===k),text:t+' ('+grupos[k].length+')'});b.addEventListener('click',()=>{filtroRes=k;render();});return b;}));
  const busca=el('input',{type:'search',class:'busca-res',placeholder:'Buscar hóspede, código ou canal','aria-label':'Buscar hóspede, código ou canal',value:buscaRes});
  const nova=el('button',{type:'button',class:'principal novo-lanc'},[icone('<path d="M12 5v14M5 12h14"/>'),el('span',{text:'Lançar reserva por fora'})]);
  nova.addEventListener('click',()=>abreLancamento({tipo:'reserva'}));
  pg.append(nova,chips,busca);
  const lista=el('div',{class:'res-lista'}), resumo=el('div',{class:'kpis'});
  const pinta=()=>{const t=buscaRes.trim().toLowerCase();
    let L=grupos[filtroRes].filter(r=>!t||(r.hospede||'').toLowerCase().includes(t)||(r.base.codigo||'').toLowerCase().includes(t)||(r.canal||'').toLowerCase().includes(t));
    L=L.slice().sort((x,y)=>filtroRes==='proximas'||filtroRes==='agora'?x.entrada.localeCompare(y.entrada):y.entrada.localeCompare(x.entrada));
    const A=L.filter(r=>r.origem==='airbnb').map(r=>r.base), F=L.filter(r=>r.origem==='fora');
    const noites=L.reduce((s,r)=>s+r.noites,0), bru=A.reduce((s,r)=>s+r.bruto,0), tx=A.reduce((s,r)=>s+r.taxa,0), extra=A.reduce((s,r)=>s+r.limpeza+r.pet,0), nA=A.reduce((s,r)=>s+r.noites,0);
    const liq=r2(L.reduce((s,r)=>s+r.valor,0));
    resumo.replaceChildren(kpi('Reservas',num(L.length),F.length?num(F.length)+' por fora':''),kpi('Noites',num(noites),L.length?num(noites/L.length,1)+' por estadia':''),
      kpi('Diária média Airbnb',brl(nA?r2((bru-extra)/nA):null),'sem limpeza'),kpi('Receita bruta Airbnb',brl(r2(bru))),kpi('Taxa Airbnb',brl(r2(tx)),bru?pct(tx/bru)+' da bruta':''),
      kpi(filtroRes==='concluidas'?'Recebido':'Líquido',brl(liq),F.length?'inclui por fora':''));
    if(!L.length){lista.replaceChildren(el('p',{class:'suave',text:t?'Nenhuma reserva encontrada.':'Nenhuma reserva aqui.'}));return;}
    lista.replaceChildren(...L.map(r=>{const [cls,tx2]=situacao(r);
      const cv=custosDaReserva(r), totC=r2(cv.reduce((s,c)=>s+c.valor,0));
      const linhasDet=[];
      if(r.semCarga){linhasDet.push(linha('Código',r.base.codigo||'—'),el('p',{class:'obs',text:'Apareceu no calendário do Airbnb. Nome e valores entram na próxima carga dos relatórios.'}));}
      else if(r.origem==='airbnb'){const b=r.base, ant=b.data_reserva?diasEntre(b.data_reserva,b.entrada):null;
        const ajustes=RES.filter(x=>x.tipo!=='reserva'&&x.codigo&&x.codigo===b.codigo);
        linhasDet.push(linha('Código',b.codigo||'—'),b.data_reserva?linha('Reservado em',dataBR(b.data_reserva),null,ant!=null?ant+' dias de antecedência':''):null,
          linha('Diária',brl(b.noites?r2((b.bruto-b.limpeza-b.pet)/b.noites):null)),linha('Receita bruta',brl(b.bruto)),linha('Taxa Airbnb',brl(b.taxa),null,pct(b.bruto?b.taxa/b.bruto:null)),
          b.limpeza?linha('Taxa de limpeza',brl(b.limpeza)):null,b.pet?linha('Taxa de pet',brl(b.pet)):null,
          ...ajustes.map(x=>linha(x.tipo==='resolucao'?'Resolução AirCover':'Ajuste',brl(x.liquido),null,dataBR(x.pagamento))),
          linha(b.status==='programada'?'Pagamento previsto':'Pago em',dataBR(b.pagamento),null,brl(b.liquido)));
      }else{const c=r.base;
        linhasDet.push(linha('Canal',c.canal),linha('Diária',brl(c.noites?r2(c.valor/c.noites):null)),linha('Valor recebido',brl(c.valor)),
          c.hospedes!=null?linha('Pessoas',num(c.hospedes)):null,c.pets?linha('Pets',num(c.pets)):null,c.contato?linha('Contato',c.contato):null,
          c.descricao?el('p',{class:'obs',text:c.descricao}):null);}
      linhasDet.splice(1,0,linha('Check-in',r.horaEntrada||'—',null,dataBR(r.entrada)),linha('Check-out',r.horaSaida||'—',null,dataBR(r.saida)));
      const av=adicionaisDaReserva(r), totA=r2(av.reduce((s,a)=>s+a.valor,0));
      // adicionais: receita à parte (pessoa extra, pet); editar e excluir ficam em Custos e lucro, como os custos
      linhasDet.push(...av.map(a=>linha('Adicional · '+a.tipo+(a.descricao?' · '+a.descricao:''),'+'+brl(a.valor),COR.sobe,dataBR(a.data))));
      if(cv.length)linhasDet.push(...cv.map(c=>linha(c.categoria+(c.descricao?' · '+c.descricao:''),'-'+brl(c.valor),COR.desce,dataBR(c.data))));
      if(cv.length||av.length)linhasDet.push(el('div',{class:'linha total-g'},[el('span',{class:'n',text:av.length&&cv.length?'Recebido + adicionais − custos':av.length?'Recebido + adicionais':'Recebido menos custos'}),el('span',{text:brl(r2(r.valor+totA-totC))})]));
      const acoes=el('div',{class:'acoes-res'});
      const lc=el('button',{type:'button',text:'Lançar custo desta reserva'});lc.addEventListener('click',()=>abreLancamento({tipo:'custo',reservaRef:r.ref,data:r.saida<=HOJE?r.saida:HOJE}));acoes.append(lc);
      if(adicionaisOk){const la=el('button',{type:'button',text:'Lançar adicional (pessoa extra, pet)'});la.addEventListener('click',()=>abreLancamento({tipo:'adicional',reservaRef:r.ref}));acoes.append(la);}
      if(r.origem==='fora'){const ed=el('button',{type:'button',text:'Editar reserva'});ed.addEventListener('click',()=>abreLancamento({editar:{col:'reservas',item:r.base}}));acoes.append(ed);}
      else if(window.recantoHorarioAirbnb&&r.base.id){const hb=el('button',{type:'button',text:'Horários de check-in e check-out'});hb.addEventListener('click',()=>editaHorarios(r,det));acoes.append(hb);}
      const det=el('div',{class:'linhas'},linhasDet.filter(Boolean).concat([acoes]));
      const card=el('details',{class:'res','data-ref':r.ref},[el('summary',{},[el('span',{class:'av'+(r.origem==='fora'?' fora':''),'aria-hidden':'true',text:iniciais(r)}),
        el('span',{class:'qm'},[el('b',{text:nomeRes(r)}),el('span',{text:DIA_MES(r.entrada)+' – '+DIA_MES(r.saida)+' · '+r.noites+(r.noites===1?' noite':' noites')+(r.origem==='fora'?' · '+r.canal:'')})]),
        el('span',{class:'dir'},[el('span',{class:'pill '+cls,text:tx2}),el('span',{class:'vl',text:r.semCarga?'—':brl(r.valor)})])]),det]);
      if(abertasRes.has(r.ref))card.open=true;
      card.addEventListener('toggle',()=>{if(card.open)abertasRes.add(r.ref);else abertasRes.delete(r.ref);});
      return card;}));};
  busca.addEventListener('input',()=>{buscaRes=busca.value;pinta();});
  pg.append(resumo,cartao(null,[lista]));pinta();
  if(custoEstado==='carregando')pg.append(el('p',{class:'suave',text:'Carregando as reservas por fora…'}));
  const outros=RES.filter(r=>r.tipo==='credito'||(r.tipo!=='reserva'&&!r.codigo));
  if(outros.length)pg.append(acord('Créditos do Airbnb',[tabela(['Data','Descrição','Valor'],outros.map(r=>[dataBR(r.pagamento),r.descricao||'—',brl(r.liquido)]))]));
  if(DADOS.atualizado)pg.append(el('p',{class:'suave',text:'Dados do Airbnb atualizados em '+DADOS.atualizado+'.'}));
};
function editaHorarios(r,det){
  if(det.querySelector('.horarios'))return;
  const he=el('input',{type:'time',id:'hHe'+r.base.id.slice(0,8),step:'900'}), hs=el('input',{type:'time',id:'hHs'+r.base.id.slice(0,8),step:'900'});
  he.value=r.horaEntrada||'';hs.value=r.horaSaida||'';
  const ok=el('button',{type:'button',class:'principal',text:'Salvar horários'}), av=el('p',{class:'aviso',role:'status'});
  const caixa=el('div',{class:'horarios form'},[campoF('Check-in',he),campoF('Check-out',hs),el('div',{class:'larga folha-rodape'},[av,ok])]);
  det.append(caixa);he.focus();
  ok.addEventListener('click',async()=>{ok.disabled=true;av.textContent='Salvando…';
    try{await window.recantoHorarioAirbnb(r.base.id,horaOk(he.value)||null,horaOk(hs.value)||null);
      r.base.horaEntrada=horaOk(he.value);r.base.horaSaida=horaOk(hs.value);toast('Horários salvos.');render();}
    catch(e){av.textContent=textoErro(e);ok.disabled=false;}});
}
