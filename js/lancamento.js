/* Recanto Agradável: Folha de lançamento (Custo ou Reserva): criar, editar e excluir. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- lançamento: folha inteira, Custo ou Reserva ----------
   Abre por: Início, Custos, ficha da reserva, calendário e aviso "sem custos".
   Editar usa a mesma folha, já preenchida. */
let folhaAberta=null;
function toast(msg){
  let t=document.getElementById('toast');
  if(!t){t=el('div',{id:'toast',class:'toast',role:'status','aria-live':'polite'});document.body.append(t);}
  t.textContent=msg;t.classList.add('vis');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('vis'),3200);
}
function escolhas(opcoes,atual,rotulo,aoMudar){
  let v=atual;const g=el('div',{class:'escolhas',role:'radiogroup','aria-label':rotulo});
  const pinta=()=>g.querySelectorAll('button').forEach(b=>{const s=b.dataset.v===v;b.setAttribute('aria-checked',String(s));b.tabIndex=s||(!v&&b===g.firstChild)?0:-1;});
  opcoes.forEach(o=>{const b=el('button',{type:'button',role:'radio','data-v':o,text:o});
    b.addEventListener('click',()=>{v=o;pinta();if(aoMudar)aoMudar(o);});g.append(b);});
  g.addEventListener('keydown',e=>{if(!/^Arrow/.test(e.key))return;e.preventDefault();const bs=[...g.querySelectorAll('button')];let i=bs.findIndex(b=>b.dataset.v===v);
    i=(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)+bs.length)%bs.length;bs[i].click();bs[i].focus();});
  pinta();return {el:g,valor:()=>v};
}
const hojeLocal=()=>HOJE;
const leValorBR=inp=>{let b=String(inp.value||'').trim().replace(/^R\$\s*/,'');b=b.includes(',')?b.replace(/\./g,'').replace(',','.'):b;return r2(parseFloat(b));};
const valorBR=v=>v==null?'':String(r2(v)).replace('.',',');
function campoF(rotulo,ctrl,cls,obrig){return el('label',{for:ctrl.id,class:'campo'+(cls?' '+cls:'')},[el('span',{class:'rot-campo'},[document.createTextNode(rotulo),obrig?el('span',{class:'obrig',text:' *','aria-hidden':'true'}):null]),ctrl]);}
function grupoF(rotulo,ctrl,cls,obrig){return el('div',{class:'campo'+(cls?' '+cls:''),role:'group','aria-label':rotulo},[el('span',{class:'rot-campo'},[document.createTextNode(rotulo),obrig?el('span',{class:'obrig',text:' *','aria-hidden':'true'}):null]),ctrl]);}

function abreLancamento(opc){
  opc=opc||{};
  if(custoEstado!=='pronto'||!cap.db){toast(custoEstado==='indisponivel'?'Os lançamentos não estão disponíveis nesta visualização.':'Os lançamentos ainda estão carregando. Tente de novo em instantes.');return;}
  fechaLancamento(true);
  const ed=opc.editar||null;let tipo=ed?({custos:'custo',reservas:'reserva',adicionais:'adicional'}[ed.col]||'reserva'):(opc.tipo||tipoLanc);
  if(tipo==='adicional'&&!adicionaisOk)tipo='custo';
  const volta=document.activeElement;
  const veu=el('div',{class:'veu-folha'});
  const folha=el('div',{class:'folha',role:'dialog','aria-modal':'true','aria-labelledby':'folhaTit'});
  const tit=el('h2',{id:'folhaTit',tabindex:'-1',text:ed?({custo:'Editar custo',reserva:'Editar reserva',adicional:'Editar adicional'}[tipo]):'Novo lançamento'});
  const fechar=el('button',{type:'button',class:'notif-x','aria-label':'Fechar sem salvar'},[icone('<path d="M6 6l12 12M18 6L6 18"/>')]);
  const corpo=el('div',{class:'folha-corpo'});
  folha.append(el('div',{class:'folha-cab'},[tit,fechar]),corpo);
  document.body.append(veu,folha);document.body.classList.add('com-folha');
  folhaAberta={folha,veu,volta};
  fechar.addEventListener('click',()=>fechaLancamento());veu.addEventListener('click',()=>fechaLancamento());
  folha.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.stopPropagation();fechaLancamento();return;}
    if(e.key!=='Tab')return;
    const f=[...folha.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(x=>!x.disabled&&x.offsetParent!==null&&x.tabIndex>=0);
    if(!f.length)return;const ini=f[0],fim=f[f.length-1];
    if(e.shiftKey&&document.activeElement===ini){e.preventDefault();fim.focus();}else if(!e.shiftKey&&document.activeElement===fim){e.preventDefault();ini.focus();}});
  const pinta=()=>{corpo.replaceChildren(...formLancamento(tipo,ed,opc,v=>{tipo=v;tipoLanc=v;pinta();corpo.scrollTop=0;const b=corpo.querySelector('.seg [aria-pressed=true]');if(b)b.focus();}));};
  pinta();tit.focus({preventScroll:true});
}
function fechaLancamento(silencioso){
  if(!folhaAberta)return;const {folha,veu,volta}=folhaAberta;
  folha.remove();veu.remove();document.body.classList.remove('com-folha');folhaAberta=null;
  if(!silencioso&&volta&&document.contains(volta)&&volta.focus)volta.focus();
}

function formLancamento(tipo,ed,opc,trocaTipo){
  const ehCusto=tipo==='custo', ehAdic=tipo==='adicional', item=ed?ed.item:null;
  const partes=[];
  if(!ed)partes.push(seg([['custo','Custo'],['reserva','Reserva']].concat(adicionaisOk?[['adicional','Adicional']]:[]),tipo,trocaTipo,'Tipo de lançamento'));
  const aviso=el('p',{class:'aviso',role:'alert'}), avisoSuave=el('p',{class:'aviso-suave',role:'status'});
  const rotSalvar=ed?'Salvar alterações':({custo:'Salvar custo',reserva:'Salvar reserva',adicional:'Salvar adicional'}[tipo]);
  const salvar=el('button',{type:'submit',class:'principal',text:rotSalvar});
  // comprovante
  const fFoto=el('input',{type:'file',id:'lFoto',class:'oculto',accept:'image/png,image/jpeg,image/webp,application/pdf',tabindex:'-1','aria-label':'Foto ou comprovante'});
  const nomeArq=el('span',{class:'suave',text:item&&item.anexo?'Comprovante já anexado':'Nenhum arquivo'}), btnArq=el('button',{type:'button',text:item&&item.anexo?'Trocar arquivo':'Escolher arquivo'});
  btnArq.addEventListener('click',()=>fFoto.click());
  fFoto.addEventListener('change',()=>{nomeArq.textContent=fFoto.files&&fFoto.files[0]?fFoto.files[0].name:'Nenhum arquivo';});
  const campoFoto=el('div',{class:'campo larga anexo'},[el('span',{class:'rot-campo',text:'Foto ou comprovante'}),el('div',{class:'arq'},[btnArq,nomeArq,fFoto])]);
  campoFoto.hidden=!cap.assets||ehAdic; // adicional não tem anexo (a tabela não guarda)
  let campos=[], coleta=null;

  if(ehAdic){
    // receita à parte ligada a uma reserva: a reserva é obrigatória
    const fValor=el('input',{type:'text',id:'lValor',inputmode:'decimal',placeholder:'0,00',autocomplete:'off',required:''});
    const fData=el('input',{type:'date',id:'lData',required:''});
    const fDesc=el('input',{type:'text',id:'lDesc',maxlength:'200',autocomplete:'off',placeholder:'ex.: 2 pessoas a mais, Pix na chegada'});
    const fRes=el('select',{id:'lRes',required:''});
    const todas=todasReservas(), refIni=item?item.reservaRef:(opc.reservaRef||'');
    const L=todas.slice().sort((x,y)=>Math.abs(diasEntre(HOJE,x.entrada))-Math.abs(diasEntre(HOJE,y.entrada))).slice(0,20);
    if(refIni&&!L.some(r=>r.ref===refIni)){const r=todas.find(x=>x.ref===refIni);if(r)L.unshift(r);}
    fRes.replaceChildren(el('option',{value:'',text:'Escolha a reserva'}),...L.map(r=>el('option',{value:r.ref,text:nomeRes(r)+' · '+DIA_MES(r.entrada)+' a '+DIA_MES(r.saida)+(r.origem==='fora'?' · por fora':' · Airbnb')})));
    fRes.value=refIni;
    const dataDaRes=()=>{const r=todas.find(x=>x.ref===fRes.value);return r?(r.entrada<=HOJE?r.entrada:HOJE):HOJE;};
    fValor.value=item?valorBR(item.valor):'';fData.value=item?item.data:(opc.data||dataDaRes());fDesc.value=item?item.descricao:'';
    let tocouData=!!item;fData.addEventListener('change',()=>{tocouData=true;});
    fRes.addEventListener('change',()=>{if(!tocouData)fData.value=dataDaRes();});
    const tp=escolhas(TIPOS_ADICIONAL,item?item.tipo:(opc.tipoAdicional||''),'Tipo de adicional');
    campos=[campoF('Reserva',fRes,'larga',true),grupoF('Tipo de adicional',tp.el,'larga',true),campoF('Valor recebido (R$)',fValor,'',true),campoF('Data',fData,'',true),
      campoF('Descrição',fDesc,'larga')];
    coleta=()=>{const v=leValorBR(fValor),dt=/^\d{4}-\d{2}-\d{2}$/;
      if(!fRes.value)return {erro:'Escolha a reserva.',foco:fRes};
      if(!tp.valor())return {erro:'Escolha o tipo de adicional.',foco:tp.el.querySelector('button')};
      if(!(v>0))return {erro:'Informe um valor maior que zero.',foco:fValor};
      if(!dt.test(fData.value))return {erro:'Informe a data.',foco:fData};
      return {dados:{reservaRef:fRes.value,tipo:tp.valor(),valor:v,data:fData.value,descricao:fDesc.value.trim().slice(0,200)},col:'adicionais'};};
  }else if(ehCusto){
    const fValor=el('input',{type:'text',id:'lValor',inputmode:'decimal',placeholder:'0,00',autocomplete:'off',required:''});
    const fData=el('input',{type:'date',id:'lData',required:''});
    fValor.value=item?valorBR(item.valor):'';fData.value=item?item.data:(opc.data||hojeLocal());
    const fDesc=el('input',{type:'text',id:'lDesc',maxlength:'200',autocomplete:'off',placeholder:'ex.: Faxina pós-saída'});
    fDesc.value=item?item.descricao:'';
    const cat=escolhas(CATEGORIAS,item?item.categoria:(opc.categoria||''),'Categoria',c=>{fDesc.placeholder='ex.: '+(SUGESTAO_CUSTO[c]||'descreva o custo');});
    if(item&&SUGESTAO_CUSTO[item.categoria])fDesc.placeholder='ex.: '+SUGESTAO_CUSTO[item.categoria];
    // reserva ligada (opcional): sugere a estadia que contém a data
    const fRes=el('select',{id:'lRes'});let tocouRes=!!(item&&item.reservaRef)||!!opc.reservaRef;
    const opcoesRes=()=>{const d=fData.value||HOJE, todas=todasReservas();
      const dist=r=>d<r.entrada?diasEntre(d,r.entrada):d>somaDias(r.saida,3)?diasEntre(r.saida,d):0;
      const L=todas.slice().sort((x,y)=>dist(x)-dist(y)||y.entrada.localeCompare(x.entrada)).slice(0,14);
      const atual=fRes.value||(item&&item.reservaRef)||opc.reservaRef||'';
      if(atual&&!L.some(r=>r.ref===atual)){const r=todas.find(x=>x.ref===atual);if(r)L.unshift(r);}
      fRes.replaceChildren(el('option',{value:'',text:'Nenhuma (custo geral da casa)'}),...L.map(r=>el('option',{value:r.ref,text:nomeRes(r)+' · '+DIA_MES(r.entrada)+' a '+DIA_MES(r.saida)+(r.origem==='fora'?' · por fora':' · Airbnb')})));
      [...fRes.options].forEach(o=>{o.textContent=o.textContent.replace(/^Sugerida: /,'');});
      if(!tocouRes){const dentro=L.find(r=>dist(r)===0);fRes.value=dentro?dentro.ref:'';if(dentro)fRes.selectedOptions[0].textContent='Sugerida: '+fRes.selectedOptions[0].textContent;}else fRes.value=atual;
    };
    opcoesRes();fRes.addEventListener('change',()=>{tocouRes=true;});fData.addEventListener('change',opcoesRes);
    campos=[campoF('Valor (R$)',fValor,'',true),campoF('Data',fData,'',true),grupoF('Categoria',cat.el,'larga',true),
      campoF('Nome do custo',fDesc,'larga'),campoF('Reserva ligada a este custo (opcional)',fRes,'larga'),campoFoto];
    coleta=()=>{const v=leValorBR(fValor),dt=/^\d{4}-\d{2}-\d{2}$/;
      if(!(v>0))return {erro:'Informe um valor maior que zero.',foco:fValor};
      if(!dt.test(fData.value))return {erro:'Informe a data do custo.',foco:fData};
      if(!cat.valor())return {erro:'Escolha a categoria.',foco:cat.el.querySelector('button')};
      return {dados:{data:fData.value,categoria:cat.valor(),descricao:fDesc.value.trim().slice(0,200),valor:v,reservaRef:fRes.value||null},col:'custos'};};
  }else{
    const fHosp=el('input',{type:'text',id:'lHosp',maxlength:'120',autocomplete:'off',autocapitalize:'words',placeholder:'Nome de quem reservou',required:''});
    const fEnt=el('input',{type:'date',id:'lEnt',required:''}), fSai=el('input',{type:'date',id:'lSai',required:''});
    const fHe=el('input',{type:'time',id:'lHe',step:'900'}), fHs=el('input',{type:'time',id:'lHs',step:'900'});
    const fValor=el('input',{type:'text',id:'lValor',inputmode:'decimal',placeholder:'0,00',autocomplete:'off',required:''});
    const fPess=el('input',{type:'number',id:'lPess',min:'1',max:'30',inputmode:'numeric'}), fPets=el('input',{type:'number',id:'lPets',min:'0',max:'10',inputmode:'numeric'});
    const fCont=el('input',{type:'text',id:'lCont',maxlength:'120',autocomplete:'off',placeholder:'Telefone ou e-mail'});
    const fObs=el('textarea',{id:'lObs',maxlength:'200',rows:'3',placeholder:'Combinados, pedidos, forma de pagamento'});
    if(item){fHosp.value=item.hospede;fEnt.value=item.entrada;fSai.value=item.saida;fHe.value=item.horaEntrada||'';fHs.value=item.horaSaida||'';fValor.value=valorBR(item.valor);
      fPess.value=item.hospedes==null?'':item.hospedes;fPets.value=item.pets==null?'':item.pets;fCont.value=item.contato||'';fObs.value=item.descricao||'';}
    else{fEnt.value=opc.entrada||'';if(opc.entrada)fSai.value=somaDias(opc.entrada,2);}
    const canal=escolhas(CANAIS,item?item.canal:'','Como veio a reserva');
    const noites=el('p',{class:'noites-calc',role:'status'});
    const confere=()=>{const e=fEnt.value,s=fSai.value;avisoSuave.textContent='';
      if(!e||!s){noites.textContent='';return;}
      if(s<=e){noites.textContent='A saída precisa ser depois da entrada.';return;}
      const n=diasEntre(e,s);noites.textContent=n+(n===1?' noite':' noites');
      const choque=todasReservas().filter(r=>!(item&&r.ref==='fora:'+item.id)&&r.entrada<s&&r.saida>e);
      if(choque.length)avisoSuave.textContent='Atenção: estas datas encostam em '+choque.map(r=>nomeRes(r)+' ('+DIA_MES(r.entrada)+' a '+DIA_MES(r.saida)+')').join(', ')+'. Dá para salvar mesmo assim.';};
    fEnt.addEventListener('change',()=>{if(fEnt.value&&(!fSai.value||fSai.value<=fEnt.value))fSai.value=somaDias(fEnt.value,1);confere();});
    fSai.addEventListener('change',confere);confere();
    campos=[campoF('Hóspede',fHosp,'larga',true),campoF('Entrada',fEnt,'',true),campoF('Check-in',fHe),campoF('Saída',fSai,'',true),campoF('Check-out',fHs),
      el('div',{class:'larga'},noites),campoF('Valor recebido (R$)',fValor,'larga',true),grupoF('Como veio a reserva',canal.el,'larga',true),
      campoF('Pessoas',fPess),campoF('Pets',fPets),campoF('Contato',fCont,'larga'),campoF('Observações',fObs,'larga'),campoFoto];
    coleta=()=>{const v=leValorBR(fValor),dt=/^\d{4}-\d{2}-\d{2}$/;
      if(!fHosp.value.trim())return {erro:'Informe o nome do hóspede.',foco:fHosp};
      if(!dt.test(fEnt.value))return {erro:'Informe a data de entrada.',foco:fEnt};
      if(!dt.test(fSai.value)||fSai.value<=fEnt.value)return {erro:'A saída precisa ser depois da entrada.',foco:fSai};
      if(!(v>0))return {erro:'Informe o valor recebido.',foco:fValor};
      if(!canal.valor())return {erro:'Escolha como veio a reserva.',foco:canal.el.querySelector('button')};
      const p=fPess.value===''?null:inteiro(fPess.value,1,30), pt=fPets.value===''?null:inteiro(fPets.value,0,10);
      if(fPess.value!==''&&p==null)return {erro:'Pessoas: de 1 a 30.',foco:fPess};
      if(fPets.value!==''&&pt==null)return {erro:'Pets: de 0 a 10.',foco:fPets};
      return {dados:{hospede:fHosp.value.trim().slice(0,120),entrada:fEnt.value,saida:fSai.value,horaEntrada:horaOk(fHe.value)||null,horaSaida:horaOk(fHs.value)||null,
        valor:v,canal:canal.valor(),hospedes:p,pets:pt,contato:fCont.value.trim().slice(0,120),descricao:fObs.value.trim().slice(0,200)},col:'reservas'};};
  }

  const rodape=[aviso,avisoSuave,salvar];
  if(ed){const exc=el('button',{type:'button',class:'perigo',text:ehAdic?'Excluir adicional':ehCusto?'Excluir custo':'Excluir reserva'});
    exc.addEventListener('click',()=>{const sim=el('button',{type:'button',class:'perigo',text:'Sim, excluir'}),nao=el('button',{type:'button',text:'Cancelar'});
      const caixa=el('div',{class:'confirma',role:'alert'},[el('span',{text:'Excluir '+(ehAdic?'o adicional ('+item.tipo+') de '+brl(item.valor):ehCusto?item.categoria+' de '+brl(item.valor):'a reserva de '+(item.hospede||DIA_MES(item.entrada)))+'? Não dá para desfazer.'}),sim,nao]);
      exc.replaceWith(caixa);nao.focus();nao.addEventListener('click',()=>{caixa.replaceWith(exc);exc.focus();});
      sim.addEventListener('click',async()=>{sim.disabled=true;nao.disabled=true;
        try{await cap.db.doc(ed.col+'/'+item.id).delete();if(item.anexo&&cap.assets)cap.assets.delete(item.anexo).catch(()=>{});
          fechaLancamento();toast(ehAdic?'Adicional excluído.':ehCusto?'Custo excluído.':'Reserva excluída.');}
        catch(err){aviso.textContent=textoErro(err);sim.disabled=false;nao.disabled=false;}});});
    rodape.push(exc);}
  const form=el('form',{class:'form folha-form',novalidate:''},campos.concat([el('div',{class:'larga folha-rodape'},rodape)]));
  form.addEventListener('submit',async e=>{e.preventDefault();aviso.textContent='';
    const r=coleta();if(r.erro){aviso.textContent=r.erro;if(r.foco)r.foco.focus();return;}
    salvar.disabled=true;salvar.textContent='Salvando…';
    try{
      let anexo=item?item.anexo:null,anexoTipo=item?item.anexoTipo:'';const f=fFoto.files&&fFoto.files[0];
      if(f&&cap.assets){if(!['image/png','image/jpeg','image/webp','application/pdf'].includes(f.type))throw {code:'unsupported_type'};
        if(f.size>20*1024*1024)throw {code:'too_large'};const up=await cap.assets.upload(f);
        if(anexo)cap.assets.delete(anexo).catch(()=>{});anexo=up.id;anexoTipo=up.contentType||f.type||'';}
      const dados=ehAdic?r.dados:Object.assign(r.dados,{anexo,anexoTipo});
      if(ed){dados.editadoEm=new Date().toISOString();await cap.db.doc(r.col+'/'+item.id).update(dados);}
      else{dados.criadoEm=new Date().toISOString();await cap.db.collection(r.col).add(dados);}
      fechaLancamento();
      toast(ed?'Alterações salvas.':ehAdic?'Adicional de '+brl(dados.valor)+' salvo.':ehCusto?'Custo de '+brl(dados.valor)+' salvo.':'Reserva de '+dados.hospede+' salva.');
    }catch(err){aviso.textContent=textoErro(err);salvar.disabled=false;salvar.textContent=rotSalvar;}
  });
  partes.push(form);return partes;
}
