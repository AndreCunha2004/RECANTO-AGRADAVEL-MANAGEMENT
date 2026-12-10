/* Recanto Agradável: Tela Taxas Airbnb. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.taxas=pg=>{
  const meses=listaMeses(de,ate).filter(m=>DADOS.meses[m]);
  if(!meses.length){pg.append(el('p',{class:'suave',text:'Sem dados do Airbnb neste período.'}));return;}
  const serie=meses.map(m=>{const a=aliq(m);return a==null?null:+(a*100).toFixed(2);});
  const g=areaGrafico('Taxa efetiva do Airbnb por mês');
  pg.append(cartao('Taxa efetiva por mês',[g.caixa]));
  desenha(g.cv,{type:'line',data:{labels:meses.map(rot),datasets:[{label:'Taxa efetiva',data:serie,
    borderColor:COR.taxa,backgroundColor:COR.taxa,borderWidth:2,pointRadius:4,pointHoverRadius:6,pointBorderColor:COR.fundo,pointBorderWidth:2,spanGaps:true}]},
    options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:escalas(v=>num(v)+'%'),plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>{const v=serie[c.dataIndex];return v==null?'sem receita':num(v,1)+'%';}}}}}});

  const linhas=meses.map(m=>{const d=DADOS.meses[m],a=aliq(m);return [rot(m),brl(d[0]),brl(r2(d[0]-d[1])),a==null?'—':pct(a),brl(d[1])];});
  const t=soma(meses);linhas.push(['Total',brl(t.bruto),brl(t.taxa),t.aliq==null?'—':pct(t.aliq),brl(t.liquido)]);
  const area=el('textarea',{readonly:'',hidden:'','aria-label':'Tabela mensal em CSV'});
  const btn=el('button',{type:'button',text:'Copiar tabela (CSV)'});
  btn.addEventListener('click',()=>copiarCsv(btn,area,['mes;bruta;taxa;taxa_efetiva;liquida'].concat(meses.map(m=>{const d=DADOS.meses[m],a=aliq(m);
      return [m,d[0].toFixed(2),r2(d[0]-d[1]).toFixed(2),a==null?'':(a*100).toFixed(2),d[1].toFixed(2)].join(';').replace(/\./g,',');})).join('\n')));
  pg.append(cartao('Tabela mensal',[tabela(['Mês','Bruta','Taxa','Taxa efetiva','Líquida'],linhas,true),area],btn));

  const antes=soma(listaMeses('2026-01','2026-06')), depois=soma(listaMeses('2026-07','2026-11'));
  const pico=Math.max(...listaMeses('2026-07','2026-11').map(m=>aliq(m)||0));
  pg.append(acord('Mudança de taxa em 2026',[
    tabela(['Período','Bruta','Taxa','Taxa efetiva'],[['Jan a jun/26',brl(antes.bruto),brl(antes.taxa),pct(antes.aliq)],['Jul a 14/nov/26',brl(depois.bruto),brl(depois.taxa),pct(depois.aliq)]]),
    el('p',{class:'suave',text:'O Airbnb trocou a taxa dividida (no Brasil, 4% do anfitrião e de 14,1% a 16,5% cobrados à parte do hóspede) pela taxa única de 16%, toda descontada do anfitrião. Reservas confirmadas antes da troca mantêm a taxa antiga.'}),
    el('p',{class:'suave'},[el('a',{href:'https://www.airbnb.com.br/help/article/1857',rel:'noopener noreferrer',text:'Central de Ajuda do Airbnb: taxas de serviço'})])]));

  const saida=el('div',{class:'corpo',style:'padding:0'});
  const inp=el('input',{type:'number',id:'precoAntigo',min:'0',step:'10',value:'100',inputmode:'decimal'});
  const calc=()=>{const p=parseFloat(inp.value);saida.replaceChildren();if(!(p>0)){saida.append(el('p',{class:'suave',text:'Informe um preço maior que zero.'}));return;}
    const nominal=p*0.96/0.84, observado=p*(1-antes.aliq)/(1-pico);
    saida.append(tabela(['Cenário','Novo preço','Reajuste'],[['Taxas oficiais (4% → 16%)',brl(nominal),'+'+pct(nominal/p-1)],['Taxas observadas ('+pct(antes.aliq)+' → '+pct(pico)+')',brl(observado),'+'+pct(observado/p-1)]]));
    saida.append(el('p',{class:'suave',text:'Na taxa dividida, o hóspede pagava entre '+brl(p*1.141)+' e '+brl(p*1.165)+' por um preço de '+brl(p)+'. Novo preço = preço antigo × (1 − taxa antiga) ÷ (1 − taxa nova).'}));};
  inp.addEventListener('input',calc);calc();
  pg.append(acord('Preço de equilíbrio',[el('label',{for:'precoAntigo',class:'suave',style:'display:flex;flex-direction:column;gap:4px'},[document.createTextNode('Preço cobrado antes da mudança (R$)'),inp]),saida]));
  pg.append(acord('Impostos cobrados dos hóspedes',[tabela(['Período','Repassado pelo Airbnb'],ANOS.filter(a=>DADOS.anos[a].impostoHospede!=null).map(a=>[DADOS.anos[a].impostoRotulo||DADOS.anos[a].rotulo,brl(DADOS.anos[a].impostoHospede)])),
    el('p',{class:'suave',text:'Cobrado do hóspede e repassado pelo Airbnb às autoridades. Não passa pela conta do anfitrião.'})]));
};
