/* Recanto Agradável: Tela Ocupação. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.ocupacao=pg=>{
  const as=ANOS.map(a=>DADOS.anos[a]).filter(A=>A.noites), acom=A=>A.pdf.bruto-A.outros;
  pg.append(el('div',{class:'duas'},as.map(A=>cartao(A.rotulo,[rosca([{nome:'Noites reservadas',valor:A.noites,cor:COR.marca},{nome:'Dias sem reserva',valor:A.dias-A.noites,cor:COR.apagado}],pct(A.noites/A.dias),'ocupação',v=>num(v))]))));
  pg.append(cartao('Indicadores',[tabela([''].concat(as.map(A=>A.rotulo)),[
    ['Noites reservadas'].concat(as.map(A=>num(A.noites))),
    ['Ocupação (dias corridos)'].concat(as.map(A=>pct(A.noites/A.dias))),
    ['Noites por estadia'].concat(as.map(A=>num(A.mediaEstadia,1))),
    ['Estadias (aprox.)'].concat(as.map(A=>num(A.noites/A.mediaEstadia))),
    ['Diária média'].concat(as.map(A=>brl(acom(A)/A.noites))),
    ['Receita por dia do período'].concat(as.map(A=>brl(acom(A)/A.dias)))])]));
  if(RES.some(r=>r.status==='concluida')){const nm=noitesPorMes(), anosR=[...new Set(Object.keys(nm).map(k=>k.slice(0,4)))].sort();
    const ano=anosR.includes(anoRank)?anoRank:anosR[anosR.length-1], ms=listaMeses(ano+'-01',ano+'-12'), vals=ms.map(m=>(nm[m]||0)/diasNoMes(m));
    const g=areaGrafico('Ocupação por mês em '+ano);
    pg.append(cartao('Ocupação por mês',[g.caixa],seg(anosR.map(x=>[x,x]),ano,x=>{anoRank=x;render();},'Ano')));
    desenha(g.cv,{type:'bar',data:{labels:NOMES,datasets:[{label:'Ocupação',data:vals.map(v=>r2(v*100)),backgroundColor:COR.marca,borderRadius:4,maxBarThickness:28}]},
      options:{maintainAspectRatio:false,scales:Object.assign(escalas(v=>v+'%'),{y:{beginAtZero:true,max:100,border:{display:false},grid:{color:COR.grade},ticks:{callback:v=>v+'%',maxTicksLimit:5}}}),
        plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>pct(vals[c.dataIndex])+' · '+(nm[ms[c.dataIndex]]||0)+' noites'}}}}});}
  else pg.append(el('p',{class:'suave',text:'A ocupação por mês aparece quando o histórico de reservas for importado.'}));
};
