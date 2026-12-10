/* Recanto Agradável: Utilitários, componentes de tela (cartão, indicador, tabela) e gráficos. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- utilitários ---------- */
const NOMES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const NOMES_L=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const ANOS=Object.keys(DADOS.anos);
const TODOS=Object.keys(DADOS.meses).sort();
// Cores dos dados (significado fixo; ver DESIGN.md)
const CORES={
  claro:{liquido:'#4f6b57',taxa:'#b9767f',anos:['#b5a17c','#4f6b57'],sobe:'#4f6b57',desce:'#b9767f',marca:'#8a7250',apagado:'#d9cdb6',
    grade:'#f1eadf',tinta:'#2b2926',tinta2:'#7a746b',calor:['#f3ecdf','#e0dcc4','#b3bfa4','#5e7a64','#3f5a47'],calorTexto:'#ffffff',
    fundo:'#ffffff',dicaFundo:'#faf7f1',dicaBorda:'#e2d8c6',programado:'#cfdccf',pagoOutros:'#7f9886',programadoFundo:'#e3ece3',fora:'#8fa694'},
  escuro:{liquido:'#8fb39a',taxa:'#d39aa2',anos:['#c9b48c','#8fb39a'],sobe:'#8fb39a',desce:'#d39aa2',marca:'#c9ad85',apagado:'#4a443b',
    grade:'#2d2924',tinta:'#efe9df',tinta2:'#a9a196',calor:['#2a2722','#36382e','#4c5c48','#77987f','#b4d0b9'],calorTexto:'#1c1a17',
    fundo:'#1c1a17',dicaFundo:'#2d2924',dicaBorda:'#3d3830',programado:'#4d5e51',pagoOutros:'#62806b',programadoFundo:'#2c3a30',fora:'#7d9c85'}};
const esquemaAtual=()=>document.documentElement.getAttribute('data-esquema')==='escuro'?'escuro':'claro';
const COR=Object.assign({},CORES[esquemaAtual()]);
function corTema(){Object.assign(COR,CORES[esquemaAtual()]);padroesOk=false;}
const brl=v=>v==null||isNaN(v)?'sem dados':v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pct=v=>v==null||isNaN(v)?'—':(v*100).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const num=(v,d=0)=>v==null||isNaN(v)?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const compacto=v=>v==null?'—':v===0?'0':Math.abs(v)>=1000?num(v/1000,1)+' mil':num(v);
const r2=v=>Math.round(v*100)/100;
const rot=ym=>NOMES[+ym.slice(5)-1]+'/'+ym.slice(2,4);
const varia=(a,b)=>a?((b>=a?'+':'')+pct((b-a)/a)):'—';
const eixoR=v=>Math.abs(v)>=1000?'R$ '+num(v/1000)+' mil':'R$ '+num(v);
const ym2=(a,m)=>a+'-'+String(m).padStart(2,'0');
function el(tag,attrs={},filhos=[]){const e=document.createElement(tag);
  for(const k in attrs){ if(k==='class')e.className=attrs[k]; else if(k==='text')e.textContent=attrs[k]; else if(k==='html')e.innerHTML=attrs[k]; else e.setAttribute(k,attrs[k]); }
  (Array.isArray(filhos)?filhos:[filhos]).forEach(f=>{ if(f!=null) e.append(f); }); return e; }
function listaMeses(de,ate){const out=[];let [a,m]=de.split('-').map(Number);const [af,mf]=ate.split('-').map(Number);
  while(a<af||(a===af&&m<=mf)){out.push(ym2(a,m));m++;if(m>12){m=1;a++;}}return out;}
function soma(meses){let b=0,l=0;meses.forEach(ym=>{const d=DADOS.meses[ym];if(d){b+=d[0];l+=d[1];}});
  return {bruto:r2(b),liquido:r2(l),taxa:r2(b-l),aliq:b?(b-l)/b:null};}
function anoExato(de,ate){for(const a of ANOS){const A=DADOS.anos[a];if(A.ini===de&&A.fim===ate)return A;}return null;}
const valor=(ym,metr)=>{const d=DADOS.meses[ym];if(!d)return null;return metr==='bruto'?d[0]:metr==='liquido'?d[1]:r2(d[0]-d[1]);};
const aliq=ym=>{const d=DADOS.meses[ym];return d&&d[0]?(d[0]-d[1])/d[0]:null;};
const NOME_METRICA={bruto:'Receita bruta',liquido:'Receita líquida',taxa:'Taxa Airbnb',aliq:'Taxa efetiva'};

/* ---------- componentes ---------- */
function tabela(cab,linhas,total){
  const t=el('table');t.append(el('thead',{},el('tr',{},cab.map(c=>el(c?'th':'td',{text:c||''})))));
  const tb=el('tbody');linhas.forEach((l,i)=>{const tr=el('tr',{class:(total&&i===linhas.length-1)?'total':''});l.forEach(c=>tr.append(el('td',{text:c})));tb.append(tr);});
  t.append(tb);return el('div',{class:'rolagem',tabindex:'0',role:'group','aria-label':'Tabela, role para os lados'},t);}
function cartao(titulo,filhos,extra){return el('section',{class:'cartao'},[titulo||extra?el('div',{class:'cab'},[titulo?el('h2',{text:titulo}):el('span'),extra||null]):null].concat(filhos));}
function kpi(r,v,s){return el('div',{class:'kpi'},[el('span',{class:'r',text:r}),el('span',{class:'v ajusta',text:v}),s?el('span',{class:'s',text:s}):null]);}
function linha(nome,valorTxt,cor,extra){return el('div',{class:'linha'},[cor?el('i',{class:'pt',style:'background:'+cor}):null,el('span',{class:'n',text:nome}),extra?el('span',{class:'q',text:extra}):null,el('span',{text:valorTxt})]);}
function seg(opcoes,atual,aoMudar,rotulo){const g=el('div',{class:'seg',role:'group','aria-label':rotulo});
  opcoes.forEach(([v,t])=>{const b=el('button',{type:'button','aria-pressed':String(v===atual),text:t});b.addEventListener('click',()=>aoMudar(v));g.append(b);});return g;}
function acord(titulo,filhos){return el('details',{class:'acord'},[el('summary',{text:titulo}),el('div',{class:'corpo'},filhos)]);}
function legenda(itens){return el('div',{class:'legenda'},itens.map(([cor,t])=>el('span',{},[el('i',{class:'pt',style:'background:'+cor}),document.createTextNode(t)])));}
function copiarCsv(btn,area,csv){
  const rotulo=btn.textContent, falha=()=>{area.hidden=false;area.value=csv;area.select();btn.textContent='Selecione e copie o texto abaixo';};
  try{navigator.clipboard.writeText(csv).then(()=>{btn.textContent='Copiado';setTimeout(()=>btn.textContent=rotulo,1800);},falha);}catch(e){falha();}
}

/* encolhe o texto só o suficiente para caber: nenhum valor sobrepõe o cartão ou o gráfico */
function encaixa(raiz){
  (raiz||document).querySelectorAll('.ajusta').forEach(e=>{
    e.style.fontSize='';
    let f=parseFloat(getComputedStyle(e).fontSize)||15;
    const min=Math.max(10,f-6);
    let n=0;
    while(f>min && e.scrollWidth>e.clientWidth+0.5 && n++<20){ f=Math.round((f-0.5)*10)/10; e.style.fontSize=f+'px'; }
  });
}

/* dica flutuante para elementos fora dos gráficos */
const dicaEl=()=>document.getElementById('dica');
function comDica(alvo,titulo,texto){
  const mostra=e=>{const d=dicaEl();d.replaceChildren(el('b',{text:titulo}),document.createTextNode(texto));d.hidden=false;
    const r=alvo.getBoundingClientRect();let x=(e&&e.clientX!=null?e.clientX:r.left+r.width/2)+12,y=(e&&e.clientY!=null?e.clientY:r.top)-10;
    const w=d.offsetWidth,hh=d.offsetHeight;if(x+w>innerWidth-8)x=innerWidth-w-8;y=y-hh<8?y+24:y-hh;d.style.left=x+'px';d.style.top=y+'px';};
  const some=()=>{dicaEl().hidden=true;};
  alvo.addEventListener('mouseenter',mostra);alvo.addEventListener('mousemove',mostra);alvo.addEventListener('mouseleave',some);
  alvo.addEventListener('focus',()=>mostra());alvo.addEventListener('blur',some);
}

/* gráficos: se a biblioteca não carregar, os números continuam nas tabelas e listas */
let graficos=[], padroesOk=false;
function desenha(cv,config){
  if(!window.Chart){cv.parentElement.hidden=true;return;}
  if(!padroesOk){padroesOk=true;const D=Chart.defaults;
    D.color=COR.tinta2;D.font.family="'IBM Plex Sans',system-ui,sans-serif";D.font.size=12;
    D.plugins.legend.labels.usePointStyle=true;D.plugins.legend.labels.boxHeight=7;D.plugins.legend.position='bottom';
    const T=D.plugins.tooltip;T.backgroundColor=COR.dicaFundo;T.titleColor=COR.tinta;T.bodyColor=COR.tinta;T.footerColor=COR.tinta2;
    T.borderColor=COR.dicaBorda;T.borderWidth=1;T.padding=10;T.cornerRadius=10;T.usePointStyle=true;T.boxPadding=4;
    T.titleFont={weight:'500'};T.footerFont={weight:'400'};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)D.animation=false;}
  graficos.push(new Chart(cv,config));
}
const escalas=(fmt,emp)=>({x:{stacked:!!emp,grid:{display:false},border:{color:COR.grade}},y:{stacked:!!emp,beginAtZero:true,border:{display:false},grid:{color:COR.grade},ticks:{callback:fmt,maxTicksLimit:5}}});
function areaGrafico(rotulo){const cv=el('canvas',{role:'img','aria-label':rotulo});return {caixa:el('div',{class:'grafico'},cv),cv};}
function rosca(partes,centroValor,centroRotulo,fmt){
  const total=partes.reduce((s,p)=>s+p.valor,0);
  const cv=el('canvas',{role:'img','aria-label':partes.map(p=>p.nome+' '+fmt(p.valor)).join(', ')});
  const caixa=el('div',{class:'rosca-cv'},[cv,el('div',{class:'rosca-centro'},[el('b',{class:'ajusta',text:centroValor}),el('span',{text:centroRotulo})])]);
  const linhas=el('div',{class:'linhas'},partes.map(p=>linha(p.nome,fmt(p.valor),p.cor,total?pct(p.valor/total):'')));
  const raiz=el('div',{class:'rosca'},[caixa,linhas]);
  setTimeout(()=>{if(cv.isConnected)desenha(cv,{type:'doughnut',data:{labels:partes.map(p=>p.nome),datasets:[{data:partes.map(p=>p.valor),backgroundColor:partes.map(p=>p.cor),borderWidth:0,spacing:2,borderRadius:4}]},
    options:{cutout:'74%',maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.label+': '+fmt(c.parsed)+' ('+pct(c.parsed/total)+')'}}}}});},0);
  return raiz;
}
