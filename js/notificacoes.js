/* Recanto Agradável: Preferências do usuário e notificações do sino (inclui avisos no celular). Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- preferências do usuário (tema e ordem do Início) ---------- */
function prefs(){
  if(window.recantoPrefs)return window.recantoPrefs;
  let o=[];try{o=JSON.parse(localStorage.getItem('recanto-ordem-inicio')||'[]');}catch(e){}
  return {tema:window.recantoTemaLocal?recantoTemaLocal():'sistema',ordem_inicio:Array.isArray(o)?o:[]};
}
async function salvaPrefs(parcial){
  if(window.recantoPrefs)window.recantoPrefs=Object.assign({},window.recantoPrefs,parcial);
  if(window.recantoSalvaPrefs)return window.recantoSalvaPrefs(parcial);
  try{if('ordem_inicio' in parcial)localStorage.setItem('recanto-ordem-inicio',JSON.stringify(parcial.ordem_inicio));}catch(e){}
}

/* ---------- notificações ----------
   Geradas aqui a partir das reservas, dos pagamentos e dos custos já carregados.
   O que já foi lido fica guardado neste aparelho. */
const CHAVE_LIDAS='recanto-notif-lidas';
function lidas(){try{return new Set(JSON.parse(localStorage.getItem(CHAVE_LIDAS)||'[]'));}catch(e){return new Set();}}
function guardaLidas(s){try{localStorage.setItem(CHAVE_LIDAS,JSON.stringify([...s].slice(-400)));}catch(e){}}
const ICO_NT={chegada:'<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M10 20v-5h4v5"/>',
  saida:'<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"/><path d="M14 16l4-4-4-4"/><path d="M18 12H9"/>',
  custo:'<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zm0 0V6a2 2 0 0 1 2-2h10"/><path d="M16 13.5h.01"/>',
  pagamento:'<path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3.2 4.5 1.5 4.5 3.3-2 3.2-4.5 3.2-4.5-1.4-4.5-3.2"/>',
  mes:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  dados:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>'};
function somaDias(d,n){const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');}
function notificacoes(){
  const out=[], reservas=todasReservas();
  const nome=r=>r.hospede||'';
  reservas.forEach(r=>{
    const d=diasEntre(HOJE,r.entrada);
    if(d===0) out.push({id:'chega:'+r.ref,tipo:'chegada',quando:r.entrada,ir:'reservas',
      titulo:nome(r)?'Chegada hoje: '+nome(r):'Chegada hoje',texto:(r.horaEntrada?'Check-in às '+r.horaEntrada+' · ':'')+r.noites+(r.noites===1?' noite':' noites')+' · sai '+DIA_MES(r.saida)});
    else if(d>=1&&d<=3) out.push({id:'prep:'+r.ref,tipo:'chegada',quando:r.entrada,ir:'reservas',
      titulo:(nome(r)||'Reserva')+(d===1?' chega amanhã':' chega em '+d+' dias'),texto:'Deixe a casa pronta · '+DIA_MES(r.entrada)+(r.horaEntrada?' às '+r.horaEntrada:'')+' a '+DIA_MES(r.saida)});
    if(r.saida===HOJE) out.push({id:'sai:'+r.ref,tipo:'saida',quando:r.saida,lanc:{tipo:'custo',reservaRef:r.ref,data:HOJE},
      titulo:nome(r)?'Saída hoje: '+nome(r):'Saída hoje',texto:(r.horaSaida?'Check-out às '+r.horaSaida+' · ':'')+'registre a limpeza e os custos desta estadia'});
  });
  RES.filter(r=>r.status==='programada'&&r.pagamento).forEach(r=>{const p=diasEntre(HOJE,r.pagamento);
    if(p>=0&&p<=7) out.push({id:'pag:'+(r.codigo||r.pagamento),tipo:'pagamento',quando:r.pagamento,ir:'ganhos',
      titulo:'Repasse de '+brl(r.liquido)+(p===0?' hoje':p===1?' amanhã':' em '+p+' dias'),texto:(r.hospede?'Reserva de '+r.hospede+' · ':'Reserva de ')+DIA_MES(r.entrada)});});
  if(custoEstado==='pronto'){
    reservas.filter(r=>r.saida<HOJE&&r.saida>=somaDias(HOJE,-60)).forEach(r=>{
      if(!custosDaReserva(r).length)
        out.push({id:'custo:'+r.ref,tipo:'custo',quando:r.saida,lanc:{tipo:'custo',reservaRef:r.ref,data:r.saida},
          titulo:nome(r)?'Sem custos lançados: '+nome(r):'Estadia sem custos lançados',texto:DIA_MES(r.entrada)+' a '+DIA_MES(r.saida)+' · toque para registrar os custos'});});
  }
  const hojeDia=+HOJE.slice(8,10);
  if(hojeDia<=7){const m=somaDias(HOJE.slice(0,8)+'01',-1).slice(0,7), d=DADOS.meses[m];
    if(d) out.push({id:'fecha:'+m,tipo:'mes',quando:HOJE.slice(0,8)+'01',ir:'ganhos',
      titulo:NOMES_L[+m.slice(5)-1].replace(/^./,c=>c.toUpperCase())+' fechou com '+brl(d[1]),texto:'Receita bruta de '+brl(d[0])+' · taxa de '+brl(r2(d[0]-d[1]))});}
  if(DADOS.atualizado){const p=DADOS.atualizado.split('/'), iso=p[2]+'-'+p[1]+'-'+p[0], at=diasEntre(iso,HOJE);
    if(at>=20) out.push({id:'dados:'+iso,tipo:'dados',quando:iso,ir:'config',
      titulo:'Dados do Airbnb de '+DADOS.atualizado,texto:'Já faz '+at+' dias. Vale atualizar a carga.'});}
  const L=lidas();
  out.forEach(n=>n.nova=!L.has(n.id));
  return out.sort((x,y)=>(y.nova?1:0)-(x.nova?1:0)||y.quando.localeCompare(x.quando));
}
function atualizaSelo(){
  const s=document.getElementById('selo');if(!s)return;
  const n=notificacoes().filter(x=>x.nova).length;
  s.textContent=n>9?'9+':String(n);s.hidden=n===0;
  const b=document.getElementById('btnSino');if(b)b.setAttribute('aria-label',n?'Notificações, '+n+(n===1?' nova':' novas'):'Notificações');
}
function pintaNotif(){
  const lista=document.getElementById('notifLista');if(!lista)return;
  const itens=notificacoes();
  document.getElementById('btnLidas').disabled=!itens.some(n=>n.nova);
  if(!itens.length){lista.replaceChildren(el('p',{class:'notif-vazio',text:'Nada por aqui. Quando houver chegada, saída, repasse ou custo a lançar, aparece nesta lista.'}));return;}
  lista.replaceChildren(...itens.map(n=>{
    const b=el('button',{type:'button',class:'nt'+(n.nova?' nova':'')},[
      el('span',{class:'nt-i '+n.tipo,html:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO_NT[n.tipo]||'')+'</svg>'}),
      el('span',{class:'nt-t'},[el('b',{text:n.titulo}),el('span',{text:n.texto}),el('em',{text:dataBR(n.quando)})]),
      n.nova?el('span',{class:'ponto','aria-label':'Nova'}):null]);
    b.addEventListener('click',()=>{const L=lidas();L.add(n.id);guardaLidas(L);fechaNotif();if(n.lanc)abreLancamento(n.lanc);else if(n.ir)ir(n.ir);else{pintaNotif();atualizaSelo();}});
    return b;}));
}
/* avisos no celular (só no site com login; o artefato não tem envio) */
async function caixaPush(){
  const P=window.recantoPush;if(!P)return null;
  const est=el('span'), acoes=el('div',{class:'push-acoes'}), av=el('p',{class:'aviso',role:'status'});
  const caixa=el('div',{class:'push-caixa'},[el('div',{class:'trow-t'},[el('b',{text:'Avisos no celular'}),est]),acoes,av]);
  const botao=(t,fn,cls)=>{const b=el('button',{type:'button',class:cls||'',text:t});b.addEventListener('click',async()=>{b.disabled=true;av.textContent='';
      try{await fn();}catch(e){av.textContent=e&&e.code==='negado'?'A permissão foi negada. Libere em Ajustes > Notificações > Recanto.':'Não deu certo agora. Tente de novo.';}
      b.disabled=false;pinta();});return b;};
  async function pinta(){
    let s='inativo';try{s=await P.estado();}catch(e){}
    acoes.replaceChildren();
    if(s==='sem-suporte'){est.textContent=P.ios&&!P.instalado?'No iPhone, primeiro adicione o site à Tela de Início (Compartilhar > Adicionar à Tela de Início) e abra por lá.':'Este navegador não recebe avisos.';return;}
    if(P.ios&&!P.instalado){est.textContent='No iPhone, os avisos só chegam com o site aberto pela Tela de Início. Compartilhar > Adicionar à Tela de Início.';return;}
    if(s==='bloqueado'){est.textContent='Bloqueado neste aparelho. Libere nas configurações de notificação do sistema.';return;}
    if(s==='ativo'){est.textContent='Ligados neste aparelho. Chegam às 8h, quando houver algo para fazer.';
      acoes.append(botao('Enviar teste',async()=>{const r=await P.testar();av.textContent=r&&r.aparelhos?'Teste enviado. Deve chegar em instantes.':'Nenhum aparelho inscrito.';},'principal'),
        botao('Desligar',()=>P.desativar()));return;}
    est.textContent='Desligados neste aparelho.';
    acoes.append(botao('Ligar avisos neste aparelho',async()=>{await P.ativar();av.textContent='Avisos ligados.';},'principal'));
  }
  pinta();return caixa;
}
function abreNotif(){const g=document.getElementById('notif');pintaNotif();caixaPush().then(c=>{const v=document.querySelector('.push-caixa');if(v)v.remove();if(c&&!g.hidden)g.querySelector('.notif-lista').before(c);});g.hidden=false;document.getElementById('veuNotif').hidden=false;
  document.getElementById('btnSino').setAttribute('aria-expanded','true');const f=g.querySelector('.notif-x');if(f)f.focus();}
function fechaNotif(){document.getElementById('notif').hidden=true;document.getElementById('veuNotif').hidden=true;
  const b=document.getElementById('btnSino');if(b){b.setAttribute('aria-expanded','false');b.focus();}}
function repintaNotif(){atualizaSelo();if(!document.getElementById('notif').hidden)pintaNotif();if(pagina==='inicio')render();}
