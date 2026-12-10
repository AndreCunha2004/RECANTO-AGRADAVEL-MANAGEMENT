/* Recanto Agradável: Estado do painel, seções do menu, reservas e custos (Airbnb + por fora). Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- estado ---------- */
const SECOES=[
  {id:'inicio',nome:'Início',curto:'Início',barra:true,destaque:true,ico:'<path d="M4 11.5L12 4l8 7.5"/><path d="M6 10.5V20h12v-9.5"/>'},
  {id:'visao',nome:'Visão geral',curto:'Geral',filtro:true,ico:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'},
  {id:'ganhos',nome:'Ganhos',curto:'Ganhos',barra:true,ico:'<path d="M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.6 4.5 3.2 4.5 1.5 4.5 3.3-2 3.2-4.5 3.2-4.5-1.4-4.5-3.2"/>'},
  {id:'mes',nome:'Mês a mês',curto:'Mês',fim:true,ico:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>'},
  {id:'comparativo',nome:'Comparativo',curto:'Comparar',ico:'<path d="M5 20V10M10 20V4M15 20v-8M20 20V7"/>'},
  {id:'sazonalidade',nome:'Sazonalidade',ico:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'},
  {id:'dinamica',nome:'Tabela dinâmica',fim:true,ico:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M10 10v10"/>'},
  {id:'taxas',nome:'Taxas Airbnb',filtro:true,ico:'<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'},
  {id:'ocupacao',nome:'Ocupação',ico:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'},
  {id:'calendario',nome:'Calendário',ico:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8.5 15l2 2 4-4"/>'},
  {id:'reservas',nome:'Reservas',curto:'Reservas',barra:true,fim:true,ico:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'},
  {id:'resultado',nome:'Custos e lucro',curto:'Custos',filtro:true,barra:true,ico:'<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7zm0 0V6a2 2 0 0 1 2-2h10"/><path d="M16 13.5h.01"/>'},
  {id:'importar',nome:'Importar',curto:'Importar',ico:'<path d="M12 3v12M8 11l4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'},
  {id:'config',nome:'Configurações',rodape:true,ico:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'}
];
const icone=s=>el('span',{html:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+s+'</svg>',style:'display:inline-flex'});
let pagina='inicio', de='2026-01', ate='2026-11', mesSel=TODOS[TODOS.length-1], metrica='bruto', pend=null, anoRank=ANOS[ANOS.length-1];
let pv={linhas:'mes',valor:'bruto',como:'valor',ord:null};
const RES=(DADOS.reservas||(DADOS.futuras||[]).map(f=>Object.assign({status:'programada'},f))).slice();
const HOJE=(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})();
const diasEntre=(x,y)=>Math.round((Date.parse(y)-Date.parse(x))/864e5);
const DIA_MES=s=>{const [y,m,d]=s.split('-');return +d+' '+NOMES[+m-1]+(y!==HOJE.slice(0,4)?' '+y:'');};
// noites de estadia que caem em cada mês (para ocupação mensal)
function noitesPorMes(){const out={};RES.filter(r=>r.tipo==='reserva'&&r.entrada&&r.saida).forEach(r=>{let d=new Date(r.entrada+'T12:00:00');const f=new Date(r.saida+'T12:00:00');while(d<f){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');out[k]=(out[k]||0)+1;d.setDate(d.getDate()+1);}});return out;}
function noitesTodasPorMes(){const out={};todasReservas().forEach(r=>{let d=new Date(r.entrada+'T12:00:00');const f=new Date(r.saida+'T12:00:00');while(d<f){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');out[k]=(out[k]||0)+1;d.setDate(d.getDate()+1);}});return out;}
const diasNoMes=ym=>new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();
let filtroRes='proximas', buscaRes='', mesGanho=null, abertasRes=new Set();
let comp=[ANOS[ANOS.length-2],ANOS[ANOS.length-1]];
function seletorComp(){const mk=(i,rotulo)=>{const s=el('select',{'aria-label':rotulo});ANOS.forEach(x=>{const o=el('option',{value:x,text:x});if(x===comp[i])o.selected=true;s.append(o);});
  s.addEventListener('change',()=>{const v=s.value,o=comp[1-i];comp[i]=v;if(v===o)comp[1-i]=ANOS.find(x=>x!==v);comp.sort();render();});return s;};
  return el('div',{class:'comp-anos'},[el('span',{text:'Comparar'}),mk(0,'Primeiro ano'),el('span',{text:'com'}),mk(1,'Segundo ano')]);}

/* ---------- custos (guardados junto com o painel publicado) ---------- */
const CATEGORIAS=['Limpeza','Manutenção','Piscina','Gramado','Pintura','Reforma','Danos','Reposição','Luz','Água','Internet','IPTU','Outros'];
const SUGESTAO_CUSTO={Limpeza:'Faxina pós-saída',Manutenção:'Conserto',Piscina:'Limpeza da piscina',Gramado:'Corte de grama',Pintura:'Pintura do muro',
  Reforma:'Reforma',Danos:'Reparo de dano do hóspede',Reposição:'Reposição de itens',Luz:'Conta de luz',Água:'Conta de água',Internet:'Internet',IPTU:'IPTU'};
const CANAIS=['Indicação','Contato direto','Booking','Outra plataforma'];
let custos=[], reservasFora=[], tipoLanc='custo', custoEstado='carregando', cap={db:null,assets:null}, pintaCustos=null;
const idOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{6,64}(\.[a-z0-9]{2,5})?$/.test(s);
const horaOk=s=>typeof s==='string'&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(s)?s:'';
const refOk=s=>typeof s==='string'&&/^(airbnb|fora):[A-Za-z0-9-]{3,64}$/.test(s)?s:null;
const txt=(s,n)=>typeof s==='string'?s.slice(0,n):'';
const inteiro=(v,min,max)=>{const n=Number(v);return v!==null&&v!==''&&Number.isInteger(n)&&n>=min&&n<=max?n:null;};
function normalizaCusto(id,d){
  if(!d||typeof d.data!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.data))return null;
  const v=Number(d.valor);if(!(v>0)||!isFinite(v))return null;
  return {id,data:d.data,categoria:CATEGORIAS.includes(d.categoria)?d.categoria:'Outros',descricao:typeof d.descricao==='string'?d.descricao.slice(0,200):'',
    valor:r2(v),anexo:idOk(d.anexo)?d.anexo:null,anexoTipo:typeof d.anexoTipo==='string'?d.anexoTipo:'',reservaRef:refOk(d.reservaRef)};
}
function normalizaReserva(id,d){
  const dt=/^\d{4}-\d{2}-\d{2}$/;
  if(!d||typeof d.entrada!=='string'||typeof d.saida!=='string'||!dt.test(d.entrada)||!dt.test(d.saida)||d.saida<=d.entrada)return null;
  const v=Number(d.valor);if(!(v>0)||!isFinite(v))return null;
  return {id,entrada:d.entrada,saida:d.saida,noites:Math.round((Date.parse(d.saida)-Date.parse(d.entrada))/864e5),canal:CANAIS.includes(d.canal)?d.canal:'Outra plataforma',
    descricao:typeof d.descricao==='string'?d.descricao.slice(0,200):'',valor:r2(v),anexo:idOk(d.anexo)?d.anexo:null,anexoTipo:typeof d.anexoTipo==='string'?d.anexoTipo:'',
    hospede:txt(d.hospede,120).trim(),horaEntrada:horaOk(d.horaEntrada),horaSaida:horaOk(d.horaSaida),hospedes:inteiro(d.hospedes,1,30),pets:inteiro(d.pets,0,10),contato:txt(d.contato,120)};
}
/* adicionais: receita cobrada à parte e ligada a uma reserva (pessoa extra, pet, outro).
   adicionaisOk só fica true se a tabela existir no banco; sem ela, as telas escondem os adicionais. */
const TIPOS_ADICIONAL=['Pessoa extra','Pet','Outro'];
let adicionais=[], adicionaisOk=false;
function normalizaAdicional(id,d){
  if(!d||typeof d.data!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.data))return null;
  const v=Number(d.valor), ref=refOk(d.reservaRef);if(!(v>0)||!isFinite(v)||!ref)return null;
  return {id,data:d.data,tipo:TIPOS_ADICIONAL.includes(d.tipo)?d.tipo:'Outro',descricao:typeof d.descricao==='string'?d.descricao.slice(0,200):'',valor:r2(v),reservaRef:ref};
}
const adicionaisDaReserva=r=>adicionais.filter(a=>a.reservaRef===r.ref);
// adicional conta no mês de entrada da reserva (como a reserva por fora); se a reserva não for achada, no mês da data lançada
function mesDoAdicional(a,todas){const r=(todas||todasReservas()).find(x=>x.ref===a.reservaRef);return (r?r.entrada:a.data).slice(0,7);}
function adicionaisNoPeriodo(){const todas=todasReservas();return adicionais.filter(a=>{const m=mesDoAdicional(a,todas);return m>=de&&m<=ate;});}
/* todas as reservas num formato só: Airbnb (da carga) e por fora (lançadas aqui) */
function todasReservas(){
  const a=RES.filter(r=>r.tipo==='reserva'&&r.entrada&&r.saida).map(r=>({ref:'airbnb:'+(r.codigo||r.id||r.entrada),origem:'airbnb',canal:'Airbnb',
    hospede:r.hospede||'',entrada:r.entrada,saida:r.saida,noites:r.noites||diasEntre(r.entrada,r.saida),valor:r.liquido,horaEntrada:horaOk(r.horaEntrada),horaSaida:horaOk(r.horaSaida),base:r}));
  const f=reservasFora.map(c=>({ref:'fora:'+c.id,origem:'fora',canal:c.canal,hospede:c.hospede,entrada:c.entrada,saida:c.saida,noites:c.noites,valor:c.valor,
    horaEntrada:c.horaEntrada,horaSaida:c.horaSaida,base:c}));
  // reservas que o calendário do Airbnb já mostra, mas que ainda não vieram na carga dos relatórios
  const cods=new Set(RES.map(r=>r.codigo).filter(Boolean));
  const novas=(DADOS.bloqueios||[]).filter(b=>b.tipo==='reserva'&&!(b.codigo&&cods.has(b.codigo))&&!a.some(r=>r.entrada<b.fim&&r.saida>b.inicio))
    .map(b=>({ref:'airbnb:'+(b.codigo||b.inicio),origem:'airbnb',canal:'Airbnb',hospede:'',entrada:b.inicio,saida:b.fim,noites:diasEntre(b.inicio,b.fim),valor:0,
      horaEntrada:'',horaSaida:'',semCarga:true,base:{codigo:b.codigo,bruto:0,taxa:0,limpeza:0,pet:0,liquido:0,noites:diasEntre(b.inicio,b.fim),entrada:b.inicio,saida:b.fim}}));
  return a.concat(f,novas);
}
const bloqueado=d=>(DADOS.bloqueios||[]).some(b=>b.tipo==='bloqueio'&&b.inicio<=d&&b.fim>d);
const nomeRes=r=>r.hospede||(r.semCarga?'Nova reserva Airbnb':r.origem==='fora'?'Reserva por fora':'Hóspede');
const iniciais=r=>r.hospede?r.hospede.trim().split(/\s+/).map(p=>p[0]).slice(0,2).join('').toUpperCase():String(+r.entrada.slice(8,10));
function custosDaReserva(r){const fim=somaDias(r.saida,3);return custos.filter(c=>c.reservaRef===r.ref||(!c.reservaRef&&c.data>=r.entrada&&c.data<=fim));}
// reserva por fora conta no mês da entrada
function reservasNoPeriodo(){return reservasFora.filter(c=>{const m=c.entrada.slice(0,7);return m>=de&&m<=ate;});}
function custosNoPeriodo(){return custos.filter(c=>{const m=c.data.slice(0,7);return m>=de&&m<=ate;});}
function repintaCustos(){ if(pagina==='resultado'&&pintaCustos)pintaCustos(); }
// lançamento novo, editado ou excluído (por qualquer um dos três): atualiza a tela aberta
function mudouLancamentos(){
  if(pagina==='resultado'&&pintaCustos)pintaCustos();
  else if(pagina==='reservas'||pagina==='calendario'||pagina==='taxas'){const y=scrollY;render();scrollTo(0,y);}
  repintaNotif();
}
function iniciaCustos(){
  if(!(window.claude&&typeof window.claude.use==='function')){custoEstado='indisponivel';return;}
  const limite=setTimeout(()=>{if(custoEstado==='carregando'){custoEstado='indisponivel';repintaCustos();}},10000);
  const falha=()=>{clearTimeout(limite);custoEstado='indisponivel';repintaCustos();};
  try{
    window.claude.use('db').then(db=>{
      if(!db){falha();return;}
      cap.db=db;
      db.collection('custos').onSnapshot(snap=>{clearTimeout(limite);
        custos=snap.docs.map(d=>normalizaCusto(d.id,d.data())).filter(Boolean);custoEstado='pronto';mudouLancamentos();},falha);
      db.collection('reservas').onSnapshot(snap=>{reservasFora=snap.docs.map(d=>normalizaReserva(d.id,d.data())).filter(Boolean);mudouLancamentos();},()=>{});
      db.collection('adicionais').onSnapshot(snap=>{adicionais=snap.docs.map(d=>normalizaAdicional(d.id,d.data())).filter(Boolean);adicionaisOk=true;mudouLancamentos();},()=>{adicionaisOk=false;adicionais=[];});
    }).catch(falha);
    window.claude.use('assets').then(a=>{cap.assets=a||null;repintaCustos();}).catch(()=>{});
  }catch(e){falha();}
}
function textoErro(e){const c=e&&e.code;
  if(c==='invalid_argument'||c==='not_granted'||c==='revoked')return 'Esta conta não tem permissão para alterar os custos.';
  if(c==='quota_exceeded'||c==='quota_or_state')return 'O limite de armazenamento foi atingido. Exclua lançamentos ou anexos antigos.';
  if(c==='too_large')return 'O anexo passa de 20 MB. Escolha um arquivo menor.';
  if(c==='unsupported_type')return 'Tipo de arquivo não aceito. Use foto em JPG ou PNG, ou PDF.';
  return 'Não foi possível concluir agora. Tente de novo.';}
const dataBR=s=>s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4);
const temDado=m=>!!DADOS.meses[m]||custos.some(c=>c.data.slice(0,7)===m)||reservasFora.some(c=>c.entrada.slice(0,7)===m);

/* ---------- seções: cada tela fica em js/telas/<id>.js e preenche PG[id] ---------- */
const PG={};
