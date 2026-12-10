/* Recanto Agradável: Tela Visão geral. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.visao=pg=>{
  const meses=listaMeses(de,ate).filter(m=>DADOS.meses[m]), t=soma(meses), A=anoExato(de,ate);
  const k=el('div',{class:'kpis'},[kpi('Receita bruta',brl(t.bruto)),kpi('Taxa Airbnb',brl(t.taxa),t.aliq==null?'':pct(t.aliq)+' da bruta'),kpi('Receita líquida',brl(t.liquido))]);
  if(A&&A.noites){k.append(kpi('Noites',num(A.noites),'reservadas'),kpi('Ocupação',pct(A.noites/A.dias),'dias corridos'),kpi('Diária média',brl((A.pdf.bruto-A.outros)/A.noites)));}
  pg.append(k);
  if(t.bruto>0) pg.append(cartao('Receita bruta do período',[rosca([{nome:'Receita líquida',valor:t.liquido,cor:COR.liquido},{nome:'Taxa Airbnb',valor:t.taxa,cor:COR.taxa}],brl(t.bruto),'bruta',brl)]));
  if(!meses.length){pg.append(el('p',{class:'suave',text:'Sem dados do Airbnb neste período.'}));return;}
  const g=areaGrafico('Receita líquida e taxa Airbnb por mês');
  pg.append(cartao('Receita por mês',[g.caixa]));
  desenha(g.cv,{type:'bar',data:{labels:meses.map(rot),datasets:[
    {label:'Receita líquida',data:meses.map(m=>DADOS.meses[m][1]),backgroundColor:COR.liquido,borderColor:COR.fundo,borderWidth:1,borderRadius:3,maxBarThickness:26},
    {label:'Taxa Airbnb',data:meses.map(m=>valor(m,'taxa')),backgroundColor:COR.taxa,borderColor:COR.fundo,borderWidth:1,borderRadius:3,maxBarThickness:26}]},
    options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:escalas(eixoR,true),
      onClick:(e,els)=>{if(els.length){mesSel=meses[els[0].index];ir('mes');}},
      plugins:{tooltip:{callbacks:{label:c=>c.dataset.label+': '+brl(c.parsed.y),footer:its=>'Receita bruta: '+brl(DADOS.meses[meses[its[0].dataIndex]][0])}}}}});
};
