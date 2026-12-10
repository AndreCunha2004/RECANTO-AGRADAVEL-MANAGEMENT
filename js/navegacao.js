/* Recanto Agradável: Período, navegação e partida do painel. Carrega por último. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- período ---------- */
function rotuloPeriodo(){return de===ate?rot(de):rot(de)+' – '+rot(ate);}
function anosDoFiltro(){const s=new Set(ANOS);custos.forEach(c=>s.add(c.data.slice(0,4)));reservasFora.forEach(c=>s.add(c.entrada.slice(0,4)));return [...s].sort();}
function montaPop(){
  const pop=document.getElementById('popPeriodo');pop.replaceChildren();
  anosDoFiltro().forEach(a=>{pop.append(el('h3',{text:a}));
    pop.append(el('div',{class:'grade-meses'},listaMeses(a+'-01',a+'-12').map(m=>{
      const ponta=pend?m===pend:(m===de||m===ate), dentro=!pend&&m>de&&m<ate;
      const b=el('button',{type:'button',class:'mes'+(ponta?' ponta':dentro?' dentro':''),text:NOMES[+m.slice(5)-1],'aria-label':NOMES_L[+m.slice(5)-1]+' de '+a});
      if(!temDado(m))b.disabled=true;
      b.addEventListener('click',()=>{ if(!pend){pend=m;montaPop();} else {de=pend<m?pend:m;ate=pend<m?m:pend;pend=null;fechaPop();render();} });
      return b;})));});
  pop.append(el('p',{class:'dica-pop',text:pend?'Agora toque no mês final.':'Toque no mês inicial e depois no mês final.'}));
}
function abrePop(){pend=null;montaPop();document.getElementById('popPeriodo').hidden=false;document.getElementById('btnPeriodo').setAttribute('aria-expanded','true');}
function fechaPop(){pend=null;document.getElementById('popPeriodo').hidden=true;document.getElementById('btnPeriodo').setAttribute('aria-expanded','false');}

/* ---------- navegação ---------- */
const celular=()=>matchMedia('(max-width:860px)').matches;
function render(){
  if(arrastandoInicio){renderPendente=true;return;}
  const s=SECOES.find(x=>x.id===pagina)||SECOES[0];pagina=s.id;
  graficos.forEach(g=>g.destroy());graficos=[];pintaCustos=null;dicaEl().hidden=true;
  document.getElementById('titulo').textContent=s.nome;
  SECOES.forEach(x=>{[document.getElementById('nav-'+x.id),document.getElementById('tab-'+x.id)].forEach(b=>{if(!b)return;if(x.id===pagina)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});});
  document.getElementById('periodo').hidden=!s.filtro;
  const bp=document.getElementById('btnPeriodo');bp.replaceChildren(icone('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>'),document.createTextNode(rotuloPeriodo()));
  document.querySelectorAll('.atalho').forEach(b=>{const k=b.dataset.atalho;const on=k==='tudo'?(de===TODOS[0]&&ate===TODOS[TODOS.length-1]):(de===DADOS.anos[k].ini&&ate===DADOS.anos[k].fim);b.setAttribute('aria-pressed',String(on));});
  const antiga=document.getElementById('pagina'), nova=el('div',{id:'pagina'});antiga.replaceWith(nova);
  try{PG[pagina](nova);}catch(e){nova.append(el('p',{class:'suave',text:'Não foi possível montar esta seção.'}));if(window.console)console.error(e);}
  encaixa(nova);atualizaSelo();
}
function ir(id){pagina=id;try{location.hash=id;}catch(e){}document.getElementById('app').classList.remove('aberta');fechaPop();render();window.scrollTo({top:0});}
(function iniciar(){
  const TABS={};
  const menu=document.getElementById('menu'), rodape=document.getElementById('rodape'), app=document.getElementById('app'), tabbar=document.getElementById('tabbar');
  SECOES.forEach(s=>{
    const b=el('button',{type:'button',class:'item',id:'nav-'+s.id,title:s.nome},[icone(s.ico),el('span',{class:'rot',text:s.nome}),s.breve?el('span',{class:'breve',text:'em breve'}):null]);
    b.addEventListener('click',()=>ir(s.id));
    (s.rodape?rodape:menu).append(b); if(s.fim)menu.append(el('div',{class:'sep'}));
    if(s.barra){const t=el('button',{type:'button',id:'tab-'+s.id,class:s.destaque?'destaque':''},[icone(s.ico),el('span',{text:s.curto})]);t.addEventListener('click',()=>ir(s.id));TABS[s.id]=t;}});
  ['ganhos','reservas','inicio','resultado'].forEach(id=>tabbar.append(TABS[id]));
  const mais=el('button',{type:'button','aria-label':'Abrir o menu completo'},[icone('<path d="M4 7h16M4 12h16M4 17h16"/>'),el('span',{text:'Menu'})]);
  mais.addEventListener('click',()=>app.classList.toggle('aberta'));tabbar.append(mais);
  try{if(localStorage.getItem('recanto-menu')==='recolhido')app.classList.add('recolhida');}catch(e){}
  document.getElementById('btnMenu').addEventListener('click',()=>{
    app.classList.toggle('recolhida');try{localStorage.setItem('recanto-menu',app.classList.contains('recolhida')?'recolhido':'aberto');}catch(e){}setTimeout(()=>graficos.forEach(g=>g.resize()),240);});
  document.getElementById('veu').addEventListener('click',()=>app.classList.remove('aberta'));
  ['marcaLado','marcaApp'].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>ir('inicio'));});
  document.getElementById('btnSino').addEventListener('click',()=>{document.getElementById('notif').hidden?abreNotif():fechaNotif();});
  document.getElementById('btnFechaNotif').addEventListener('click',fechaNotif);
  document.getElementById('veuNotif').addEventListener('click',fechaNotif);
  document.getElementById('btnLidas').addEventListener('click',()=>{const L=lidas();notificacoes().forEach(n=>L.add(n.id));guardaLidas(L);pintaNotif();atualizaSelo();});
  addEventListener('recanto-tema',()=>{corTema();render();});
  let tr=null;addEventListener('resize',()=>{clearTimeout(tr);tr=setTimeout(()=>encaixa(),160);});
  document.getElementById('btnPeriodo').addEventListener('click',e=>{e.stopPropagation();document.getElementById('popPeriodo').hidden?abrePop():fechaPop();});
  document.getElementById('popPeriodo').addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',fechaPop);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){fechaPop();app.classList.remove('aberta');if(!document.getElementById('notif').hidden)fechaNotif();}});
  document.querySelectorAll('.atalho').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.atalho;
    if(k==='tudo'){de=TODOS[0];ate=TODOS[TODOS.length-1];}else{de=DADOS.anos[k].ini;ate=DADOS.anos[k].fim;}fechaPop();render();}));
  window.addEventListener('hashchange',()=>{const h=(location.hash||'').slice(1);if(h&&h!==pagina&&PG[h]){pagina=h;render();}});
  window.addEventListener('scroll',()=>{dicaEl().hidden=true;},{passive:true});
  const h=(location.hash||'').slice(1);if(PG[h])pagina=h;
  render();
  iniciaCustos();
})();
