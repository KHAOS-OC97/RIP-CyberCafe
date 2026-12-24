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
function item(id){return ITENS.filter(function(i){return i[0]===id})[0]}
function dias(i){return i[6]?Math.ceil((new Date(i[6]+'T23:59:59')-Date.now())/864e5):null}

function cursor(c){var s="<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><path d='M4 3V25L10 20L14 29L19 27L15 18H24Z' fill='#07131a' stroke='"+c+"' stroke-width='2.5'/></svg>";return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'") 4 3'}
function aplicar(u){
  var css='',v=function(t){var i=item(u[t]);return i&&i[5]};
  if(v('cursor'))css+='html,body,button,a,[role=button]{cursor:'+cursor(v('cursor'))+',auto!important}';
  if(v('tema'))css+=':root,:root[data-theme]{--ac:'+v('tema')+'!important;--line:'+v('tema')+'55!important}';
  if(v('moldura'))css+='main img,.game-choice,.game-hub{box-shadow:0 0 22px '+v('moldura')+'!important;border-color:'+v('moldura')+'!important}';
  var st=$('lojaEstilo');if(!st){st=document.createElement('style');st.id='lojaEstilo';document.head.appendChild(st)}
  st.textContent=css;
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
    if(d!==null)c.style.borderColor='#ffd166';
    c.innerHTML='<span class="shop-item-icon">'+i[3]+'</span><h4>'+i[2]+'</h4><p>'+NOMES[i[1]]+(d!==null?'<br><b style="color:#ffd166">LIMITADO'+(d>0?': '+d+' dia(s)':'')+'</b>':'')+'</p><span class="shop-item-price">'+(tem?'Seu':i[4]+' coins')+'</span><button data-a="usar">'+(on?'Remover':tem?'Equipar':'Comprar')+'</button>'+(tem?'':'<button data-a="provar" style="margin-top:6px">Provar 8s</button>');
    c.onclick=function(e){
      var a=e.target.getAttribute('data-a');if(!a)return;
      if(a==='provar'){var p={};for(var k in usando)p[k]=usando[k];p[i[1]]=i[0];aplicar(p);fechar();aviso('👀 Provando '+i[2]);setTimeout(function(){aplicar(usando)},8000);return}
      if(!tem){
        if(saldo()<i[4])return aviso('Faltam '+(i[4]-saldo())+' coins');
        if(window.ripCarteira){window.ripCarteira.comprar(i[0]).then(function(){usando[i[1]]=i[0];gravar('rip_loja_usando',usando);aplicar(usando);desenhar()},function(){});return}
        gravar('rip_coins',saldo()-i[4]);meus.push(i[0]);gravar('rip_loja_meus',meus);
      }
      if(on)delete usando[i[1]];else usando[i[1]]=i[0];
      gravar('rip_loja_usando',usando);aplicar(usando);desenhar();
    };
    g.appendChild(c);
  });
}
function abrir(){var m=$('shopModal');if(!m)return;m.hidden=false;m.classList.add('shown');desenhar()}
function fechar(){var m=$('shopModal');if(m){m.classList.remove('shown');m.hidden=true}}
window.ripLoja={abrir:abrir};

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
  atualizar();aplicar(usando);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
