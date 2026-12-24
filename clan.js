/* RIP Cyber Café: clã, saldo no servidor e backup. Tudo fica em /clube no Firebase */
(function(){
'use strict';
var db,id,ver=null,sala={},dados={},aba='Bora jogar',modal,corpo;
function el(t,txt,pai,cls){var e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;if(pai)pai.appendChild(e);return e}
function bt(t,pai,f){var b=el('button',t,pai,'b');b.type='button';b.onclick=f;return b}
function campo(ph,pai,max){var i=el('input',null,pai);i.placeholder=ph;i.maxLength=max;i.style.cssText='display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:8px';return i}
function aviso(t){var e=document.getElementById('toast');if(e){e.textContent=t;e.hidden=false;setTimeout(function(){e.hidden=true},3000)}}
function falha(){aviso('⚠ Não salvou. Confira as regras do Firebase e a internet.')}
function dia(){return Math.floor(Date.now()/864e5)}
function jogo(){return (document.body.innerText.match(/PAINEL ATIVO\s+([^\n]+)/i)||[])[1]||'no salão'}
function lista(n){var o=dados[n]||{};return Object.keys(o).map(function(k){var v=o[k];v._k=k;return v})}

function novaCarteira(){
  var a=dados.wallet&&dados.wallet[id]||{},d=dia(),s=Math.floor(d/30),w=Math.floor(d/7);
  return {c:(a.c||0)+50,dia:d,n:(a.n||0)+1,s:s,sn:a.s===s?a.sn+1:1,w:w,wn:a.w===w?a.wn+1:1,it:a.it||'|',ult:a.ult||''};
}
function checkin(){db.ref('clube/wallet/'+id).set(novaCarteira()).then(function(){aviso('☕ Presença marcada: +50 RIP Coins')},falha)}
function comprar(item){
  var a=dados.wallet[id],preco=dados.precos&&dados.precos[item];
  if(!a||!preco){aviso('Marque presença primeiro (e importe os preços).');return Promise.reject()}
  if(a.c<preco){aviso('Faltam '+(preco-a.c)+' coins');return Promise.reject()}
  var n=Object.assign({},a,{c:a.c-preco,it:a.it+item+'|',ult:item});delete n._k;
  return db.ref('clube/wallet/'+id).set(n).catch(function(e){falha();throw e});
}

var cargos={},lat,GRUPOS=[['owner','👑 Dono','#ffc94d'],['admin','🛡️ Admin','#ff4d6d'],['moderator','🔧 Moderador','#38d6ff'],['member','🎮 Membros','#b9a7c9']];
function cargo(u){return u==='khaos'?'owner':cargos[u]==='admin'||cargos[u]==='owner'?'admin':cargos[u]==='moderator'?'moderator':'member'}
function buscarCargo(u){if(u in cargos)return;cargos[u]='';db.ref('accounts/'+u+'/role').once('value').then(function(s){cargos[u]=s.val()||'member';lateral();desenhar()},function(){})}
var contas={},aberto=window.innerWidth>=1300,botao,adm;
function todos(){var m={khaos:1};[dados.wallet,dados.perfil,sala,contas,dados.online].forEach(function(o){Object.keys(o||{}).forEach(function(k){m[k]=1})});return Object.keys(m).sort()}
function linha(u,on){
  var r=sala[u]||{},p=dados.perfil&&dados.perfil[u]||{},w=dados.wallet&&dados.wallet[u]||{},L=window.ripLoja||{itens:[]};
  var usa=u===id&&L.usando?L.usando():p.usa||{};
  function eq(t){return L.itens.filter(function(i){return i[1]===t&&usa[t]===i[0]&&(w.it||'').indexOf('|'+i[0]+'|')>=0})[0]}
  var tit=eq('titulo'),mol=eq('moldura'),tema=eq('tema'),g=GRUPOS.filter(function(x){return x[0]===cargo(u)})[0];
  var x=bt('',lat,function(){abrirPerfil(u)});x.className='pf-gente'+(on?'':' off');
  if(tema)x.style.background='linear-gradient(90deg,transparent 25%,'+tema[5]+'55)';
  var av=el('span',r.pa||'☕',x,'pf-mini'+(mol?' aura':''));av.style.background=r.pc||'#2b2d36';if(mol)av.style.setProperty('--m',mol[5]);
  if(on)el('i',null,av).style.background=r.stat==='away'||r.stat==='busy'?'#f0b232':'#23a55a';
  var t=el('span',null,x,'pf-txt'),n=el('span',null,t);
  el('b',r.nick||u,n).style.color=g[2];
  if(tit)el('em',tit[3]+' '+tit[5],n);
  if(u==='khaos')el('span',' 👑',n);
  var sub=on?(dados.online[u].jogo||'no salão'):r.pf;if(sub)el('small',sub,t);
}
function lateral(){
  if(!lat)return;
  var painel=lat.parentNode;botao.hidden=!id;painel.hidden=!id||!aberto;
  document.body.classList.toggle('pfl',!painel.hidden);
  lat.textContent='';if(!id)return;
  var on=dados.online||{},gente=todos();gente.forEach(buscarCargo);
  botao.textContent='👥 '+Object.keys(on).length;
  function grupo(nome,l,ligado){if(!l.length)return;el('h5',nome+' — '+l.length,lat);l.forEach(function(u){linha(u,ligado)})}
  GRUPOS.forEach(function(g){grupo(g[1],gente.filter(function(u){return on[u]&&cargo(u)===g[0]}),true)});
  grupo('Offline',gente.filter(function(u){return !on[u]}),false);
}
function moedasAdmin(){
  var pane=document.getElementById('admin-pane-members');if(!pane)return;
  if(!adm){adm=el('section',null,null,'card');pane.insertBefore(adm,pane.children[1]||null)}
  adm.hidden=id!=='khaos';
  if(adm.hidden||adm.contains(document.activeElement))return;
  adm.textContent='';el('h3','🪙 Moedas dos membros',adm);
  el('p','Digite a quantidade e envie. Número negativo retira.',adm,'note');
  todos().forEach(function(u){
    var d=el('div',null,adm,'pf-linha');el('b',u,d);el('span','🪙 '+((dados.wallet&&dados.wallet[u]||{}).c||0),d);
    var q=el('input',null,d);q.type='number';q.placeholder='Qtd.';q.setAttribute('aria-label','Quantidade para '+u);
    bt('Enviar',d,function(){darMoedas(u,q.value);q.value='';document.activeElement.blur()});
  });
}
function darMoedas(u,qtd){
  u=u.trim().toLowerCase();qtd=Math.trunc(+qtd);
  if(id!=='khaos'||!/^[a-z0-9_-]+$/.test(u)||!qtd)return aviso('Informe o nick e a quantidade');
  db.ref('accounts/'+u+'/nick').once('value').then(function(s){
    if(!s.exists()&&!(dados.wallet||{})[u])return aviso('Conta não encontrada: '+u);
    var ref=db.ref('clube/wallet/'+u);
    return ref.once('value').then(function(){return ref.transaction(function(w){
      w=w||{c:0,dia:0,n:0,s:0,sn:0,w:0,wn:0,it:'|',ult:''};w.c=Math.max(0,(w.c||0)+qtd);return w;
    })}).then(function(){aviso('🪙 '+(qtd>0?'+':'')+qtd+' para '+u)});
  }).catch(falha);
}
function formMoedas(u,pai){
  var d=el('div',null,pai,'pf-moedas');el('b',u?'Moedas para '+u:'Dar moedas',d);
  var n=u?null:campo('Nick de quem recebe',d,30),q=campo('Quantidade (negativa retira)',d,9);q.type='number';
  bt('Enviar moedas',d,function(){darMoedas(u||n.value,q.value)});
  return d;
}
var pop;
function abrirPerfil(u){
  if(!id||!db)return;ver=u;buscarCargo(u);
  if(!pop){pop=el('div',null,document.body);pop.id='pfPop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Perfil');pop.onclick=function(e){if(e.target===pop)pop.hidden=true}}
  modal.hidden=true;pop.hidden=false;document.activeElement.blur();desenharPop();
}
function desenharPop(){
  if(!pop||pop.hidden||!id)return;
  if(pop.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  pop.textContent='';var u=ver,c=cartao(u,pop),pe=el('div',null,c,'pf-acoes');
  if(u===id)bt('✏️ Editar perfil',pe,function(){pop.hidden=true;aba='Perfil';modal.hidden=false;desenhar()});
  if(id==='khaos')formMoedas(u,pe);
  bt('✕',c,function(){pop.hidden=true}).className='pf-x';
}
function nome(u,txt,pai){var p=el('p',txt,pai);p.style.cursor='pointer';p.title='Ver perfil';p.onclick=function(){abrirPerfil(u)}}
function estilo(){
  var s=el('style',null,document.head);
  s.textContent='#pfPainel{position:fixed;left:0;top:0;bottom:0;width:250px;box-sizing:border-box;z-index:103;overflow-y:auto;background:#121218;border-right:1px solid #2a2b35;padding:10px 8px 70px;color:#dbdee1}#pfPainel[hidden]{display:none}#pfPainel h5{margin:16px 8px 4px;font-size:.78rem;font-weight:600;color:#949ba4}#pfBotao{position:fixed;left:10px;bottom:10px;z-index:104;background:#1b1d25;color:#fff;border:1px solid #444;border-radius:20px;padding:8px 14px;cursor:pointer}@media(min-width:1300px){body.pfl{padding-left:250px!important}body.pfl #coinWrap{left:260px!important}body.pfl #coinCount{left:500px!important}}@media(min-width:1300px) and (max-width:1350px){body.pfl #coinCount{left:350px!important}}.pf-gente.off{opacity:.42}.pf-gente.off:hover{opacity:1}.pf-mini{position:relative;flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:1.15rem}.pf-mini.aura{box-shadow:0 0 0 2px var(--m),0 0 10px var(--m);animation:pfPulsa 2s ease-in-out infinite}.pf-mini i{position:absolute;right:-2px;bottom:-2px;width:10px;height:10px;border-radius:50%;border:3px solid #121218}.pf-txt{min-width:0;flex:1;display:block}.pf-txt>span{display:flex;align-items:center;gap:5px;white-space:nowrap}.pf-txt b{overflow:hidden;text-overflow:ellipsis}.pf-txt em{font-style:normal;font-size:.65rem;background:#2b2d36;border-radius:5px;padding:1px 5px}.pf-linha{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #ffffff18}.pf-linha b{flex:1;min-width:90px}.pf-linha input{width:90px;padding:6px}@keyframes pfPulsa{50%{box-shadow:0 0 0 2px var(--m),0 0 18px var(--m)}}.pf-gente{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-radius:8px;padding:5px 8px;margin:2px 0;color:#eef;cursor:pointer;font:inherit}.pf-gente:hover,.pf-gente:focus-visible{background:rgba(188,19,254,.22)}.pf-gente small{display:block;opacity:.65;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.pf-lista{max-height:45vh;overflow-y:auto;margin-top:12px}.pf-moedas{margin-top:10px;padding:10px;border:1px solid #ffc94d66;border-radius:10px}.pf-abas{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#pfPop{position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(0,0,0,.45)}#pfPop[hidden]{display:none}@media(min-width:1300px){body.pfl #pfPop{justify-content:flex-start;padding-left:262px}}#pfPop .pf{margin:0;width:340px;max-width:100%;max-height:92vh;overflow-y:auto;animation:pfEntra .18s ease-out}@keyframes pfEntra{from{opacity:0;transform:translateX(-14px)}}.pf button.pf-x{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;border:0;background:#0009;color:#fff;cursor:pointer}.pf-acoes button.b{width:100%;margin-top:8px}.pf-moedas input{color:#fff;background:#111218;border:1px solid #444;border-radius:8px}@media(prefers-reduced-motion:reduce){.pf *,.pf{animation:none!important}}.pf{position:relative;box-shadow:0 18px 50px #000c,0 0 0 1px var(--m);max-width:340px;margin:10px auto;background:#111218;border-radius:16px;overflow:hidden;text-align:left;color:#eef}.pf-capa{height:110px;background:radial-gradient(circle at 80% 20%,#ffffff40,transparent 35%),repeating-linear-gradient(115deg,transparent 0 18px,#ffffff0d 18px 36px),linear-gradient(120deg,var(--c),#1a0b2e)}.pf-av{position:relative;width:84px;height:84px;margin:-46px 0 0 14px}.pf-av i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--m),transparent,var(--m),transparent,var(--m));animation:pfGira 4s linear infinite}.pf-av span{position:absolute;inset:4px;border-radius:50%;background:#111218;display:grid;place-items:center;font-size:2.5rem}.pf-corpo{padding:8px 14px 14px}.pf h4{margin:4px 0;font-size:1.35rem}.pf-box{background:#1b1d25;border-radius:10px;padding:8px 10px;margin-top:8px}.pf-box p{margin:2px 0}.pf-selos{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.pf-selos button{width:44px;height:44px;border-radius:12px;border:1px solid #ffc94d;background:#2a2210;font-size:1.4rem;cursor:pointer}.pf-selos button.off{border-color:#333;background:#14151b;filter:grayscale(1);opacity:.45}@keyframes pfGira{to{transform:rotate(360deg)}}';
}
function cartao(u,pai){
  var w=dados.wallet&&dados.wallet[u]||{},p=dados.perfil&&dados.perfil[u]||{},r=sala[u]||{};
  var L=window.ripLoja||{itens:[]},meu=u===id,usa=meu&&L.usando?L.usando():p.usa||{};
  var tem=L.itens.filter(function(i){return (w.it||'').indexOf('|'+i[0]+'|')>=0});
  function eq(t){return tem.filter(function(i){return i[1]===t&&usa[t]===i[0]})[0]}
  var gr=GRUPOS.filter(function(g){return g[0]===cargo(u)})[0];
  var titulo=eq('titulo'),mold=eq('moldura'),tema=eq('tema');
  var c=el('div',null,pai,'pf');c.style.setProperty('--c',tema?tema[5]:r.pc||'#7a1230');c.style.setProperty('--m',mold?mold[5]:'#3a3d4a');
  el('div',null,c,'pf-capa');var av=el('div',null,c,'pf-av');el('i',null,av);el('span',r.pa||'☕',av);
  var b=el('div',null,c,'pf-corpo');el('h4',(r.nick||u)+(titulo?' '+titulo[3]:''),b);el('p',gr[1].replace('Membros','Membro'),b).style.color=gr[2];
  el('p',(dados.online&&dados.online[u]?'🟢 No café agora':'⚫ Fora do café')+(titulo?' · '+titulo[5]:''),b);
  if(r.pf)el('p','“'+r.pf+'”',b);
  if(p.bio||p.fav){var s=el('div',null,b,'pf-box');if(p.bio)el('p',p.bio,s);if(p.fav)el('p','🎮 '+p.fav,s)}
  var sel=el('div',null,b,'pf-box');el('p','Selos de título',sel);var g=el('div',null,sel,'pf-selos');
  L.itens.filter(function(i){return i[1]==='titulo'}).forEach(function(i){
    var ok=tem.indexOf(i)>=0,fim=i[6]&&new Date(i[6]+'T23:59:59')<Date.now();if(!ok&&fim)return;
    var txt=i[5]+(ok?' (resgatado)':': '+((dados.precos||{})[i[0]]||i[4])+' coins'+(i[6]?', por tempo limitado':''));
    var x=bt(i[3],g,function(){aviso(i[3]+' '+txt);if(!ok&&meu){modal.hidden=true;if(pop)pop.hidden=true;L.abrir()}});x.className=ok?'':'off';x.title=txt;x.setAttribute('aria-label',txt);
  });
  var col=el('div',null,b,'pf-box');el('p','Coleção: '+tem.length+' de '+L.itens.length,col);el('p',tem.map(function(i){return i[3]}).join(' ')||'Nada resgatado ainda',col);
  var inf=el('div',null,b,'pf-box');el('p','🪙 '+(w.c||0)+' · '+(w.n||0)+' dia(s) no café',inf);
  var q=[[1,'☕ Primeiro café'],[7,'🔥 Cliente fiel'],[30,'👑 Lenda da casa']].filter(function(x){return w.n>=x[0]}).map(function(x){return x[1]});
  el('p',q.join(' · ')||'Sem conquistas ainda',inf);
  return c;
}
var TELAS={
 'Bora jogar':function(){
  var j=campo('Jogo',corpo,40),q=campo('Quando (ex.: sábado 21h)',corpo,40),v=campo('Vagas',corpo,2);
  bt('Chamar o clã',corpo,function(){if(j.value&&q.value)db.ref('clube/lfg').push({por:id,jogo:j.value,quando:q.value,vagas:+v.value||4,ts:Date.now()}).catch(falha)});
  lista('lfg').reverse().forEach(function(x){
    var vai=Object.keys(x.vai||{}),d=el('div',null,corpo,'shop-item');
    el('p',x.jogo+' · '+x.quando+' · '+x.por,d);el('p',vai.length+'/'+x.vagas+': '+(vai.join(', ')||'ninguém ainda'),d);
    var eu=vai.indexOf(id)>=0;
    if(eu||vai.length<x.vagas)bt(eu?'Sair':'Eu vou',d,function(){db.ref('clube/lfg/'+x._k+'/vai/'+id).set(eu?null:true).catch(falha)});
    if(x.por===id)bt('Apagar',d,function(){db.ref('clube/lfg/'+x._k).remove().catch(falha)});
  });
 },
 Mural:function(){
  var t=campo('Legenda',corpo,140),u=campo('Link do clipe ou print (https://…)',corpo,300);
  bt('Publicar',corpo,function(){if(t.value&&/^https:\/\//.test(u.value))db.ref('clube/mural').push({por:id,txt:t.value,url:u.value,ts:Date.now()}).catch(falha);else aviso('Preencha a legenda e um link https')});
  lista('mural').filter(function(x){return x.url}).sort(function(a,b){return Object.keys(b.votos||{}).length-Object.keys(a.votos||{}).length}).forEach(function(x){
    var d=el('div',null,corpo,'shop-item'),a=el('a',x.txt,d);
    if(/^https:\/\//.test(x.url)){a.href=x.url;a.target='_blank';a.rel='noopener noreferrer'}
    nome(x.por,'por '+x.por,d);
    var eu=x.votos&&x.votos[id];
    bt('🔥 '+Object.keys(x.votos||{}).length,d,function(){db.ref('clube/mural/'+x._k+'/votos/'+id).set(eu?null:true).catch(falha)});
    if(x.por===id||id==='khaos')bt('Apagar',d,function(){db.ref('clube/mural/'+x._k).remove().catch(falha)});
  });
 },
 Perfil:function(){
  var p=dados.perfil&&dados.perfil[id]||{};
  cartao(id,corpo);
  var b=campo('Sua bio',corpo,140),f=campo('Jogo favorito',corpo,40);b.value=p.bio||'';f.value=p.fav||'';
  bt('Salvar perfil',corpo,function(){db.ref('clube/perfil/'+id).update({bio:b.value,fav:f.value}).then(function(){aviso('Perfil salvo')},falha)});
  el('h4','Backup do seu progresso',corpo);
  bt('Baixar backup',corpo,function(){db.ref('saves/'+id).once('value').then(function(s){var a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({id:id,save:s.val()})],{type:'application/json'}));a.download='rip-backup-'+id+'.json';a.click()},falha)});
  var arq=el('input',null,corpo);arq.type='file';arq.accept='.json';
  arq.onchange=function(){arq.files[0].text().then(function(t){var j=JSON.parse(t);if(j.id!==id||!j.save)return aviso('Backup de outra conta ou vazio');if(confirm('Substituir seu progresso por este backup?'))db.ref('saves/'+id).set(j.save).then(function(){location.reload()},falha)}).catch(function(){aviso('Arquivo inválido')})};
 },
 Temporada:function(){
  var d=dia(),s=Math.floor(d/30),w=Math.floor(d/7),todos=lista('wallet');
  var tot=todos.reduce(function(t,x){return t+(x.w===w?x.wn:0)},0),meta=30;
  el('h4','Missão da semana: '+meta+' presenças do clã',corpo);
  var pr=el('progress',null,corpo);pr.max=meta;pr.value=Math.min(tot,meta);pr.style.width='100%';
  el('p',tot+'/'+meta+(tot>=meta?' · Missão cumprida! 🏆':''),corpo);
  bt('☕ Marcar presença (+50)',corpo,checkin).disabled=(dados.wallet&&dados.wallet[id]||{}).dia===d;
  el('h4','Ranking da temporada (termina em '+((s+1)*30-d)+' dias)',corpo);
  todos.filter(function(x){return x.s===s}).sort(function(a,b){return b.sn-a.sn}).forEach(function(x,i){nome(x._k,(['🥇','🥈','🥉'][i]||(i+1)+'º')+' '+x._k+' · '+x.sn+' presença(s)',corpo)});
 }
};
function desenhar(){
  desenharPop();
  if(!modal||modal.hidden)return;
  // não apaga o que está sendo digitado
  if(corpo.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  corpo.textContent='';
  if(!id)return el('p','Entre com sua conta para ver o clã.',corpo);
  TELAS[aba]();
}
function montar(){
  var barra=document.querySelector('.right-controls');if(!barra)return;
  modal=el('div',null,document.body);modal.hidden=true;
  modal.style.cssText='position:fixed;inset:0;z-index:999;background:rgba(3,5,10,.85);overflow:auto;padding:24px';
  var caixa=el('div',null,modal,'shop-card');caixa.style.cssText='margin:auto;padding:16px';
  bt('✕ Fechar',caixa,function(){modal.hidden=true});
  var abas=el('div',null,caixa,'pf-abas');Object.keys(TELAS).forEach(function(n){bt(n,abas,function(){document.activeElement.blur();aba=n;desenhar()})});
  corpo=el('div',null,caixa);
  bt('👥 Clã',barra,function(){modal.hidden=false;desenhar()}).className='';
}
function publicarUso(){if(db&&id&&window.ripLoja)db.ref('clube/perfil/'+id+'/usa').set(window.ripLoja.usando()).catch(function(){})}
function ligar(u){
  if(window.firebase&&firebase.apps.length)db=firebase.database();
  if(pop)pop.hidden=true;
  if(db)['online','lfg','mural','perfil','wallet','precos'].forEach(function(n){db.ref('clube/'+n).off()});
  id=u&&u.email?u.email.replace('@rip.clan',''):null;dados={};cargos={};window.ripCarteira=null;
  contas={};sala={};if(db&&ligar.sala)db.ref('room').off('value',ligar.sala);
  lateral();moedasAdmin();
  if(!id)return desenhar();
  db=firebase.database();
  var eu=db.ref('clube/online/'+id);
  eu.onDisconnect().remove();
  function presente(){eu.set({jogo:jogo().slice(0,40),ts:Date.now()}).catch(function(){})}
  publicarUso();db.ref('clube/perfil/'+id+'/visto').set(Date.now()).catch(function(){});
  ligar.sala=db.ref('room').on('value',function(s){sala=s.val()||{};lateral();desenhar();moedasAdmin()},function(){});
  db.ref('accounts').once('value').then(function(s){contas=s.val()||{};lateral();moedasAdmin()},function(){});
ver=id;db.ref('room/'+id).once('value').then(function(s){sala[id]=s.val()||{}},function(){});presente();clearInterval(ligar.t);ligar.t=setInterval(presente,60000);
  ['online','lfg','mural','perfil','wallet','precos'].forEach(function(n){
    var ref=db.ref('clube/'+n);if(n==='lfg'||n==='mural')ref=ref.limitToLast(30);
    ref.on('value',function(s){
      dados[n]=s.val()||{};
      lateral();moedasAdmin();
      var w=dados.wallet&&dados.wallet[id];
      if(dados.wallet&&dados.precos&&Object.keys(dados.precos).length){
        window.ripCarteira={saldo:w?w.c:0,tem:function(i){return !!w&&w.it.indexOf('|'+i+'|')>=0},comprar:comprar};
        window.dispatchEvent(new Event('ripcarteira'));
      }
      desenhar();
    },function(){aviso('⚠ Clã indisponível: publique as regras do Firebase.')});
  });
}
window.addEventListener('load',function(){
  montar();estilo();
  var painel=el('aside',null,document.body);painel.id='pfPainel';painel.hidden=true;painel.setAttribute('aria-label','Membros');
  lat=el('div',null,painel);
  botao=el('button','👥',document.body);botao.id='pfBotao';botao.type='button';botao.hidden=true;botao.setAttribute('aria-label','Mostrar ou esconder membros');
  botao.onclick=function(){aberto=!aberto;lateral()};
  window.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop)pop.hidden=true});
  window.addEventListener('ripusando',function(){publicarUso();desenhar()});
  var t=setInterval(function(){if(window.firebase&&firebase.apps.length){clearInterval(t);firebase.auth().onAuthStateChanged(ligar)}},500);
});
})();
