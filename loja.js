(function(){
var CH='tshirteria-carrinho',MAX=10;
function ler(){try{var v=JSON.parse(localStorage.getItem(CH)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}}
function gravar(l){try{localStorage.setItem(CH,JSON.stringify(l))}catch(e){}contar()}
function real(c){return (c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function norm(s){return String(s||'').normalize('NFD').replace(/[^a-zA-Z0-9 ]/g,'').toLowerCase()}
function contar(){var n=ler().reduce(function(s,i){return s+(i.q||0)},0);document.querySelectorAll('[data-qtd-carrinho]').forEach(function(e){e.textContent=n;e.hidden=!n})}
function zap(num,msg){var n=String(num||'');if(!(n.indexOf('55')===0&&n.length>=12))n='55'+n;return 'https://wa.me/'+n+'?text='+encodeURIComponent(msg)}
contar();

var faixa=document.querySelector('.faixa-aviso');
if(faixa){var idf='tshirteria-aviso:'+faixa.dataset.id;try{if(sessionStorage.getItem(idf))faixa.hidden=true}catch(e){}
faixa.querySelector('button').onclick=function(){faixa.hidden=true;try{sessionStorage.setItem(idf,'1')}catch(e){}}}

var bm=document.getElementById('abrir-menu'),menu=document.getElementById('menu');
if(bm&&menu)bm.onclick=function(){bm.setAttribute('aria-expanded',menu.classList.toggle('aberto'))};

var busca=document.getElementById('busca');
if(busca)busca.oninput=function(){var t=norm(busca.value),n=0;document.querySelectorAll('.grade .cartao').forEach(function(c){var ok=norm(c.dataset.nome).indexOf(t)>=0;c.hidden=!ok;if(ok)n++});
var sr=document.getElementById('sem-resultado');if(sr)sr.hidden=n>0};

// ---------- página do produto ----------
var el=document.querySelector('[data-produto]');
if(el){var d=JSON.parse(el.dataset.produto),preco=document.getElementById('preco'),resumo=document.getElementById('resumo'),qtd=document.getElementById('qtd');
function lido(n){var i=el.querySelector('input[name='+n+']:checked');return i?i.value:''}
function escolhida(){var cor=lido('cor'),tam=lido('tamanho');if((d.cores&&!cor)||(d.tamanhos&&!tam))return null;
return d.variacoes.filter(function(v){return v.d&&v.c===cor&&v.t===tam})[0]||null}
function atualizar(){var cor=lido('cor'),tam=lido('tamanho');
var ok=d.variacoes.filter(function(v){return v.d&&(!cor||v.c===cor)&&(!tam||v.t===tam)});
['cor','tamanho'].forEach(function(n){var outro=n==='cor'?tam:cor;el.querySelectorAll('input[name='+n+']').forEach(function(i){
var existe=d.variacoes.some(function(v){return v.d&&(n==='cor'?v.c:v.t)===i.value&&(!outro||(n==='cor'?v.t:v.c)===outro)});
i.disabled=!existe;i.parentNode.className=existe?'':'indisponivel';if(!existe&&i.checked)i.checked=false})});
if(ok.length&&preco){var ps=ok.map(function(v){return v.p}),min=Math.min.apply(null,ps);preco.textContent=(min!==Math.max.apply(null,ps)?'a partir de ':'')+real(min)}
if(resumo&&(cor||tam))resumo.textContent='Escolhido: '+[cor,tam].filter(Boolean).join(', ')+'.'}
function adicionar(){var v=escolhida();if(!v){if(resumo)resumo.textContent='Escolha '+[d.cores?'a cor':'',d.tamanhos?'o tamanho':''].filter(Boolean).join(' e ')+' antes de comprar.';return false}
var q=Math.max(1,Math.min(MAX,parseInt(qtd&&qtd.value,10)||1)),l=ler(),k=d.pg+'|'+v.c+'|'+v.t,achou=false;
l.forEach(function(i){if(i.k===k){i.q=Math.min(MAX,i.q+q);achou=true}});if(!achou)l.push({k:k,pg:d.pg,c:v.c,t:v.t,q:q});gravar(l);return true}
el.addEventListener('change',atualizar);atualizar();
var ba=document.getElementById('adicionar'),bc=document.getElementById('comprar');
if(ba)ba.onclick=function(){if(adicionar()&&resumo)resumo.innerHTML='Adicionado ao carrinho. <a href="../carrinho.html">Ver carrinho</a>'};
if(bc)bc.onclick=function(){if(adicionar())location.href='../carrinho.html'}}

// ---------- carrinho ----------
var cx=document.querySelector('[data-carrinho]');
if(cx){var cat=JSON.parse(cx.dataset.carrinho),form=document.getElementById('fechar'),NL=String.fromCharCode(10);
function linhas(){return ler().map(function(i){var p=cat.produtos[i.pg],v=p&&p.v.filter(function(x){return x.c===i.c&&x.t===i.t})[0];
return {i:i,p:p,v:v,ok:!!(p&&v&&v.d),nome:p?p.n:'Produto que saiu do site',opc:[i.c,i.t].filter(Boolean).join(', ')}})}
function frete(sub){if(form.entrega.value!=='entrega')return 0;if(cat.taxa===null)return null;return cat.gratis&&sub>=cat.gratis?0:cat.taxa}
function desenhar(){var ls=linhas(),sub=0;
document.getElementById('vazio').hidden=ls.length>0;document.getElementById('cheio').hidden=!ls.length;
document.getElementById('itens').innerHTML=ls.map(function(l){if(l.ok)sub+=l.v.p*l.i.q;
return '<li>'+(l.p&&l.p.f?'<img src="fotos/'+esc(l.p.f)+'" alt="" width="76" height="95">':'<span class="foto"></span>')+
'<div><b>'+esc(l.nome)+'</b>'+(l.opc?'<br><small class="suave">'+esc(l.opc)+'</small>':'')+
(l.ok?'<br><span class="qtd"><button type="button" data-k="'+esc(l.i.k)+'" data-d="-1" aria-label="Diminuir">−</button><output>'+l.i.q+'</output><button type="button" data-k="'+esc(l.i.k)+'" data-d="1" aria-label="Aumentar">+</button></span>':'<br><span class="fora">Indisponível no momento</span>')+
'<br><button type="button" class="link" data-k="'+esc(l.i.k)+'" data-d="0">remover</button></div>'+
'<b class="preco">'+(l.ok?real(l.v.p*l.i.q):'')+'</b></li>'}).join('');
var f=frete(sub);document.getElementById('endereco').hidden=form.entrega.value!=='entrega';
form.rua.required=form.bairro.required=form.entrega.value==='entrega';
document.getElementById('subtotal').textContent=real(sub);
document.getElementById('frete').textContent=form.entrega.value!=='entrega'?'retirada na loja':f===null?'a combinar':f===0?'grátis':real(f);
document.getElementById('total').textContent=real(sub+(f||0))+(f===null?' + entrega':'');return {ls:ls,sub:sub,f:f}}
document.getElementById('itens').onclick=function(ev){var b=ev.target.closest('[data-k]');if(!b)return;var dlt=Number(b.dataset.d);
gravar(ler().map(function(i){if(i.k===b.dataset.k)i.q=dlt?Math.min(MAX,i.q+dlt):0;return i}).filter(function(i){return i.q>0}));desenhar()};
form.onchange=desenhar;
document.getElementById('esvaziar').onclick=function(){gravar([]);desenhar()};
form.onsubmit=function(ev){ev.preventDefault();var r=desenhar(),bons=r.ls.filter(function(l){return l.ok});if(!bons.length||!cat.zap)return;
var ent=form.entrega.value==='entrega',t=['Olá! Quero fazer este pedido pelo site:',''];
bons.forEach(function(l){t.push('• '+l.i.q+'x '+l.nome+(l.opc?' ('+l.opc+')':'')+' - '+real(l.v.p*l.i.q))});
t.push('','Produtos: '+real(r.sub),'Entrega: '+(ent?'entrega em Jardim'+(r.f===null?' (taxa a combinar)':r.f===0?' (grátis)':' ('+real(r.f)+')'):'retirada na loja'),
'Total: '+real(r.sub+(r.f||0))+(r.f===null?' + entrega':''),'','Nome: '+form.nome.value.trim());
if(ent)t.push('Endereço: '+form.rua.value.trim()+', '+form.bairro.value.trim()+(form.referencia.value.trim()?' ('+form.referencia.value.trim()+')':''));
t.push('Pagamento: '+form.pagamento.value);if(form.obs.value.trim())t.push('Observação: '+form.obs.value.trim());
location.href=zap(cat.zap,t.join(NL))};
desenhar()}
})();
