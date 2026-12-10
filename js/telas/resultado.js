/* Recanto Agradável: Tela Custos e lucro. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
PG.resultado=pg=>{
  const cascata=el('div',{class:'cascata'}), porCat=el('div',{class:'rank'}), lista=el('div',{class:'lanc'}), situacao=el('p',{class:'suave'});
  const cCat=cartao('Custos por categoria',[porCat]), cLista=cartao('Lançamentos do período',[lista]);
  const hoje=new Date(), hojeISO=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0')+'-'+String(hoje.getDate()).padStart(2,'0');
  const cForm=el('button',{type:'button',class:'principal novo-lanc'},[icone('<path d="M12 5v14M5 12h14"/>'),el('span',{text:'Novo lançamento'})]);
  cForm.addEventListener('click',()=>abreLancamento());
  pg.append(cForm,cartao('Do bruto ao lucro',[cascata]),situacao,cCat,cLista);

  pintaCustos=()=>{
    const t=soma(listaMeses(de,ate)), itensC=custosNoPeriodo(), itensR=reservasNoPeriodo(), itensA=adicionaisNoPeriodo();
    const totC=r2(itensC.reduce((s,c)=>s+c.valor,0)), totR=r2(itensR.reduce((s,c)=>s+c.valor,0)), totA=r2(itensA.reduce((s,a)=>s+a.valor,0));
    const base=Math.max(t.bruto,t.liquido+totR+totA,totC,1);
    const faixa=(nome,v,cor,ini)=>el('div',{class:'casc'},[el('span',{text:nome}),el('div',{class:'trilho'},el('i',{style:'left:'+Math.max(0,ini)/base*100+'%;width:'+Math.max(0,v)/base*100+'%;background:'+cor})),el('span',{class:'val',text:brl(v)})]);
    const vazio=(nome,txt)=>el('div',{class:'casc'},[el('span',{text:nome}),el('div',{class:'trilho breve'}),el('span',{class:'val suave',text:txt})]);
    const pronto=custoEstado==='pronto', tem=pronto&&itensC.length>0, entra=r2(t.liquido+totR+totA), lucro=r2(entra-totC);
    cascata.replaceChildren(...[faixa('Bruta',t.bruto,COR.apagado,0),faixa('Taxa Airbnb',t.taxa,COR.taxa,t.liquido),faixa('Líquida',t.liquido,COR.liquido,0),
      itensR.length?faixa('Por fora',totR,COR.fora,t.liquido):null,
      itensA.length?faixa('Adicionais',totA,COR.fora,r2(t.liquido+totR)):null,
      tem?faixa('Custos',totC,COR.desce,Math.max(0,entra-totC)):vazio('Custos',pronto?'sem lançamentos':'—'),
      tem?faixa('Lucro',lucro,COR.anos[1],0):vazio('Lucro','—')].filter(Boolean));
    situacao.textContent=custoEstado==='carregando'?'Carregando os lançamentos…':custoEstado==='indisponivel'?'O registro de lançamentos não está disponível nesta visualização.':'';
    situacao.hidden=!situacao.textContent;
    cForm.hidden=!pronto;
    cCat.hidden=!tem;cLista.hidden=!pronto;
    const porC={};itensC.forEach(c=>{porC[c.categoria]=r2((porC[c.categoria]||0)+c.valor);});
    const ordC=Object.entries(porC).sort((x,y)=>y[1]-x[1]), maxC=ordC.length?ordC[0][1]:0;
    porCat.replaceChildren(...ordC.map(([n,v])=>el('div',{class:'cat'},[el('span',{text:n}),el('div',{class:'trilho'},el('i',{style:'width:'+(maxC?v/maxC*100:0)+'%'})),el('span',{text:brl(v)})])));
    // lista única, do mais recente para o mais antigo
    const todas=todasReservas(), daRes=ref=>{const r=ref&&todas.find(x=>x.ref===ref);return r?'Reserva de '+nomeRes(r):'';};
    const itens=itensC.map(c=>({col:'custos',id:c.id,obj:c,quando:c.data,titulo:c.categoria,sub:[c.descricao,daRes(c.reservaRef)].filter(Boolean).join(' · '),valor:brl(c.valor),anexo:c.anexo,anexoTipo:c.anexoTipo}))
      .concat(itensR.map(c=>({col:'reservas',id:c.id,obj:c,quando:c.entrada,titulo:c.hospede?'Reserva: '+c.hospede:'Reserva por fora',sub:[c.canal,DIA_MES(c.entrada)+' a '+DIA_MES(c.saida),c.noites+(c.noites===1?' noite':' noites'),c.descricao].filter(Boolean).join(' · '),valor:'+ '+brl(c.valor),anexo:c.anexo,anexoTipo:c.anexoTipo})))
      .concat(itensA.map(a=>({col:'adicionais',id:a.id,obj:a,quando:a.data,titulo:'Adicional: '+a.tipo,sub:[daRes(a.reservaRef),a.descricao].filter(Boolean).join(' · '),valor:'+ '+brl(a.valor),anexo:null,anexoTipo:''})))
      .sort((x,y)=>y.quando.localeCompare(x.quando));
    if(!itens.length){lista.replaceChildren(el('p',{class:'suave',text:'Nenhum lançamento neste período.'}));return;}
    lista.replaceChildren(...itens.map(c=>{
      const acoes=el('div',{class:'acoes'});
      if(c.anexo){ if(/^image\//.test(c.anexoTipo)){const im=el('img',{class:'mini',alt:'Anexo de '+c.titulo+' em '+dataBR(c.quando),loading:'lazy',tabindex:'0',role:'button'});
          const alterna=()=>im.classList.toggle('grande');im.addEventListener('click',alterna);im.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();alterna();}});window.urlAnexo(c.anexo).then(u=>{if(u)im.src=u;});acoes.append(im);}
        else{const lk=el('a',{href:'#',rel:'noopener noreferrer',text:'Abrir anexo'});lk.addEventListener('click',async ev=>{ev.preventDefault();const u=await window.urlAnexo(c.anexo);if(u)window.open(u,'_blank','noopener,noreferrer');});acoes.append(lk);} }
      const editar=el('button',{type:'button',text:'Editar','aria-label':'Editar '+c.titulo+' de '+dataBR(c.quando)});
      editar.addEventListener('click',()=>abreLancamento({editar:{col:c.col,item:c.obj}}));acoes.append(editar);
      const excluir=el('button',{type:'button',text:'Excluir','aria-label':'Excluir '+c.titulo+' de '+dataBR(c.quando)});
      excluir.addEventListener('click',()=>{
        const sim=el('button',{type:'button',text:'Sim, excluir'}), nao=el('button',{type:'button',text:'Cancelar'});
        excluir.replaceWith(sim,nao);nao.addEventListener('click',()=>pintaCustos());
        sim.addEventListener('click',async()=>{sim.disabled=true;nao.disabled=true;
          try{await cap.db.doc(c.col+'/'+c.id).delete(); if(c.anexo&&cap.assets)cap.assets.delete(c.anexo).catch(()=>{});}
          catch(err){situacao.hidden=false;situacao.textContent=textoErro(err);pintaCustos();}});});
      acoes.append(excluir);
      return el('div',{class:'lc'},[el('span',{class:'quando',text:dataBR(c.quando)}),el('div',{class:'oque'},[el('b',{text:c.titulo}),c.sub?el('span',{text:c.sub}):null]),el('span',{class:'quanto',text:c.valor}),acoes]);}));
  };
  pintaCustos();
};
