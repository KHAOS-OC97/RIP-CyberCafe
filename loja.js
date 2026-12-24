/* RIP Cyber Café: loja de cosméticos, bônus diário e modo leve */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function ler(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}}
function gravar(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function saldo(){var w=window.ripCarteira;return w?w.saldo:+ler('rip_coins',0)||0}
function possui(i){var w=window.ripCarteira;return w?w.tem(i):meus.indexOf(i)>=0}
window.addEventListener('ripcarteira',function(){atualizar();var m=document.getElementById('shopModal');if(m&&!m.hidden)desenhar()});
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
  if(v('tema'))css+=':root,:root[data-theme]{--ac:'+v('tema')+'!important;--line:'+v('tema')+'55!important}';
  if(v('moldura'))css+='main img,.game-choice,.game-hub{box-shadow:0 0 22px '+v('moldura')+'!important;animation:ripAura 2.5s ease-in-out infinite;border-color:'+v('moldura')+'!important}';
  var st=$('lojaEstilo');if(!st){st=document.createElement('style');st.id='lojaEstilo';document.head.appendChild(st)}
  st.textContent=css;
  fx=FX[u.cursor]||null;animar();
  if(window.ripMoeda)window.ripMoeda.color.set(v('moeda')||'#9fb8c8');
  var t=$('lojaTitulo');if(t)t.textContent=v('titulo')?' · '+v('titulo'):'';
}
function atualizar(){['coinCountNum','shopBalance'].forEach(function(i){if($(i))$(i).textContent=saldo()})}

function desenhar(){
  var g=$('shopGrid');if(!g)return;g.textContent='';atualizar();
  ITENS.forEach(function(i){
    var tem=possui(i[0]),d=dias(i);
    if(d!==null&&d<=0&&!tem)return; // limitado encerrado
    var on=usando[i[1]]===i[0],c=document.createElement('div');c.className='shop-item';
    var rar=i[4]>=300?['Lendário','#ffb300']:i[4]>=180?['Épico','#c56bff']:['Raro','#38d6ff'];
    c.style.setProperty('--cor',rar[1]);c.style.borderColor=rar[1];
    if(FX[i[0]]){c.onpointerenter=function(){fx=FX[i[0]];animar()};c.onpointerleave=function(){fx=FX[usando.cursor]||null}}
    c.innerHTML='<span class="shop-item-icon">'+i[3]+'</span><h4>'+i[2]+'</h4><p><b style="color:'+rar[1]+'">'+rar[0]+'</b><br>'+NOMES[i[1]]+(d!==null?'<br><b style="color:#ffd166">LIMITADO'+(d>0?': '+d+' dia(s)':'')+'</b>':'')+'</p><span class="shop-item-price">'+(tem?'Seu':i[4]+' coins')+'</span><button data-a="usar">'+(on?'Remover':tem?'Equipar':'Comprar')+'</button>'+(tem?'':'<button data-a="provar" style="margin-top:6px">Provar 8s</button>');
    c.onclick=function(e){
      var a=e.target.getAttribute('data-a');if(!a)return;
      if(a==='provar'){var p={};for(var k in usando)p[k]=usando[k];p[i[1]]=i[0];aplicar(p);fechar();aviso('👀 Provando '+i[2]);setTimeout(function(){aplicar(usando)},8000);return}
      if(!tem){
        if(saldo()<i[4])return aviso('Faltam '+(i[4]-saldo())+' coins');
        if(window.ripCarteira){window.ripCarteira.comprar(i[0]).then(function(){usando[i[1]]=i[0];gravar('rip_loja_usando',usando);aplicar(usando);avisar();desenhar()},function(){});return}
        gravar('rip_coins',saldo()-i[4]);meus.push(i[0]);gravar('rip_loja_meus',meus);
      }
      if(on)delete usando[i[1]];else usando[i[1]]=i[0];
      gravar('rip_loja_usando',usando);aplicar(usando);avisar();desenhar();
    };
    g.appendChild(c);
  });
}
function abrir(){var m=$('shopModal');if(!m)return;m.hidden=false;m.classList.add('shown');desenhar()}
function fechar(){var m=$('shopModal');if(m){m.classList.remove('shown');m.hidden=true}}
function avisar(){window.dispatchEvent(new Event('ripusando'))}
window.ripLoja={abrir:abrir,itens:ITENS,usando:function(){return usando}};

function iniciar(){
  var n=$('coinCountNum');if(n){var s=document.createElement('span');s.id='lojaTitulo';n.parentNode.appendChild(s)}
  if($('shopClose'))$('shopClose').onclick=fechar;
  var barra=document.querySelector('.right-controls');
  function botao(t,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;if(barra)barra.appendChild(b);return b}
  botao('🛒 Loja',abrir);
  var leve=ler('rip_leve',false),bl=botao('⚡ Leve',function(){leve=!leve;gravar('rip_leve',leve);modo()});
  function modo(){document.body.classList.toggle('leve',leve);bl.setAttribute('aria-pressed',leve)}
  modo();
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
