/* Recanto Agradável: Tela Calendário. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
let mesCal=null, diaCal=null;
PG.calendario=pg=>{
  if(!mesCal)mesCal=HOJE.slice(0,7);
  const todas=todasReservas();
  const [ano,mes]=mesCal.split('-').map(Number), dias=diasNoMes(mesCal), primeiro=new Date(ano,mes-1,1).getDay();
  const iso=d=>mesCal+'-'+String(d).padStart(2,'0');
  const noite=d=>todas.filter(r=>r.entrada<=d&&r.saida>d);   // quem dorme na noite deste dia
  const manha=d=>todas.filter(r=>r.entrada<d&&r.saida>=d);    // quem acorda na casa neste dia
  const nomeMes=NOMES_L[mes-1].replace(/^./,c=>c.toUpperCase())+' de '+ano;
  // navegação
  const muda=n=>{const t=new Date(ano,mes-1+n,1);mesCal=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0');diaCal=null;render();};
  const ant=el('button',{type:'button','aria-label':'Mês anterior',text:'‹'}), prox=el('button',{type:'button','aria-label':'Próximo mês',text:'›'});
  const hoje=el('button',{type:'button',class:'cal-hoje',text:'Hoje'});
  ant.addEventListener('click',()=>muda(-1));prox.addEventListener('click',()=>muda(1));
  hoje.addEventListener('click',()=>{mesCal=HOJE.slice(0,7);diaCal=HOJE;render();});
  pg.append(el('div',{class:'cal-nav'},[ant,el('h2',{class:'cal-tit',text:nomeMes,'aria-live':'polite'}),prox,hoje]));
  // resumo do mês
  let ocup=0,bloq=0;for(let d=1;d<=dias;d++){if(noite(iso(d)).length)ocup++;else if(bloqueado(iso(d)))bloq++;}
  const ocupado=d=>noite(d).length||bloqueado(d);
  const livre=[];{let i=0;while(i<120){while(i<120&&ocupado(somaDias(HOJE,i)))i++;const s=i;while(i<120&&!ocupado(somaDias(HOJE,i)))i++;
    if(i-s>=2){livre.push([somaDias(HOJE,s),i-s]);break;}}}
  const abertos=dias-bloq;
  pg.append(el('div',{class:'kpis'},[kpi('Noites ocupadas',num(ocup),'de '+dias+' no mês'),
    kpi('Ocupação',pct(abertos?ocup/abertos:null),bloq?'sem as bloqueadas, como o Airbnb · '+pct(ocup/dias)+' do mês':'sobre os dias do mês'),
    kpi('Livres',num(dias-ocup-bloq),bloq?num(bloq)+(bloq===1?' bloqueada':' bloqueadas'):''),
    kpi('Próxima janela livre',livre.length?DIA_MES(livre[0][0]):'—',livre.length?livre[0][1]+' noites ou mais':'nos próximos 4 meses')]));
  // grade
  const sem=['D','S','T','Q','Q','S','S'], semL=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  const grade=el('div',{class:'cal-grade',role:'group','aria-label':nomeMes});
  sem.forEach((s,i)=>grade.append(el('span',{class:'cal-sem','aria-hidden':'true',title:semL[i],text:s})));
  for(let i=0;i<primeiro;i++)grade.append(el('span',{class:'cal-vazio','aria-hidden':'true'}));
  for(let d=1;d<=dias;d++){
    const dia=iso(d), n=noite(dia), m=manha(dia), chega=n.find(r=>r.entrada===dia), sai=m.find(r=>r.saida===dia), bl=!n.length&&bloqueado(dia);
    const desc=[d+' de '+NOMES_L[mes-1]];
    if(bl)desc.push('bloqueado no Airbnb');
    else if(!n.length&&!m.length)desc.push('livre');
    if(sai)desc.push('saída de '+nomeRes(sai));
    if(chega)desc.push('entrada de '+nomeRes(chega));
    if(n.length&&!chega)desc.push('ocupado por '+nomeRes(n[0]));
    if(n.length>1)desc.push('atenção: '+n.length+' reservas na mesma noite');
    const b=el('button',{type:'button',class:'cal-dia'+(bl?' bloq':'')+(dia===HOJE?' hoje':'')+(dia===diaCal?' sel':'')+(n.length>1?' choque':''),'aria-pressed':String(dia===diaCal)},[
      el('i',{class:'meia manha'+(m.length?' '+m[0].origem:'')}),el('i',{class:'meia tarde'+(n.length?' '+n[0].origem:'')}),
      el('span',{class:'num','aria-hidden':'true',text:String(d)}),chega?el('span',{class:'quem','aria-hidden':'true',text:(chega.hospede||'').split(' ')[0]||'•'}):null,
      el('span',{class:'so-leitor',text:desc.join(', ')})]);
    b.addEventListener('click',()=>{diaCal=dia===diaCal?null:dia;render();const s=document.querySelector('.cal-dia.sel');if(s)s.focus();});
    grade.append(b);
  }
  pg.append(cartao(null,[grade,legenda([[COR.liquido,'Airbnb'],[COR.marca,'Por fora'],[COR.apagado,'Bloqueado'],[COR.grade,'Livre']])]));
  // detalhe do dia
  if(diaCal&&diaCal.slice(0,7)===mesCal){
    const n=noite(diaCal), m=manha(diaCal), quem=[...new Set(m.concat(n))];
    const filhos=[];
    quem.forEach(r=>{
      const papel=r.entrada===diaCal?'Entra hoje'+(r.horaEntrada?' às '+r.horaEntrada:''):r.saida===diaCal?'Sai hoje'+(r.horaSaida?' às '+r.horaSaida:''):'Hospedado';
      const ac=el('div',{class:'acoes-res'});
      const ver=el('button',{type:'button',text:'Ver reserva'});ver.addEventListener('click',()=>{filtroRes='todas';buscaRes=r.hospede||'';ir('reservas');});ac.append(ver);
      const lc=el('button',{type:'button',text:'Lançar custo'});lc.addEventListener('click',()=>abreLancamento({tipo:'custo',reservaRef:r.ref,data:diaCal<=HOJE?diaCal:HOJE}));ac.append(lc);
      if(r.origem==='fora'){const ed=el('button',{type:'button',text:'Editar'});ed.addEventListener('click',()=>abreLancamento({editar:{col:'reservas',item:r.base}}));ac.append(ed);}
      filhos.push(el('div',{class:'ini-agora'},[el('span',{class:'av'+(r.origem==='fora'?' fora':''),'aria-hidden':'true',text:iniciais(r)}),
        el('span',{class:'qm'},[el('b',{text:nomeRes(r)}),el('span',{text:papel+' · '+DIA_MES(r.entrada)+' a '+DIA_MES(r.saida)+' · '+(r.origem==='fora'?r.canal:'Airbnb')})]),el('span',{class:'vl',text:brl(r.valor)})]),ac);});
    if(!n.length&&bloqueado(diaCal))filhos.push(el('p',{class:'suave',text:'Bloqueado no calendário do Airbnb.'}));
    else if(!n.length){let k=0;while(k<120&&!ocupado(somaDias(diaCal,k)))k++;
      filhos.push(el('p',{class:'suave',text:k>=120?'Livre por mais de 4 meses.':'Livre por '+k+(k===1?' noite':' noites')+', até '+DIA_MES(somaDias(diaCal,k))+'.'}));}
    if(!n.length){
      if(diaCal>=HOJE){const nr=el('button',{type:'button',class:'principal novo-lanc'},[icone('<path d="M12 5v14M5 12h14"/>'),el('span',{text:'Lançar reserva a partir de '+DIA_MES(diaCal)})]);
        nr.addEventListener('click',()=>abreLancamento({tipo:'reserva',entrada:diaCal}));filhos.push(nr);}}
    pg.append(cartao(dataBR(diaCal)+' · '+semL[new Date(diaCal+'T12:00:00').getDay()],filhos));
  }
  const sinc=el('div',{class:'cal-sync'});
  if(DADOS.bloqueios===undefined)sinc.append(el('p',{class:'suave',text:'Os bloqueios do Airbnb aparecem no site com login.'}));
  else{const em=DADOS.bloqueiosEm?new Date(DADOS.bloqueiosEm):null;
    const txt=el('p',{class:'suave',role:'status',text:'Calendário do Airbnb '+(em?'atualizado em '+em.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'ainda não sincronizado')+'. Atualiza sozinho a cada 3 horas.'});
    sinc.append(txt);
    if(window.recantoSincronizaCalendario){const bt=el('button',{type:'button',text:'Atualizar agora'});
      bt.addEventListener('click',async()=>{bt.disabled=true;txt.textContent='Atualizando…';
        try{const r=await window.recantoSincronizaCalendario();toast('Calendário atualizado: '+r.reservas+' reservas e '+r.bloqueios+' bloqueios.');render();}
        catch(e){txt.textContent='Não deu para atualizar agora. Tente de novo em instantes.';bt.disabled=false;}});sinc.append(bt);}}
  pg.append(sinc);
};
