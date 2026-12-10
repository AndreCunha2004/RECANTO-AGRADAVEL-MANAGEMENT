/* Recanto Agradável: Tela Importar: CSV do Airbnb e backup dos dados. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- Importar: CSV do Airbnb + backup dos dados ---------- */
// número robusto: trata "398,51", "245.00", "1.760,88", "-1200.00" (decimal = último separador)
function numAirbnb(s){
  if(s==null)return {v:null};
  s=String(s).trim();if(s==='')return {v:null};
  const neg=/^-/.test(s);s=s.replace(/[^\d.,]/g,'');if(s==='')return {v:null};
  const u=Math.max(s.lastIndexOf('.'),s.lastIndexOf(','));
  let ip,dp='';if(u<0)ip=s;else{ip=s.slice(0,u).replace(/[.,]/g,'');dp=s.slice(u+1);}
  const n=Number(ip+(dp?'.'+dp:''));
  if(!isFinite(n))return {v:null,aviso:'número ilegível: '+s};
  return {v:neg?-n:n,aviso:(dp&&dp.length!==2)?'casas decimais incomuns: '+s:null};
}
function dataAirbnb(s){ // MM/DD/AAAA -> AAAA-MM-DD
  if(!s||!s.trim())return {v:null};
  const m=s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(!m)return {v:null,aviso:'data fora do padrão MM/DD/AAAA: '+s};
  const mm=+m[1],dd=+m[2];if(mm<1||mm>12||dd<1||dd>31)return {v:null,aviso:'data inválida: '+s};
  return {v:m[3]+'-'+String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0')};
}
function csvLinhas(t){
  t=t.replace(/^﻿/,'');const L=[];let c='',l=[],q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=ch;}
    else if(ch==='"')q=true;else if(ch===','){l.push(c);c='';}
    else if(ch==='\n'){l.push(c);L.push(l);l=[];c='';}else if(ch!=='\r')c+=ch;}
  if(c.length||l.length){l.push(c);L.push(l);}
  return L.filter(x=>x.some(y=>y.trim()!==''));
}
function analisaCsvAirbnb(texto){
  const L=csvLinhas(texto);if(!L.length)return {erro:'arquivo vazio'};
  const cab=L[0].map(x=>x.trim());
  const falta=['Tipo','Código de Confirmação','Data de início','Ganhos brutos','Valor'].filter(c=>!cab.includes(c));
  if(falta.length)return {erro:'não reconheci este relatório. Faltam colunas: '+falta.join(', ')};
  const ix={};cab.forEach((c,i)=>ix[c]=i);const g=(l,c)=>ix[c]==null?'':(l[ix[c]]||'');
  const reservas=[],payouts=[],ajustes=[],creditos=[],avisos=[];
  for(let i=1;i<L.length;i++){const l=L[i],tipo=g(l,'Tipo').trim(),moeda=g(l,'Moeda').trim(),cod=g(l,'Código de Confirmação').trim();
    if(tipo==='Reserva'){
      const ent=dataAirbnb(g(l,'Data de início')),sai=dataAirbnb(g(l,'Data de término')),dr=dataAirbnb(g(l,'Data da reserva'));
      const bruto=numAirbnb(g(l,'Ganhos brutos')),taxa=numAirbnb(g(l,'Taxa de serviço')),limp=numAirbnb(g(l,'Taxa de limpeza')),
            pet=numAirbnb(g(l,'Taxa de animais de estimação')),liq=numAirbnb(g(l,'Valor'));
      [ent,sai,dr,bruto,taxa,limp,pet,liq].forEach(x=>{if(x.aviso)avisos.push({linha:i+1,cod,aviso:x.aviso});});
      if(moeda&&moeda!=='BRL')avisos.push({linha:i+1,cod,aviso:'moeda '+moeda+' (fora do total em reais)'});
      if(bruto.v!=null&&taxa.v!=null&&liq.v!=null){const esp=r2(bruto.v-taxa.v);if(Math.abs(esp-liq.v)>0.01)avisos.push({linha:i+1,cod,aviso:'líquido '+liq.v+' ≠ bruto−taxa '+esp});}
      reservas.push({codigo:cod,hospede:g(l,'Hóspede').trim(),moeda,entrada:ent.v,saida:sai.v,noites:+g(l,'Noites')||null,pagamento:dataAirbnb(g(l,'Data')).v,
        dataReserva:dr.v,bruto:bruto.v,taxa:taxa.v,limpeza:limp.v,pet:pet.v,liquido:liq.v});
    }else if(tipo==='Payout'||tipo==='Pagamento'){payouts.push({moeda,valor:numAirbnb(g(l,'Pago')).v,data:(dataAirbnb(g(l,'Disponível por data')).v||dataAirbnb(g(l,'Data')).v)});}
    else if(/Resolu/i.test(tipo)){ajustes.push({tipo,cod,moeda,valor:numAirbnb(g(l,'Ganhos brutos')||g(l,'Valor')).v,data:dataAirbnb(g(l,'Data')).v});}
    else if(/Cr[eé]dito/i.test(tipo)){creditos.push({tipo,moeda,valor:numAirbnb(g(l,'Valor')).v,data:dataAirbnb(g(l,'Data')).v});}
    else avisos.push({linha:i+1,cod,aviso:'tipo de linha desconhecido: '+tipo});
  }
  const brl0=reservas.filter(r=>r.moeda==='BRL');
  const datas=brl0.map(r=>r.entrada).filter(Boolean).sort();
  return {reservas,payouts,ajustes,creditos,avisos,resumo:{
    reservas:reservas.length,payouts:payouts.length,ajustes:ajustes.length,creditos:creditos.length,avisos:avisos.length,
    brutoBRL:r2(brl0.reduce((s,r)=>s+(r.bruto||0),0)),liquidoBRL:r2(brl0.reduce((s,r)=>s+(r.liquido||0),0)),
    periodo:datas.length?[datas[0],datas[datas.length-1]]:null}};
}
function baixaArquivo(nome,texto,tipo){const b=new Blob([texto],{type:tipo}),u=URL.createObjectURL(b),a=el('a',{href:u,download:nome});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}

PG.importar=pg=>{
  // Backup dos dados
  const temExp=typeof window.recantoExportarDados==='function';
  const btnExp=el('button',{type:'button',class:'primario',text:'Baixar cópia dos dados'});
  const expMsg=el('p',{class:'suave',role:'status'});
  if(!temExp){btnExp.disabled=true;expMsg.textContent='Disponível no app com login.';}
  btnExp.addEventListener('click',async()=>{btnExp.disabled=true;const r0=btnExp.textContent;btnExp.textContent='Gerando…';
    try{const d=await window.recantoExportarDados();baixaArquivo('recanto-dados-'+HOJE+'.json',JSON.stringify(d,null,2),'application/json');expMsg.textContent='Arquivo gerado. Guarde no OneDrive.';}
    catch(e){expMsg.textContent='Não consegui gerar agora. Tente de novo.';}
    finally{btnExp.textContent=r0;btnExp.disabled=false;}});
  pg.append(cartao('Backup dos dados',[el('p',{class:'suave',text:'Baixa um arquivo com reservas, custos e totais para guardar fora do app (ex.: OneDrive).'}),btnExp,expMsg]));

  // Importar CSV do Airbnb
  const temImp=typeof window.recantoImportarAirbnb==='function';
  const entrada=el('input',{type:'file',accept:'.csv,text/csv',id:'arqCsv',class:'arq-esconde'});
  const rotuloArq=el('label',{class:'arq-botao',for:'arqCsv'},[icone('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>'),document.createTextNode('Escolher arquivo CSV')]);
  const nomeArq=el('span',{class:'suave',text:'Exporte no Airbnb em Reservas → exportar (.csv).'});
  const area=el('div',{class:'imp-area'});
  function texto(res){ // diagnóstico em texto, para copiar
    const R=res.resumo,li=[];
    li.push('Importação Recanto — '+HOJE);
    li.push('Reservas: '+R.reservas+' · Repasses: '+R.payouts+' · Ajustes: '+R.ajustes+' · Créditos: '+R.creditos);
    if(R.periodo)li.push('Período: '+R.periodo[0]+' a '+R.periodo[1]);
    li.push('Bruto (BRL): '+R.brutoBRL+' · Líquido (BRL): '+R.liquidoBRL);
    if(res.avisos.length){li.push('Avisos ('+res.avisos.length+'):');res.avisos.forEach(a=>li.push('  linha '+a.linha+': '+a.aviso));}
    return li.join('\n');
  }
  function diagnostico(res,grav){
    area.replaceChildren();
    const ok=el('p',{class:'imp-ok',text:grav?('Importado: '+grav.inseridas+' novas, '+grav.atualizadas+' atualizadas'+(grav.erros.length?', '+grav.erros.length+' com erro':'')+'.'):'Prévia (nada foi gravado ainda).'});
    area.append(ok);
    const R=res.resumo;
    area.append(tabela(['Item','Quantidade'],[['Reservas',num(R.reservas)],['Repasses',num(R.payouts)],['Ajustes',num(R.ajustes)],['Créditos',num(R.creditos)]]));
    area.append(el('p',{class:'suave',text:'Bruto (BRL): '+brl(R.brutoBRL)+' · Líquido (BRL): '+brl(R.liquidoBRL)+(R.periodo?' · '+R.periodo[0]+' a '+R.periodo[1]:'')}));
    // conferência por mês vs total atual do painel
    const porMes={};res.reservas.filter(r=>r.moeda==='BRL'&&r.entrada).forEach(r=>{const ym=r.entrada.slice(0,7);porMes[ym]=(porMes[ym]||0)+(r.bruto||0);});
    const conf=Object.keys(porMes).sort().map(ym=>{const p=DADOS.meses[ym]?DADOS.meses[ym][0]:null;return [rot(ym),brl(r2(porMes[ym])),p==null?'—':brl(p),p==null?'mês novo':brl(r2(porMes[ym]-p))];});
    if(conf.length)area.append(acord('Conferência por mês (CSV × painel)',[tabela(['Mês','Soma do CSV','Painel','Diferença'],conf),
      el('p',{class:'suave',text:'O painel mantém os totais oficiais reconciliados; a importação grava o detalhe das reservas e mostra a diferença para você decidir.'})]));
    if(res.avisos.length){const ul=el('ul',{class:'imp-aviso'},res.avisos.slice(0,40).map(a=>el('li',{text:'Linha '+a.linha+': '+a.aviso})));
      area.append(acord('Avisos para conferir ('+res.avisos.length+')',[ul]));}
    if(grav&&grav.erros.length){const ul=el('ul',{class:'imp-erro'},grav.erros.slice(0,40).map(e=>el('li',{text:(e.codigo||'?')+': '+e.motivo})));
      area.append(acord('Erros ao gravar ('+grav.erros.length+')',[ul]));}
    const copia=el('textarea',{readonly:'',hidden:'','aria-label':'Diagnóstico'}),bc=el('button',{type:'button',text:'Copiar diagnóstico'});
    bc.addEventListener('click',()=>copiarCsv(bc,copia,texto(res)));
    area.append(el('div',{class:'imp-acoes'},[bc]),copia);
  }
  entrada.addEventListener('change',async()=>{
    const f=entrada.files&&entrada.files[0];if(!f)return;
    nomeArq.textContent=f.name;area.replaceChildren(el('p',{class:'suave',text:'Lendo…'}));
    let res;try{res=analisaCsvAirbnb(await f.text());}catch(e){area.replaceChildren(el('p',{class:'imp-erro',text:'Não consegui ler o arquivo.'}));return;}
    if(res.erro){area.replaceChildren(el('p',{class:'imp-erro',text:res.erro}));return;}
    diagnostico(res,null);
    if(temImp){const rotImp='Confirmar importação ('+res.reservas.filter(r=>r.moeda==='BRL').length+' reservas)',bImp=el('button',{type:'button',class:'primario',text:rotImp});
      bImp.addEventListener('click',async()=>{bImp.disabled=true;bImp.textContent='Gravando…';
        try{const grav=await window.recantoImportarAirbnb(res.reservas.filter(r=>r.moeda==='BRL'));
          // o auth.js recarrega DADOS.reservas; RES é a cópia usada pelas telas, então troca o conteúdo para as outras seções já verem
          if(Array.isArray(DADOS.reservas))RES.splice(0,RES.length,...DADOS.reservas);
          diagnostico(res,grav);if(typeof atualizaSelo==='function')atualizaSelo();}
        catch(e){area.append(el('p',{class:'imp-erro',text:'Falha ao gravar. Tente de novo.'}));bImp.disabled=false;bImp.textContent=rotImp;}});
      area.append(el('div',{class:'imp-acoes'},[bImp]));}
    else area.append(el('p',{class:'suave',text:'A gravação funciona no app com login.'}));
  });
  pg.append(cartao('Importar do Airbnb',[el('p',{class:'suave',text:'Suba o CSV de reservas do Airbnb. O painel confere e mostra o que entrou antes de gravar.'}),
    el('div',{class:'arq-linha'},[entrada,rotuloArq,nomeArq]),area]));
};
