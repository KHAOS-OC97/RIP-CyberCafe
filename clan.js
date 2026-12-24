/* RIP Cyber Café: clã, saldo no servidor e backup. Tudo fica em /clube no Firebase */
(function(){
'use strict';
var db,id,dados={},aba='Online',modal,corpo;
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

var TELAS={
 Online:function(){
  var on=lista('online');el('p',on.length+' PC(s) ocupado(s)',corpo);
  on.forEach(function(p){el('p','🖥️ '+p._k+' · '+p.jogo,corpo)});
 },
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
    el('p','por '+x.por,d);
    var eu=x.votos&&x.votos[id];
    bt('🔥 '+Object.keys(x.votos||{}).length,d,function(){db.ref('clube/mural/'+x._k+'/votos/'+id).set(eu?null:true).catch(falha)});
    if(x.por===id||id==='khaos')bt('Apagar',d,function(){db.ref('clube/mural/'+x._k).remove().catch(falha)});
  });
 },
 Perfil:function(){
  var w=dados.wallet&&dados.wallet[id]||{},p=dados.perfil&&dados.perfil[id]||{};
  el('h4',id,corpo);el('p','🪙 '+(w.c||0)+' · '+(w.n||0)+' dia(s) no café',corpo);
  var c=[[1,'☕ Primeiro café'],[7,'🔥 Cliente fiel (7 dias)'],[30,'👑 Lenda da casa (30 dias)']].filter(function(x){return w.n>=x[0]}).map(function(x){return x[1]});
  el('p',c.join(' · ')||'Sem conquistas ainda',corpo);
  var b=campo('Sua bio',corpo,140),f=campo('Jogo favorito',corpo,40);b.value=p.bio||'';f.value=p.fav||'';
  bt('Salvar perfil',corpo,function(){db.ref('clube/perfil/'+id).set({bio:b.value,fav:f.value}).then(function(){aviso('Perfil salvo')},falha)});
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
  todos.filter(function(x){return x.s===s}).sort(function(a,b){return b.sn-a.sn}).forEach(function(x,i){el('p',(['🥇','🥈','🥉'][i]||(i+1)+'º')+' '+x._k+' · '+x.sn+' presença(s)',corpo)});
 }
};
function desenhar(){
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
  var abas=el('div',null,caixa);Object.keys(TELAS).forEach(function(n){bt(n,abas,function(){aba=n;document.activeElement.blur();desenhar()})});
  corpo=el('div',null,caixa);
  bt('👥 Clã',barra,function(){modal.hidden=false;desenhar()}).className='';
}
function ligar(u){
  if(db)['online','lfg','mural','perfil','wallet','precos'].forEach(function(n){db.ref('clube/'+n).off()});
  id=u&&u.email?u.email.replace('@rip.clan',''):null;dados={};window.ripCarteira=null;
  if(!id)return desenhar();
  db=firebase.database();
  var eu=db.ref('clube/online/'+id);
  eu.onDisconnect().remove();
  function presente(){eu.set({jogo:jogo().slice(0,40),ts:Date.now()}).catch(function(){})}
  presente();clearInterval(ligar.t);ligar.t=setInterval(presente,60000);
  ['online','lfg','mural','perfil','wallet','precos'].forEach(function(n){
    var ref=db.ref('clube/'+n);if(n==='lfg'||n==='mural')ref=ref.limitToLast(30);
    ref.on('value',function(s){
      dados[n]=s.val()||{};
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
  montar();
  var t=setInterval(function(){if(window.firebase&&firebase.apps.length){clearInterval(t);firebase.auth().onAuthStateChanged(ligar)}},500);
});
})();
