/* Recanto Agradável: Tela Configurações (tema, ordem do Início, sobre os dados). Script clássico; compartilha o escopo global com os outros arquivos de js/. */
const TEMAS=['claro','sistema','escuro'], NOME_T={claro:'Claro',escuro:'Escuro',sistema:'Igual ao celular'};
const IC_T={claro:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sistema:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>',escuro:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'};
function chaveTema(atual,aoMudar){
  let i=Math.max(0,TEMAS.indexOf(atual)), drag=null;
  const sw=el('div',{class:'tsw',role:'radiogroup','aria-label':'Tema',style:'--i:'+i},[el('span',{class:'tth','aria-hidden':'true'})]);
  TEMAS.forEach((k,j)=>sw.append(el('button',{type:'button',role:'radio','aria-checked':String(j===i),tabindex:j===i?'0':'-1','aria-label':NOME_T[k],'data-tv':k},[icone(IC_T[k])])));
  const W=()=>sw.querySelector('button').offsetWidth;
  const marca=(j,avisa)=>{j=Math.max(0,Math.min(2,j));sw.classList.remove('arr');sw.style.removeProperty('--x');sw.style.setProperty('--i',j);
    sw.querySelectorAll('button').forEach((b,k)=>{b.setAttribute('aria-checked',String(k===j));b.tabIndex=k===j?0:-1;});
    if(avisa&&j!==i){i=j;if(navigator.vibrate)try{navigator.vibrate(8);}catch(_){}aoMudar(TEMAS[j]);}};
  sw.addEventListener('pointerdown',e=>{drag={x0:e.clientX,base:i*W(),mov:false};try{sw.setPointerCapture(e.pointerId);}catch(_){}});
  sw.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x0;if(Math.abs(dx)>4)drag.mov=true;if(!drag.mov)return;e.preventDefault();
    sw.classList.add('arr');sw.style.setProperty('--x',Math.max(0,Math.min(2*W(),drag.base+dx))+'px');});
  sw.addEventListener('pointerup',e=>{if(!drag)return;const dd=drag;drag=null;
    if(dd.mov)marca(Math.round(Math.max(0,Math.min(2*W(),dd.base+e.clientX-dd.x0))/W()),true);
    else{const b=document.elementFromPoint(e.clientX,e.clientY);const t=b&&b.closest('.tsw [data-tv]');if(t)marca(TEMAS.indexOf(t.dataset.tv),true);}
    const f=sw.querySelector('[aria-checked=true]');if(f&&document.activeElement&&sw.contains(document.activeElement))f.focus();});
  sw.addEventListener('pointercancel',()=>{drag=null;marca(i);});
  sw.addEventListener('keydown',e=>{const k=e.key;let j=null;
    if(k==='ArrowRight'||k==='ArrowDown')j=i+1;else if(k==='ArrowLeft'||k==='ArrowUp')j=i-1;else if(k==='Home')j=0;else if(k==='End')j=2;
    if(j==null)return;e.preventDefault();marca(j,true);const f=sw.querySelector('[aria-checked=true]');if(f)f.focus();});
  return sw;
}
PG.config=pg=>{
  const atual=prefs().tema||'sistema', valorT=el('span',{text:NOME_T[atual]||NOME_T.sistema});
  const linhaT=el('div',{class:'trow'},[icone(IC_T.escuro),el('div',{class:'trow-t'},[el('b',{text:'Tema'}),valorT]),
    chaveTema(atual,async v=>{valorT.textContent=NOME_T[v];window.recantoTema(v);try{await salvaPrefs({tema:v});}catch(e){if(window.console)console.error(e);}})]);
  pg.append(cartao('Aparência',[linhaT]));
  const aviso=el('p',{class:'suave',role:'status'});
  const restaura=el('button',{type:'button',text:'Restaurar ordem padrão'});
  restaura.addEventListener('click',async()=>{try{await salvaPrefs({ordem_inicio:[]});aviso.textContent='Ordem padrão restaurada.';}catch(e){aviso.textContent='Não foi possível salvar agora. Tente de novo.';}});
  pg.append(cartao('Início',[el('div',{class:'cfg-linha'},[el('div',{class:'trow-t'},[el('b',{text:'Ordem dos blocos'}),
    el('span',{text:'Arraste pela alça no canto de cada bloco do Início.'})]),restaura]),aviso]));
  pg.append(el('h2',{class:'cfg-sobre',text:'Sobre os dados'}));
  pg.append(el('p',{class:'suave',text:'Números dos relatórios de ganhos do Airbnb, de 01/12/2021 a '+DADOS.atualizado+'.'}));
  const conf=[];ANOS.forEach(a=>{const A=DADOS.anos[a],t=soma(listaMeses(A.ini,A.fim));
    [['bruto','bruta'],['taxa','taxa'],['liquido','líquida']].forEach(([k,n])=>conf.push([a+', '+n,brl(t[k]),brl(A.pdf[k]),brl(r2(t[k]-A.pdf[k]))]));});
  pg.append(acord('Conferência com o relatório do Airbnb',[tabela(['','Painel','Relatório','Diferença'],conf)]));
  pg.append(acord('Como cada número é calculado',[el('ul',{},[
    'Taxa Airbnb = receita bruta − receita líquida.','Taxa efetiva = taxa ÷ receita bruta.',
    'Ocupação = noites reservadas ÷ dias corridos do período, sem descontar datas bloqueadas.',
    'Diária média = (receita bruta − créditos e resoluções) ÷ noites reservadas.',
    'Estadias = noites reservadas ÷ noites por estadia.','Lucro = receita líquida do Airbnb + reservas por fora − custos lançados no período.',
    'Variação entre anos só aparece quando os dois anos cobrem os mesmos meses.',
    'O mês de cada valor é o informado pelo relatório do Airbnb.'].map(t=>el('li',{text:t})))]));
  pg.append(acord('Como o Airbnb cobra a taxa',[el('p',{class:'suave',text:'Na taxa única, o Airbnb desconta 16% do anfitrião no Brasil e o hóspede não paga taxa de serviço à parte. No modelo anterior, o anfitrião pagava 4% e o hóspede de 14,1% a 16,5%.'}),
    el('p',{class:'suave'},[el('a',{href:'https://www.airbnb.com.br/help/article/1857',rel:'noopener noreferrer',text:'Central de Ajuda do Airbnb: taxas de serviço'})])]));
  pg.append(acord('Onde ficam os lançamentos',[el('p',{class:'suave',text:'Os dados, os lançamentos e os anexos ficam num banco protegido por login. Só os e-mails autorizados conseguem ver, lançar ou excluir.'})]));
};
