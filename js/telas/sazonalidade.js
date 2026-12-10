/* Recanto Agradável: Tela Sazonalidade. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.sazonalidade=pg=>{
  if(metrica==='aliq')metrica='bruto';
  const nome=NOME_METRICA[metrica];
  pg.append(seg([['bruto','Bruta'],['liquido','Líquida'],['taxa','Taxa']],metrica,v=>{metrica=v;render();},'Métrica'));
  // mapa de calor: cinco faixas por quintil dos meses com valor
  const positivos=TODOS.map(m=>valor(m,metrica)).filter(v=>v>0).sort((x,y)=>x-y);
  const cortes=[.2,.4,.6,.8].map(q=>positivos[Math.min(positivos.length-1,Math.floor(q*positivos.length))]);
  const classe=v=>cortes.filter(c=>v>=c).length;
  const grade=el('div',{class:'calor',role:'group','aria-label':nome+' por mês e ano'});
  grade.append(el('span',{class:'cab-a'}));
  NOMES.forEach(n=>grade.append(el('span',{class:'cab-m',text:n})));
  ANOS.forEach(an=>{grade.append(el('span',{class:'cab-a',text:an}));
    NOMES.forEach((n,i)=>{const m=ym2(an,i+1), v=valor(m,metrica);
      const c=el('button',{type:'button',class:'cel'+(v==null?' nulo':v===0?' zero':''),text:compacto(v),'aria-label':NOMES_L[i]+' de '+an+': '+compacto(v)+(v==null?'':' ('+brl(v)+')')});
      if(v==null)c.disabled=true;
      else{ if(v>0){const k=classe(v);c.style.background=COR.calor[k];if(k>=3)c.style.color=COR.calorTexto;}
        comDica(c,rot(m),nome+': '+brl(v));c.addEventListener('click',()=>{dicaEl().hidden=true;mesSel=m;ir('mes');}); }
      grade.append(c);});});
  const escala=el('div',{class:'escala'},[document.createTextNode('menos')].concat(COR.calor.map(c=>el('i',{style:'background:'+c})),[document.createTextNode('mais')]));
  pg.append(cartao(nome+' por mês',[grade],escala));

  // ranking do ano escolhido
  const mesesAno=listaMeses(anoRank+'-01',anoRank+'-12').filter(m=>DADOS.meses[m]);
  const ord=mesesAno.map(m=>[m,valor(m,metrica)]).sort((x,y)=>y[1]-x[1]), total=ord.reduce((s,x)=>s+x[1],0), maximo=ord.length?ord[0][1]:0;
  const lista=el('div',{class:'rank'});let ac=0,cortou=false;
  ord.forEach(([m,v])=>{ac+=v;
    const b=el('button',{type:'button',class:'rk'},[el('span',{class:'so-leitor',text:NOMES_L[+m.slice(5)-1]}),el('span',{'aria-hidden':'true',text:NOMES[+m.slice(5)-1]}),
      el('div',{class:'trilho'},el('i',{style:'width:'+(maximo?v/maximo*100:0)+'%'})),el('span',{text:brl(v)}),el('span',{class:'p',text:total?pct(v/total):'—'})]);
    comDica(b,rot(m),'Acumulado até aqui: '+(total?pct(ac/total):'—'));
    b.addEventListener('click',()=>{dicaEl().hidden=true;mesSel=m;ir('mes');});lista.append(b);
    if(!cortou&&total>0&&ac/total>=.8){cortou=true;lista.append(el('div',{class:'corte',text:'80% do ano até aqui'}));}});
  pg.append(cartao('Do maior para o menor',[lista],seg(ANOS.map(x=>[x,x]),anoRank,x=>{anoRank=x;render();},'Ano')));
};
