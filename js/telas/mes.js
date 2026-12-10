/* Recanto Agradável: Tela Mês a mês. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.mes=pg=>{
  const ano=mesSel.slice(0,4), mesesAno=listaMeses(ano+'-01',ano+'-12');
  const i=TODOS.indexOf(mesSel);
  const ant=el('button',{type:'button','aria-label':'Mês anterior',text:'‹'}), prox=el('button',{type:'button','aria-label':'Próximo mês',text:'›'});
  if(i<=0)ant.disabled=true; if(i>=TODOS.length-1)prox.disabled=true;
  ant.addEventListener('click',()=>{mesSel=TODOS[i-1];render();}); prox.addEventListener('click',()=>{mesSel=TODOS[i+1];render();});
  const anosSeg=seg(ANOS.map(a=>[a,a]),ano,a=>{const m=a+mesSel.slice(4);mesSel=DADOS.meses[m]?m:TODOS.filter(x=>x.startsWith(a)).pop();render();},'Ano');
  const chips=el('div',{class:'chips'},mesesAno.map(m=>{const b=el('button',{type:'button',class:'mes'+(m===mesSel?' ponta':''),text:NOMES[+m.slice(5)-1]});
    if(!DADOS.meses[m])b.disabled=true; b.addEventListener('click',()=>{mesSel=m;render();});return b;}));
  pg.append(cartao(null,[el('div',{class:'cab'},[anosSeg,el('div',{class:'passo'},[ant,prox])]),chips]));

  const d=DADOS.meses[mesSel], tx=r2(d[0]-d[1]), titulo=NOMES_L[+mesSel.slice(5)-1]+' de '+ano;
  const corpo=[];
  if(d[0]>0) corpo.push(rosca([{nome:'Receita líquida',valor:d[1],cor:COR.liquido},{nome:'Taxa Airbnb',valor:tx,cor:COR.taxa}],brl(d[0]),'bruta',brl));
  else corpo.push(el('p',{class:'suave',text:'Sem receita neste mês.'}));
  const totalAno=soma(mesesAno).bruto, outroAno=String(+ano-1), mesOutro=outroAno+mesSel.slice(4), dO=DADOS.meses[mesOutro];
  corpo.push(el('div',{class:'linhas'},[
    linha('Participação na receita bruta de '+ano,totalAno?pct(d[0]/totalAno):'—'),
    dO?linha('Receita bruta em '+rot(mesOutro),brl(dO[0]),null,dO[0]?varia(dO[0],d[0])+' em '+ano:''):null]));
  pg.append(cartao(titulo.charAt(0).toUpperCase()+titulo.slice(1),corpo));

  const g=areaGrafico('Receita bruta de cada mês de '+ano);
  pg.append(cartao('Receita bruta em '+ano,[g.caixa]));
  desenha(g.cv,{type:'bar',data:{labels:mesesAno.map(m=>NOMES[+m.slice(5)-1]),datasets:[{label:'Receita bruta',data:mesesAno.map(m=>valor(m,'bruto')),
    backgroundColor:mesesAno.map(m=>m===mesSel?COR.marca:COR.apagado),borderRadius:4,maxBarThickness:24}]},
    options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:escalas(eixoR),
      onClick:(e,els)=>{if(els.length&&DADOS.meses[mesesAno[els[0].index]]){mesSel=mesesAno[els[0].index];render();}},
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>brl(valor(mesesAno[c.dataIndex],'bruto'))}}}}});
};
