/* RIP Cyber Café: loja de cosméticos, bônus diário e modo leve */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function ler(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}}
function gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function saldo(){var w=window.ripCarteira;return w?w.saldo:+ler('rip_coins',0)||0}
function possui(i){var w=window.ripCarteira;return w?w.tem(i):meus.indexOf(i)>=0}
window.addEventListener('ripcarteira',function(){atualizar();desenhar()});
function aviso(t){var e=$('toast');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(function(){e.hidden=true},2500)}

// id, tipo, nome, ícone, preço, valor, último dia de venda (só nos limitados)
var ITENS=[
 ['c_toxic','cursor','Cursor Tóxico','☣️',80,'#39ff14'],
 ['c_sangue','cursor','Cursor Sangue RIP','🩸',120,'#ff1744'],
 ['c_gelo','cursor','Cursor Natal Congelado','❄️',150,'#bfefff','2027-01-06'],
 ['s_ouro','moeda','Moeda de Ouro','🥇',200,'#ffc94d'],
 ['s_rubi','moeda','Moeda Rubi','♦️',250,'#ff3b5c'],
 ['s_fogos','moeda','Moeda Réveillon 2027','🎆',300,'#ffe9a8','2027-01-10'],
 ['t_matrix','tema','Tema Matrix','🟩',180,'#00ff9c'],
 ['t_sunset','tema','Tema Vice Sunset','🌴',220,'#ff5fa2'],
 ['t_natal','tema','Tema Natal Neon','🎄',250,'#ff4d4d','2027-01-06'],
 ['t_gtavi','tema','Tema GTA VI','🌆',320,'#ff2d95'],
 ['m_neon','moldura','Aura Neon','💠',160,'#00f2ff'],
 ['m_rei','moldura','Aura Lendária','👑',500,'#ffb300'],
 ['n_barista','titulo','Título: Barista','☕',60,'Barista'],
 ['n_ceifador','titulo','Título: Ceifador','💀',350,'Ceifador'],
 ['n_fundador','titulo','Título: Fundador 2026','🏛️',100,'Fundador 2026','2026-12-31']
];
var NOMES={cursor:'Cursor',moeda:'Skin da moeda',tema:'Tema',moldura:'Aura do banner e painéis',titulo:'Título'};
var meus=ler('rip_loja_meus',[]),usando=ler('rip_loja_usando',{});
// efeitos: cor da luz, símbolos, gravidade
var FX={c_toxic:['#39ff14',['●','○','☣'],-.05],c_sangue:['#ff1744',['●','•'],.12],c_gelo:['#bfefff',['❄','❅','✦'],.03]};
var fx=null,ps=[],mx=-99,my=-99,cv,cx,rodando=false,ultimo=0;
var calmo=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function solta(x,y,f){if(ps.length<90)ps.push({x:x+8+Math.random()*10,y:y+14+Math.random()*8,vx:Math.random()-.5,vy:Math.random()-.5,g:f[2],v:1,r:Math.random()*6,s:8+Math.random()*9,t:f[1][Math.random()*f[1].length|0],c:f[0]})}
function quadro(t){
  cx.clearRect(0,0,cv.width,cv.height);
  var on=fx&&!calmo&&!document.body.classList.contains('leve');
  if(on&&mx>-99){
    if(t-ultimo>90){ultimo=t;solta(mx,my,fx)}
    var r=18+Math.sin(t/220)*4,g=cx.createRadialGradient(mx+6,my+8,0,mx+6,my+8,r);
    g.addColorStop(0,fx[0]+'66');g.addColorStop(1,fx[0]+'00');cx.globalAlpha=1;cx.fillStyle=g;cx.fillRect(mx-30,my-28,72,72);
  }
  ps=ps.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.v-=.022;p.r+=.04;if(p.v<=0)return false;
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.globalAlpha=p.v;cx.fillStyle=p.c;cx.shadowColor=p.c;cx.shadowBlur=8;cx.font=p.s+'px sans-serif';cx.fillText(p.t,-p.s/2,p.s/2);cx.restore();return true});
  if(on||ps.length)requestAnimationFrame(quadro);else{rodando=false;cx.clearRect(0,0,cv.width,cv.height)}
}
function animar(){if(cv&&!rodando){rodando=true;requestAnimationFrame(quadro)}}
function efeitos(){
  cv=document.createElement('canvas');cx=cv.getContext('2d');cv.style.cssText='position:fixed;left:0;top:0;pointer-events:none;z-index:10000';document.body.appendChild(cv);
  function medir(){cv.width=innerWidth;cv.height=innerHeight}medir();addEventListener('resize',medir);
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;animar()});
  addEventListener('pointerdown',function(e){mx=e.clientX;my=e.clientY;if(fx&&!calmo)for(var i=0;i<14;i++){solta(mx-8,my-14,fx);var p=ps[ps.length-1];p.vx*=6;p.vy*=6}animar()});
  addEventListener('pointerup',function(e){if(e.pointerType==='touch')mx=my=-99});
  var s=document.createElement('style');
  s.textContent='@keyframes ripFlutua{50%{transform:translateY(-6px) rotate(8deg) scale(1.12)}}@keyframes ripAura{50%{filter:brightness(1.35) saturate(1.4)}}#shopGrid .shop-item-icon{animation:ripFlutua 2.4s ease-in-out infinite;filter:drop-shadow(0 0 10px var(--cor))}';
  document.head.appendChild(s);
}
function item(id){return ITENS.filter(function(i){return i[0]===id})[0]}
function dias(i){return i[6]?Math.ceil((new Date(i[6]+'T23:59:59')-Date.now())/864e5):null}

function cursor(c){var s="<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><path d='M4 3V25L10 20L14 29L19 27L15 18H24Z' fill='#07131a' stroke='"+c+"' stroke-width='2.5'/></svg>";return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'") 4 3'}
function aplicar(u){
  var css='',v=function(t){var i=item(u[t]);return i&&i[5]};
  if(v('cursor'))css+='html,body,button,a,[role=button]{cursor:'+cursor(v('cursor'))+',auto!important}';
  css+=cssTema(u.tema);
  if(v('moldura'))css+='main img,.game-choice,.game-hub{box-shadow:0 0 22px '+v('moldura')+'!important;animation:ripAura 2.5s ease-in-out infinite;border-color:'+v('moldura')+'!important}';
  var st=$('lojaEstilo');if(!st){st=document.createElement('style');st.id='lojaEstilo';document.head.appendChild(st)}
  st.textContent=css;
  fx=FX[u.cursor]||null;animar();cenario(u.tema);
  if(window.ripMoeda)window.ripMoeda.color.set(v('moeda')||'#9fb8c8');
  var t=$('lojaTitulo');if(t)t.textContent=v('titulo')?' · '+v('titulo'):'';
}
function atualizar(){['coinCountNum','shopBalance'].forEach(function(i){if($(i))$(i).textContent=saldo()})}


/* ===== temas vivos: o mesmo desenho serve para o fundo do site e para a prévia ===== */
function azar(n){var x=Math.sin(n*91.7)*43758.5;return x-Math.floor(x)}
function grad(c,h,cores){var g=c.createLinearGradient(0,0,0,h);cores.forEach(function(k,i){g.addColorStop(i/(cores.length-1),k)});return g}
function ret(c,cor,x,y,w,h){c.fillStyle=cor;c.fillRect(x,y,w,h)}
function bola(c,cor,x,y,r){c.fillStyle=cor;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
var CENAS={
 t_matrix:function(c,w,h,t){
  ret(c,'#010a05',0,0,w,h);var p=w<400?11:18;c.font='bold '+p+'px monospace';
  for(var i=0;i<w/p;i++){var y=(t*(60+azar(i)*170)/1000+azar(i+7)*2000)%(h+p*18);
    for(var j=0;j<16;j++){c.fillStyle=j?'rgba(0,255,130,'+(1-j/16)*.75+')':'#eafff2';
      c.fillText(String.fromCharCode(0x30A0+(azar(i*31+j+Math.floor(t/140+j))*90|0)),i*p,y-j*p)}}
 },
 t_sunset:function(c,w,h,t){
  var hz=h*.64,r=Math.min(w,h)*.24,i;
  ret(c,grad(c,hz,['#12043a','#6a0f7a','#ff3d81','#ffb14e']),0,0,w,hz);
  for(i=0;i<70;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(t/700+i));ret(c,'#fff',azar(i)*w,azar(i+3)*hz*.55,2,2)}c.globalAlpha=1;
  bola(c,grad(c,hz,['#fff27a','#ffd000','#ff2a6d']),w/2,hz-r*.35,r);
  for(i=0;i<7;i++)ret(c,'#c22a80',w/2-r,hz-r*.55+((i*r/7+t/90)%(r*.55)),r*2,1+i*.5);
  ret(c,grad(c,h,['#14012e','#2b0750']),0,hz,w,h-hz);
  c.strokeStyle='#00f0ff';c.lineWidth=1.5;c.beginPath();
  for(i=-12;i<=12;i++){c.moveTo(w/2+i*w/40,hz);c.lineTo(w/2+i*w/6,h)}
  for(i=0;i<12;i++){var k=((i+t/600)%12)/12,y=hz+k*k*(h-hz);c.moveTo(0,y);c.lineTo(w,y)}
  c.stroke();
 },
 t_natal:function(c,w,h,t){
  var i,x,y;ret(c,grad(c,h,['#020b24','#0b2a4a','#3a0a22']),0,0,w,h);
  ['#2bffa0','#38d6ff','#ff4d8d'].forEach(function(cor,n){c.strokeStyle=cor;c.lineWidth=h*.08;c.globalAlpha=.16;c.beginPath();
    for(x=0;x<=w+30;x+=30){y=h*(.22+n*.1)+Math.sin(x/190+t/1300+n*2)*h*.07;x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()});
  c.globalAlpha=1;
  for(i=0;i<w/90+2;i++){x=i*90+azar(i)*40;var a=h*(.14+azar(i+2)*.14);c.fillStyle='#04251d';c.beginPath();c.moveTo(x,h-a);c.lineTo(x+38,h);c.lineTo(x-38,h);c.fill();bola(c,'#ffd166',x,h-a,3)}
  for(x=0;x<w;x+=34){y=10+Math.sin(x/55)*7;var cor=['#ff3b4a','#ffd166','#2bffa0','#38d6ff'][(x/34)%4];c.globalAlpha=Math.floor(t/450+x/34)%3?1:.3;c.shadowColor=cor;c.shadowBlur=14;bola(c,cor,x,y,5)}
  c.shadowBlur=0;c.globalAlpha=.85;
  for(i=0;i<Math.min(w/6,220);i++)bola(c,'#fff',(azar(i)*w+Math.sin(t/900+i)*22+w)%w,(azar(i+5)*h+t*(18+azar(i+9)*45)/1000)%h,1+azar(i+1)*2.4);
  c.globalAlpha=1;
 },
 t_gtavi:function(c,w,h,t){
  var i,x,y,hz=h*.58;
  // céu noturno leonida: roxo → pink
  ret(c,grad(c,hz,['#0a0618','#1a0a3a','#4a1570','#c23a8a']),0,0,w,hz);
  // estrelas piscando
  for(i=0;i<90;i++){c.globalAlpha=.25+.75*Math.abs(Math.sin(t/800+i*1.7));bola(c,'#fff',azar(i)*w,azar(i+4)*hz*.7,1+azar(i+2)*1.8)}c.globalAlpha=1;
  // lua / sol neon
  var r=Math.min(w,h)*.13;bola(c,grad(c,hz,['#ffe8a0','#ff9f6e','#ff2d95']),w*.78,hz*.28,r);
  c.globalAlpha=.35;bola(c,'#ff2d95',w*.78,hz*.28,r*1.6);c.globalAlpha=1;
  // prédios silhueta com janelas neon
  c.fillStyle='#05020f';
  for(i=0;i<18;i++){
    x=i*(w/16)-20;var bh=h*(.12+azar(i)*.28),bw=w/22+azar(i+3)*18;
    c.fillRect(x,hz-bh,bw,bh+4);
    // janelas
    for(var j=2;j<bh-8;j+=9)for(var k=3;k<bw-4;k+=7){
      if(azar(i*20+j+k)>.35){c.fillStyle=(azar(i+j+k)>.5?'#ff2d95':'#00e5ff');c.globalAlpha=.4+.5*Math.abs(Math.sin(t/400+i+j));c.fillRect(x+k,hz-bh+j,3,4);c.globalAlpha=1}
    }
    c.fillStyle='#05020f';
  }
  // palm trees silhueta
  for(i=0;i<7;i++){
    x=i*(w/6.2)+azar(i)*30;var ph=h*(.18+azar(i+1)*.12);
    c.strokeStyle='#0a1a12';c.lineWidth=3+azar(i)*2;c.beginPath();c.moveTo(x,hz);c.lineTo(x+Math.sin(t/1200+i)*6,hz-ph);c.stroke();
    c.fillStyle='#0a1a12';
    for(var p=0;p<5;p++){c.beginPath();c.moveTo(x,hz-ph);c.quadraticCurveTo(x+(p-2)*22+Math.sin(t/900+p)*4,hz-ph-18,x+(p-2)*28,hz-ph+8);c.lineTo(x,hz-ph);c.fill()}
  }
  // oceano / reflexo
  ret(c,grad(c,h-hz,['#1a0a30','#0a1528','#051018']),0,hz,w,h-hz);
  // reflexos horizontais neon
  c.strokeStyle='#ff2d95';c.lineWidth=1.2;c.globalAlpha=.25;
  for(i=0;i<8;i++){var yy=hz+((i+t/500)%8)/8*(h-hz);c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke()}
  c.strokeStyle='#00e5ff';c.globalAlpha=.2;
  for(i=0;i<6;i++){var yy2=hz+((i+t/700+3)%6)/6*(h-hz);c.beginPath();c.moveTo(0,yy2);c.lineTo(w,yy2);c.stroke()}
  c.globalAlpha=1;
  // luzes de carros passando
  for(i=0;i<4;i++){
    var cxp=((t*(.08+azar(i)*.12)+azar(i)*800)%(w+100))-50;
    c.fillStyle='#ff2d95';c.globalAlpha=.8;c.fillRect(cxp,hz-4,14,3);
    c.fillStyle='#00e5ff';c.fillRect(cxp+18,hz-4,10,3);c.globalAlpha=1;
  }
  // névoa / glow inferior
  var g=c.createLinearGradient(0,hz-20,0,hz+40);g.addColorStop(0,'#ff2d9500');g.addColorStop(.5,'#ff2d9522');g.addColorStop(1,'#00e5ff11');
  c.fillStyle=g;c.fillRect(0,hz-30,w,80);
 }
};
// cor principal, segunda cor, fundo dos painéis
var PELE={t_matrix:['#00ff9c','#b6ff00','rgba(0,28,14,.78)'],t_sunset:['#ff4fa3','#00f0ff','rgba(38,4,60,.74)'],t_natal:['#ff4d5e','#2bffa0','rgba(6,22,48,.76)'],t_gtavi:['#ff2d95','#00e5ff','rgba(18,6,32,.78)']};
function cssTema(id){
  var p=PELE[id];if(!p)return '';var a=p[0],b=p[1];
  return ':root,:root[data-theme]{--ac:'+a+'!important;--line:'+a+'66!important;--card:'+p[2]+'!important}'
  +'html{background:#05030a!important}body,:root.ready body{background:transparent!important}'
  +'.card,.game-panel,.game-hub,.game-choice,.sidebar,.presence-rail,.admin-sidebar,.shop-card,#pfPainel{background:'+p[2]+'!important;border-color:'+a+'88!important;box-shadow:0 0 24px '+a+'33!important;backdrop-filter:blur(6px)}'
  +'.game-choice:hover{box-shadow:0 0 40px '+b+'99!important;border-color:'+b+'!important}'
  +'h1,h2,h3{color:'+a+'!important;text-shadow:0 0 14px '+a+'99}h4{color:'+b+'!important}'
  +'button.b,.right-controls button{background:linear-gradient(90deg,'+a+','+b+','+a+')!important;background-size:200% 100%!important;color:#04030a!important;border-color:transparent!important;animation:ripCorre 3s linear infinite}'
  +'.rip-banner{border-color:'+a+'!important;box-shadow:0 0 34px '+a+'88!important;animation:ripAura 3s ease-in-out infinite}'
  +'*{scrollbar-color:'+a+' #05030a}'
  +':root{--tx:#fff!important}'
  +'h1,p.sub,.vrow,.auth-bar{background:rgba(6,3,14,.84)!important;border:1px solid '+b+'66;border-radius:12px;box-sizing:border-box;color:#fff!important;opacity:1!important;backdrop-filter:blur(8px)}'
  +'h1,p.sub,.vrow{width:fit-content;max-width:100%;padding:6px 14px!important}.auth-bar{padding:8px 14px!important}'
  +'h1{-webkit-text-fill-color:#fff;text-shadow:0 2px 6px #000!important}h1 span{background:none!important;color:'+b+'!important;-webkit-text-fill-color:'+b+'!important}'
  +'p.sub,.auth-bar .who,.auth-bar .who b,.verchip{color:#fff!important;-webkit-text-fill-color:#fff;opacity:1!important}.verchip{border-color:'+b+'!important}';
}
var fundo,temaAtivo=null,previas=[],laco=false,antes=0;
function parado(){return calmo||document.body.classList.contains('leve')}
function pintar(cv,id,t){var c=cv.getContext&&cv.getContext('2d');if(c)CENAS[id](c,cv.width,cv.height,t)}
function ciclo(t){
  var aberta=pagina&&!pagina.hidden;
  if(t-antes>32){antes=t;
    if(temaAtivo&&!aberta)pintar(fundo,temaAtivo,t);
    if(aberta)previas.forEach(function(p){pintar(p[0],p[1],t)});
  }
  if((temaAtivo||aberta)&&!parado())requestAnimationFrame(ciclo);else laco=false;
}
function mover(){
  if(parado()){if(temaAtivo)pintar(fundo,temaAtivo,4000);previas.forEach(function(p){pintar(p[0],p[1],4000)});return}
  if(!laco){laco=true;requestAnimationFrame(ciclo)}
}
function cenario(id){
  if(!fundo){fundo=document.createElement('canvas');fundo.id='ripFundo';fundo.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none';document.body.appendChild(fundo);
    var medir=function(){fundo.width=innerWidth;fundo.height=innerHeight;mover()};addEventListener('resize',medir);medir()}
  temaAtivo=CENAS[id]?id:null;fundo.hidden=!temaAtivo;mover();
}

/* ===== página da loja ===== */
var pagina,aba='loja',filtro='',comprando=false;
var FILTROS=[['','Tudo'],['tema','Temas'],['cursor','Cursores'],['moldura','Auras'],['titulo','Títulos'],['moeda','Moedas']];
function cria(t,txt,pai,cls){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;if(pai)pai.appendChild(e);return e}
function botaoEm(txt,pai,f,cls){var b=cria('button',txt,pai,cls);b.type='button';b.onclick=f;return b}
function estiloLoja(){
  cria('style','#lojaPagina{position:fixed;inset:0;z-index:1000;overflow-y:auto;background:radial-gradient(ellipse at 20% 0,#3a1260,transparent 50%),radial-gradient(ellipse at 90% 10%,#06405a,transparent 45%),#0a0712;color:#f2eefa}#lojaPagina[hidden]{display:none}.lj{max-width:1100px;margin:auto;padding:18px 16px 70px}.lj-topo{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.lj-topo h2{flex:1;margin:0;font-size:2rem}.lj-saldo{font-weight:800;font-size:1.2rem;color:#ffd166}#lojaPagina button{font:inherit;font-weight:700;cursor:pointer;border:1px solid #ffffff30;background:#ffffff0d;color:#fff;border-radius:10px;padding:9px 16px}#lojaPagina button.on{background:#fff;color:#12081f}#lojaPagina button.acao{width:100%;border:0;background:linear-gradient(90deg,#00e5ff,#c23bff);color:#08040f}#lojaPagina button:disabled{opacity:.5;cursor:default}.lj-abas,.lj-filtros{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.lj-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px;margin-top:20px}.lj-item{border:2px solid var(--cor);border-radius:18px;overflow:hidden;background:#15101f}.lj-item.usando{box-shadow:0 0 30px var(--cor)}.lj-tema{grid-column:span 2}@media(max-width:560px){.lj-tema{grid-column:auto}}.lj-previa{height:150px;display:grid;place-items:center;font-size:3.4rem;background:radial-gradient(circle,#ffffff18,transparent 70%)}.lj-previa canvas{width:100%;height:150px;display:block}.lj-info{padding:12px}.lj-info h4{margin:0;font-size:1.05rem}.lj-info p{margin:4px 0 10px;font-size:.82rem;color:#bbb2cc}.lj-info button+button{margin-top:6px;width:100%}.lj-moeda{width:86px;height:86px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--v) 45%,#222);display:grid;place-items:center;animation:ljGira 2.6s linear infinite}.lj-aura{width:88px;height:88px;border-radius:50%;background:#222;display:grid;place-items:center;box-shadow:0 0 0 4px var(--v),0 0 32px var(--v);animation:ripAura 1.8s ease-in-out infinite}.lj-tag{font-size:1.1rem;background:#2b2d36;border-radius:8px;padding:6px 14px}@keyframes ljGira{to{transform:rotateY(360deg)}}@keyframes ripCorre{to{background-position:200% 0}}',document.head);
}
function usar(i){usando[i[1]]=i[0];gravar('rip_loja_usando',usando);aplicar(usando);avisar();desenhar()}
function comprar(i){
  if(comprando)return;if(saldo()<i[4])return aviso('Faltam '+(i[4]-saldo())+' coins');
  if(window.ripCarteira){comprando=true;window.ripCarteira.comprar(i[0]).then(function(){comprando=false;usar(i);aviso('🎉 '+i[2]+' é seu!')},function(){comprando=false});return}
  gravar('rip_coins',saldo()-i[4]);meus.push(i[0]);gravar('rip_loja_meus',meus);usar(i);
}
function provar(i){
  var p={};for(var k in usando)p[k]=usando[k];p[i[1]]=i[0];fechar();aplicar(p);aviso('👀 Provando '+i[2]+' por 8 segundos');
  setTimeout(function(){aplicar(usando);abrir()},8000);
}
function cartaoItem(i,g){
  var tem=possui(i[0]),on=tem&&usando[i[1]]===i[0],d=dias(i);
  var rar=i[4]>=300?['Lendário','#ffb300']:i[4]>=180?['Épico','#c56bff']:['Raro','#38d6ff'];
  var c=cria('div',null,g,'lj-item'+(on?' usando':'')+(i[1]==='tema'?' lj-tema':''));c.style.setProperty('--cor',rar[1]);
  var pv=cria('div',null,c,'lj-previa');
  if(i[1]==='tema'){var cv=cria('canvas',null,pv);cv.width=480;cv.height=150;previas.push([cv,i[0]])}
  else if(i[1]==='moeda'){cria('div',i[3],pv,'lj-moeda').style.setProperty('--v',i[5])}
  else if(i[1]==='moldura'){cria('div',i[3],pv,'lj-aura').style.setProperty('--v',i[5])}
  else if(i[1]==='titulo'){cria('span',i[3]+' '+i[5],pv,'lj-tag')}
  else{cria('span',i[3],pv);pv.title='Passe o mouse para ver o efeito';c.onpointerenter=function(){fx=FX[i[0]];animar()};c.onpointerleave=function(){fx=FX[usando.cursor]||null}}
  var f=cria('div',null,c,'lj-info');cria('h4',i[2],f);
  cria('p',rar[0]+', '+NOMES[i[1]].toLowerCase()+(d!==null&&d>0?'. Limitado: '+d+' dia(s)':''),f);
  if(!tem){botaoEm('Comprar por '+i[4]+' coins',f,function(){comprar(i)},'acao').disabled=saldo()<i[4];botaoEm('Provar 8s',f,function(){provar(i)})}
  else botaoEm(on?'✓ Equipado (tirar)':'Equipar',f,function(){if(on){delete usando[i[1]];gravar('rip_loja_usando',usando);aplicar(usando);avisar();desenhar()}else usar(i)},on?'':'acao');
}
function desenhar(){
  atualizar();if(!pagina||pagina.hidden)return;
  pagina.textContent='';previas=[];
  var w=cria('div',null,pagina,'lj'),topo=cria('div',null,w,'lj-topo');
  botaoEm('← Voltar ao café',topo,fechar);cria('h2',aba==='loja'?'Loja RIP':'Inventário',topo);cria('span','🪙 '+saldo()+' coins',topo,'lj-saldo');
  var meusItens=ITENS.filter(function(i){return possui(i[0])});
  var abas=cria('div',null,w,'lj-abas');
  [['loja','🛒 Loja'],['inv','🎒 Inventário ('+meusItens.length+')']].forEach(function(a){botaoEm(a[1],abas,function(){aba=a[0];desenhar()},aba===a[0]?'on':'')});
  var fs=cria('div',null,w,'lj-filtros');
  FILTROS.forEach(function(x){botaoEm(x[1],fs,function(){filtro=x[0];desenhar()},filtro===x[0]?'on':'')});
  var g=cria('div',null,w,'lj-grade');
  var l=(aba==='inv'?meusItens:ITENS.filter(function(i){var d=dias(i);return d===null||d>0||possui(i[0])})).filter(function(i){return !filtro||i[1]===filtro});
  l.sort(function(a,b){return (b[1]==='tema')-(a[1]==='tema')}).forEach(function(i){cartaoItem(i,g)});
  if(!l.length)cria('p',aba==='inv'?'Nada aqui ainda. Abra a aba Loja e resgate seu primeiro item.':'Nenhum item nesta categoria.',g);
  mover();
}
function abrir(){
  if(!pagina){pagina=cria('div',null,document.body);pagina.id='lojaPagina';pagina.setAttribute('role','dialog');pagina.setAttribute('aria-label','Loja RIP');pagina.hidden=true;
    addEventListener('keydown',function(e){if(e.key==='Escape')fechar()})}
  var antiga=$('shopModal');if(antiga){antiga.classList.remove('shown');antiga.hidden=true}
  pagina.hidden=false;desenhar();
}
function fechar(){if(pagina&&!pagina.hidden){pagina.hidden=true;fx=FX[usando.cursor]||null;mover()}}
function avisar(){window.dispatchEvent(new Event('ripusando'))}
window.ripLoja={abrir:abrir,itens:ITENS,usando:function(){return usando}};

// volume redesenhado e um só botão de idioma (o do canto superior)
function arrumarTela(){
  var st=document.createElement('style');
  st.textContent='#langBtn{display:none!important}'
  +'#audioControl{gap:12px;padding:8px 10px!important;border-radius:999px!important;background:rgba(12,8,22,.92)!important;border:1px solid transparent!important;border-color:var(--line)!important;box-shadow:0 10px 30px #000a,0 0 18px var(--line);backdrop-filter:blur(10px)}'
  +'#audioControl #btnAudio{width:40px;height:40px;flex:none;border-radius:50%!important;background:var(--ac)!important;display:grid;place-items:center;font-size:1.15rem;padding:0;animation:none!important}'
  +'#audioControl input{-webkit-appearance:none;appearance:none;width:120px;height:6px;border-radius:9px;background:linear-gradient(90deg,var(--ac) var(--vol,30%),#ffffff26 var(--vol,30%));cursor:pointer;margin:0;padding:0;border:0}'
  +'#audioControl input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #ffffff30}'
  +'#audioControl input::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:#fff}'
  +'#audioControl #btnAudioMute{font-size:.75rem!important;font-weight:700;color:#fff!important;background:#ffffff14!important;border:1px solid #ffffff26!important;border-radius:999px!important;padding:9px 14px!important;animation:none!important}'
  +'#audioControl #btnAudioMute[aria-pressed=true]{background:#e5384f!important}';
  document.head.appendChild(st);
  var v=$('volMusic');if(v){var pintarVol=function(){v.style.setProperty('--vol',v.value*100+'%')};v.addEventListener('input',pintarVol);pintarVol()}
  var topo=$('btnLang'),site=$('langBtn');if(!topo||!site)return;
  function rotulo(){var t=site.textContent,l=t.indexOf('EN')>=0?'en':'pt';topo.textContent=t;try{localStorage.setItem('rip_lang',l)}catch(e){}
    document.querySelectorAll('[data-pt][data-en]').forEach(function(x){x.textContent=x.getAttribute('data-'+l)})}
  window.addEventListener('click',function(e){if(!topo.contains(e.target))return;e.stopPropagation();site.click();rotulo()},true);
  setTimeout(rotulo,600);
}
function iniciar(){
  arrumarTela();
  var n=$('coinCountNum');if(n){var s=document.createElement('span');s.id='lojaTitulo';n.parentNode.appendChild(s)}
  var barra=document.querySelector('.right-controls');
  function botao(t,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;if(barra)barra.appendChild(b);return b}
  botao('🛒 Loja',abrir);
  var leve=ler('rip_leve',false),bl=botao('⚡ Leve',function(){leve=!leve;gravar('rip_leve',leve);modo()});
  function modo(){document.body.classList.toggle('leve',leve);bl.setAttribute('aria-pressed',leve);mover();animar()}
  estiloLoja();modo();
  // bônus diário: 50 + 10 por dia seguido (máximo 110)
  var hoje=new Date().toDateString(),ontem=new Date(Date.now()-864e5).toDateString(),r=ler('rip_diario',{});
  if(r.dia!==hoje&&!ler('rip_session',null)){
    var seq=r.dia===ontem?r.seq+1:1,ganho=50+10*Math.min(seq-1,6);
    gravar('rip_diario',{dia:hoje,seq:seq});gravar('rip_coins',saldo()+ganho);
    setTimeout(function(){aviso('🎁 +'+ganho+' RIP Coins · '+seq+' dia(s) seguido(s)')},3000);
  }
  efeitos();atualizar();aplicar(usando);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
