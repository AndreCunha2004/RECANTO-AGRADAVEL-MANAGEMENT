/* Recanto Agradável: Tela Comparativo. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.comparativo=pg=>{
  pg.append(seg([['bruto','Bruta'],['liquido','Líquida'],['taxa','Taxa']],metrica==='aliq'?'bruto':metrica,v=>{metrica=v;render();},'Métrica'));
  if(metrica==='aliq')metrica='bruto';
  pg.append(seletorComp());
  const nome=NOME_METRICA[metrica];
  const series=comp.map(a=>NOMES.map((_,i)=>valor(ym2(a,i+1),metrica)));
  const g1=areaGrafico(nome+' por mês, '+comp.join(' e '));
  pg.append(cartao(nome+' por mês',[g1.caixa]));
  desenha(g1.cv,{type:'bar',data:{labels:NOMES,datasets:comp.map((a,i)=>({label:a,data:series[i],backgroundColor:COR.anos[i],borderRadius:3,maxBarThickness:14,categoryPercentage:.7,barPercentage:.86}))},
    options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:escalas(eixoR),plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+brl(series[c.datasetIndex][c.dataIndex])}}}}});

  // ponte: do total de um ano ao total do outro, no mesmo período
  const fim=+DADOS.anos[comp[1]].fim.slice(5), idx=Array.from({length:fim},(_,i)=>i);
  const a=idx.map(i=>series[0][i]||0), b=idx.map(i=>series[1][i]||0), ini=r2(a.reduce((s,v)=>s+v,0)), fimTot=r2(b.reduce((s,v)=>s+v,0));
  let cur=ini; const barras=[[0,ini]], deltas=[null], cores=[COR.anos[0]];
  idx.forEach(i=>{const dlt=r2(b[i]-a[i]);barras.push([cur,r2(cur+dlt)]);deltas.push(dlt);cores.push(dlt>=0?COR.sobe:COR.desce);cur=r2(cur+dlt);});
  barras.push([0,fimTot]);deltas.push(null);cores.push(COR.anos[1]);
  const rotulos=[comp[0]].concat(idx.map(i=>NOMES[i]),[comp[1]]);
  const g3=areaGrafico('Ponte de '+nome.toLowerCase()+' de '+comp[0]+' para '+comp[1]+', mês a mês');
  pg.append(cartao('De '+comp[0]+' para '+comp[1]+', mês a mês',[g3.caixa,legenda([[COR.sobe,'Aumento'],[COR.desce,'Queda']])]));
  desenha(g3.cv,{type:'bar',data:{labels:rotulos,datasets:[{label:nome,data:barras,backgroundColor:cores,borderRadius:3,borderSkipped:false,maxBarThickness:30}]},
    options:{maintainAspectRatio:false,scales:escalas(eixoR),plugins:{legend:{display:false},tooltip:{callbacks:{
      title:its=>{const k=its[0].dataIndex;return deltas[k]==null?'Total de janeiro a '+NOMES_L[fim-1]+' de '+rotulos[k]:NOMES_L[k-1];},
      label:c=>{const dlt=deltas[c.dataIndex];return dlt==null?brl(barras[c.dataIndex][1]):(dlt>=0?'+':'−')+brl(Math.abs(dlt)).replace('-','');},
      footer:its=>{const k=its[0].dataIndex;return deltas[k]==null?'':comp[0]+': '+brl(a[k-1])+'  ·  '+comp[1]+': '+brl(b[k-1]);}}}}}});

  const acum=series.map(s=>{let t=0;return s.map(v=>v==null?null:r2(t+=v));});
  const g2=areaGrafico(nome+' acumulada no ano');
  pg.append(cartao('Acumulado no ano',[g2.caixa]));
  desenha(g2.cv,{type:'line',data:{labels:NOMES,datasets:comp.map((an,i)=>({label:an,data:acum[i],borderColor:COR.anos[i],backgroundColor:COR.anos[i],borderWidth:2,pointRadius:3,pointHoverRadius:5,pointBorderColor:COR.fundo,pointBorderWidth:1.5,tension:.15}))},
    options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:escalas(eixoR),plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+brl(acum[c.datasetIndex][c.dataIndex])}}}}});

  const fimS=String(fim).padStart(2,'0'), sa=soma(listaMeses(comp[0]+'-01',comp[0]+'-'+fimS)), sb=soma(listaMeses(comp[1]+'-01',comp[1]+'-'+fimS));
  pg.append(cartao('Janeiro a '+NOMES_L[fim-1],[tabela(['',comp[0],comp[1],'Variação'],[
    ['Receita bruta',brl(sa.bruto),brl(sb.bruto),varia(sa.bruto,sb.bruto)],
    ['Taxa Airbnb',brl(sa.taxa),brl(sb.taxa),varia(sa.taxa,sb.taxa)],
    ['Taxa efetiva',pct(sa.aliq),pct(sb.aliq),'—'],
    ['Receita líquida',brl(sa.liquido),brl(sb.liquido),varia(sa.liquido,sb.liquido)]])]));
};
