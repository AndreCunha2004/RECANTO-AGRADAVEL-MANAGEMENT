/* Recanto Agradável: Início: arrastar os blocos pela alça. Script clássico; compartilha o escopo global com os outros arquivos de js/. */
/* ---------- Início: arrastar os blocos pela alça ----------
   O bloco acompanha o dedo; os vizinhos abrem a vaga; perto da borda a página rola sozinha.
   Pelo teclado: foco na alça e setas para cima ou para baixo. */
let arrastandoInicio=false, renderPendente=false;
function blocosIni(){return [...document.querySelectorAll('#pagina > [data-bloco]')];}
async function gravaOrdemInicio(){const ordem=blocosIni().map(x=>x.dataset.bloco);
  const todas=ordem.concat((prefs().ordem_inicio||[]).filter(k=>!ordem.includes(k)&&INICIO_PADRAO.includes(k)));
  try{await salvaPrefs({ordem_inicio:todas});}catch(e){if(window.console)console.error(e);}}
(function(){
  let d=null;
  document.addEventListener('pointerdown',e=>{
    const g=e.target.closest&&e.target.closest('.alca');if(!g||e.button>0)return;
    const bl=g.closest('[data-bloco]'),all=blocosIni(),i=all.indexOf(bl);if(i<0)return;e.preventDefault();
    try{g.setPointerCapture(e.pointerId);}catch(_){}
    const rs=all.map(x=>x.getBoundingClientRect());
    const gap=all.length>1?Math.max(0,(i<all.length-1?rs[i+1].top-rs[i].bottom:rs[i].top-rs[i-1].bottom)):16;
    d={el:bl,all,i,to:i,rs,h:rs[i].height+gap,y0:e.clientY+scrollY,y:e.clientY,raf:0,moveu:false};
    arrastandoInicio=true;bl.classList.add('erguido');document.body.classList.add('arrastando');
    all.forEach(x=>{if(x!==bl)x.classList.add('desliza');});
    if(navigator.vibrate)try{navigator.vibrate(10);}catch(_){}
    laco();
  },true);
  function posiciona(){
    const dy=d.y+scrollY-d.y0;if(Math.abs(dy)>3)d.moveu=true;
    d.el.style.transform='translateY('+dy+'px) scale(1.02)';
    const c=d.rs[d.i].top+d.rs[d.i].height/2+dy;let to=d.i;
    d.rs.forEach((r,k)=>{const m=r.top+r.height/2;if(k<d.i&&c<m&&k<to)to=k;if(k>d.i&&c>m)to=Math.max(to,k);});d.to=to;
    d.all.forEach((x,k)=>{if(x===d.el)return;let t=0;if(d.i<k&&k<=d.to)t=-d.h;else if(d.to<=k&&k<d.i)t=d.h;x.style.transform=t?'translateY('+t+'px)':'';});
  }
  function laco(){if(!d)return;const borda=70,baixo=innerHeight-borda-90;let v=0;
    if(d.y<borda)v=-Math.ceil((borda-d.y)/6);else if(d.y>baixo)v=Math.ceil((d.y-baixo)/6);
    if(v)scrollBy(0,v);posiciona();d.raf=requestAnimationFrame(laco);}
  document.addEventListener('pointermove',e=>{if(d){e.preventDefault();d.y=e.clientY;}},{passive:false});
  document.addEventListener('touchmove',e=>{if(d)e.preventDefault();},{passive:false});
  async function solta(){
    if(!d)return;const D=d;d=null;cancelAnimationFrame(D.raf);
    const r0=D.el.getBoundingClientRect();
    D.all.forEach(x=>{x.classList.remove('desliza');x.style.transform='';});
    if(D.to!==D.i)D.el.parentNode.insertBefore(D.el,D.to<D.i?D.all[D.to]:D.all[D.to].nextSibling);
    const r1=D.el.getBoundingClientRect();D.el.style.transform='translateY('+(r0.top-r1.top)+'px)';D.el.getBoundingClientRect();
    D.el.classList.remove('erguido');D.el.classList.add('desliza');D.el.style.transform='';
    setTimeout(()=>D.el.classList.remove('desliza'),220);
    document.body.classList.remove('arrastando');arrastandoInicio=false;
    if(D.to!==D.i)await gravaOrdemInicio();
    if(renderPendente){renderPendente=false;setTimeout(render,240);}
  }
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,solta));
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.alca')){e.preventDefault();e.stopPropagation();}},true);
  document.addEventListener('keydown',e=>{
    const g=e.target.closest&&e.target.closest('.alca');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
    const bl=g.closest('[data-bloco]'),all=blocosIni(),i=all.indexOf(bl),j=i+(e.key==='ArrowUp'?-1:1);
    if(i<0||j<0||j>=all.length)return;e.preventDefault();
    bl.parentNode.insertBefore(bl,j<i?all[j]:all[j].nextSibling);g.focus();
    const av=document.getElementById('avisoOrdem');if(av)av.textContent='Bloco movido para a posição '+(j+1)+' de '+all.length+'.';
    gravaOrdemInicio();
  });
})();
