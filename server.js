const http = require('http');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000;

const P = {
  leve: {
    v: ["Qual foi a maior mentira que você já contou?","Qual é o seu maior medo bobo?","Qual foi seu maior mico em público?","Quem daqui você levaria para uma ilha deserta e por quê?","Qual música você adora mas tem vergonha de admitir?","Qual foi a última coisa que você pesquisou no celular?","Já fingiu estar doente para faltar a algum compromisso? Conte.","Qual apelido você mais odeia?","Qual é o seu hábito mais estranho?","Qual foi o pior presente que você já ganhou?","Que talento inútil você tem?","Qual a coisa mais estranha que você já comeu?"],
    d: ["Imite um animal até alguém adivinhar qual é.","Fale com um sotaque diferente até a sua próxima vez.","Dê 10 pulinhos cantando o refrão de uma música.","Faça uma dancinha de 15 segundos, sem música.","Conte uma piada. Se ninguém rir, conte outra.","Diga o alfabeto de trás para frente até onde conseguir.","Faça uma careta e segure por 20 segundos.","Imite alguém do grupo até adivinharem quem é.","Fale só rimando por 1 minuto.","Equilibre um objeto na cabeça por 15 segundos.","Faça uma propaganda de um objeto qualquer ao seu redor.","Narre o que a pessoa ao seu lado está fazendo, como um locutor de futebol."]
  },
  ousado: {
    v: ["Quem do grupo ficaria famoso mais rápido?","Qual foi a maior vergonha que você passou por causa de uma paixão?","Já mandou mensagem para a pessoa errada? O que dizia?","Conte um segredinho que ninguém aqui sabe.","Com quem daqui você faria uma viagem longa de carro? E com quem não?","Qual foi a maior mentira que você contou para impressionar alguém?","Já espiou o celular de alguém? Conte.","Do que você mais se arrepende até hoje?","Qual foi o seu crush mais constrangedor?","O que você faria se ficasse invisível por um dia?","Qual a primeira impressão que você teve de cada pessoa daqui?","Qual a coisa mais corajosa que você já fez?"],
    d: ["Deixe o grupo escolher uma música e dance por 30 segundos.","Diga uma qualidade e um defeito de cada pessoa do grupo.","Fale um trava-língua 3 vezes seguidas, bem rápido.","Faça um discurso de 30 segundos como candidato a líder do grupo.","Faça uma declaração de amor dramática para um objeto.","Mande agora uma mensagem carinhosa para alguém da sua família.","Fique 1 minuto sem rir enquanto o grupo tenta te fazer rir.","Dê um apelido carinhoso a cada pessoa e use até o fim do jogo.","Faça 10 agachamentos agora.","Fale 1 minuto sobre um assunto escolhido pelo grupo.","Faça um desfile de moda pela sala.","Cante um trecho de uma música com a maior emoção possível."]
  }
};

const rooms = new Map();
const MAX = 8;
let nextId = 1;

function draw(room, type) {
  const k = room.level + type;
  if (!room.decks[k] || !room.decks[k].length) {
    const a = P[room.level][type].slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    room.decks[k] = a;
  }
  return room.decks[k].pop();
}

function broadcast(room) {
  const base = {
    t: 'state', code: room.code, phase: room.phase, level: room.level,
    type: room.type, text: room.text, turnId: room.turnId, hostId: room.hostId,
    players: room.players.map(p => ({ id: p.id, name: p.name }))
  };
  for (const p of room.players) {
    if (p.ws.readyState === 1) p.ws.send(JSON.stringify({ ...base, you: p.id }));
  }
}

function nextTurn(room) {
  const i = room.players.findIndex(p => p.id === room.turnId);
  room.turnId = room.players[(i + 1) % room.players.length].id;
}

function leave(ws) {
  const room = ws.room; if (!room) return;
  const idx = room.players.findIndex(p => p.id === ws.pid);
  if (idx < 0) return;
  const wasTurn = room.turnId === ws.pid;
  room.players.splice(idx, 1);
  ws.room = null;
  if (!room.players.length) { rooms.delete(room.code); return; }
  if (room.hostId === ws.pid) room.hostId = room.players[0].id;
  if (room.phase !== 'lobby') {
    if (room.players.length < 2) { room.phase = 'lobby'; room.type = null; room.text = ''; }
    else if (wasTurn) {
      room.turnId = room.players[idx % room.players.length].id;
      room.phase = 'pick'; room.type = null; room.text = '';
    }
  }
  broadcast(room);
}

function handle(ws, m) {
  if (m.t === 'join') {
    if (ws.room) return;
    const name = String(m.name || '').trim().slice(0, 20);
    const code = String(m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
    if (!name || !code) return ws.send(JSON.stringify({ t: 'error', msg: 'Digite seu nome e o código da sala.' }));
    let room = rooms.get(code);
    if (!room) { room = { code, players: [], phase: 'lobby', level: 'leve', type: null, text: '', turnId: null, hostId: null, decks: {} }; rooms.set(code, room); }
    if (room.players.length >= MAX) return ws.send(JSON.stringify({ t: 'error', msg: 'Sala cheia (máximo de 8 jogadores).' }));
    ws.pid = 'p' + nextId++;
    room.players.push({ id: ws.pid, name, ws });
    if (!room.hostId) room.hostId = ws.pid;
    if (!room.turnId) room.turnId = ws.pid;
    ws.room = room;
    return broadcast(room);
  }
  const room = ws.room; if (!room) return;
  const myTurn = room.turnId === ws.pid;
  if (m.t === 'level' && (m.level === 'leve' || m.level === 'ousado')) {
    if ((room.phase === 'lobby' && room.hostId === ws.pid) || (room.phase === 'pick' && myTurn)) { room.level = m.level; broadcast(room); }
  } else if (m.t === 'start') {
    if (room.phase === 'lobby' && room.hostId === ws.pid && room.players.length >= 2) {
      room.phase = 'pick'; room.turnId = room.players[0].id; room.type = null; room.text = ''; broadcast(room);
    }
  } else if (m.t === 'pick') {
    if (room.phase === 'pick' && myTurn && (m.type === 'v' || m.type === 'd')) {
      room.type = m.type; room.text = draw(room, m.type); room.phase = 'show'; broadcast(room);
    }
  } else if (m.t === 'swap') {
    if (room.phase === 'show' && myTurn) { room.text = draw(room, room.type); broadcast(room); }
  } else if (m.t === 'done') {
    if (room.phase === 'show' && myTurn) { nextTurn(room); room.phase = 'pick'; room.type = null; room.text = ''; broadcast(room); }
  }
}

const PAGE = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Verdade ou Desafio</title>
<style>
:root{--bg1:#fff3e0;--bg2:#fde4f0;--card:#ffffffcc;--tx:#2a1a3a;--mut:#6b5a7a;--v:#2f7df6;--d:#e8384f;--ok:#22a06b;--bd:#2a1a3a22;
box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
:root:not([data-theme="light"]){color-scheme:light dark}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg1:#1d1233;--bg2:#3a1237;--card:#ffffff14;--tx:#f6eefc;--mut:#b9a8cc;--bd:#ffffff2a}}
:root[data-theme="dark"]{--bg1:#1d1233;--bg2:#3a1237;--card:#ffffff14;--tx:#f6eefc;--mut:#b9a8cc;--bd:#ffffff2a;color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tx);background:linear-gradient(160deg,var(--bg1),var(--bg2)) fixed;min-height:100vh}
main{max-width:520px;margin:0 auto;padding:18px 16px 40px;display:flex;flex-direction:column;gap:14px}
h1{font-size:30px;margin:6px 0 0;text-align:center;letter-spacing:-.5px}
h1 span.v{color:var(--v)}h1 span.d{color:var(--d)}
p.sub{margin:0;text-align:center;color:var(--mut)}
.card{background:var(--card);border:1px solid var(--bd);border-radius:20px;padding:16px;backdrop-filter:blur(6px)}
button{font:inherit;font-weight:700;border:0;border-radius:16px;padding:14px 16px;color:#fff;background:var(--v);cursor:pointer;width:100%}
button.d{background:var(--d)}button.ok{background:var(--ok)}
button.g{background:transparent;color:var(--tx);border:1px solid var(--bd)}
button:disabled{opacity:.5;cursor:default}
input{font:inherit;width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--bd);background:var(--card);color:var(--tx)}
.row{display:flex;gap:10px}.row>*{flex:1}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{padding:8px 12px;border-radius:999px;border:1px solid var(--bd);font-weight:600;font-size:14px}
.chip.on{background:var(--tx);color:var(--bg1)}
.who{text-align:center;font-size:15px;color:var(--mut)}
.who b{display:block;font-size:30px;color:var(--tx);margin-top:2px;word-break:break-word}
.big{font-size:23px;font-weight:700;line-height:1.3;text-align:center;padding:10px 4px;word-break:break-word}
.tag{display:inline-block;padding:4px 12px;border-radius:999px;color:#fff;font-weight:800;font-size:13px;letter-spacing:.5px}
.small{font-size:13px;color:var(--mut);text-align:center}
.lvl{display:flex;gap:8px;justify-content:center}
.lvl button{width:auto;padding:8px 14px;font-size:14px}
</style>
</head>
<body>
<main id="app"></main>
<script>
(function(){
var app=document.getElementById('app');
function h(t,a){var e=document.createElement(t);a=a||{};for(var k in a){if(k==='class')e.className=a[k];else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),a[k]);else if(k==='disabled')e.disabled=a[k];else e.setAttribute(k,a[k]);}
 (function add(l){for(var i=0;i<l.length;i++){var c=l[i];if(c==null)continue;if(Array.isArray(c)){add(c);continue;}e.appendChild(typeof c==='string'?document.createTextNode(c):c);}})([].slice.call(arguments,2));return e;}
var ws=null,S=null,myName='',code='',msg='',joined=false;
try{myName=localStorage.getItem('vod_name')||'';code=localStorage.getItem('vod_code')||'';}catch(e){}
function connect(){
 msg='';
 try{localStorage.setItem('vod_name',myName);localStorage.setItem('vod_code',code);}catch(e){}
 if(!myName.trim()||!code.trim()){msg='Digite seu nome e um código de sala.';render();return;}
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
 ws.onopen=function(){ws.send(JSON.stringify({t:'join',name:myName,code:code}));};
 ws.onmessage=function(ev){var m;try{m=JSON.parse(ev.data);}catch(e){return;}
  if(m.t==='state'){S=m;joined=true;}else if(m.t==='error'){msg=String(m.msg||'Erro.');}
  render();};
 ws.onclose=function(){if(joined){msg='Conexão perdida.';}else if(!msg){msg='Não foi possível conectar ao servidor.';}S=null;joined=false;render();};
}
function send(o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));}
function me(){return S&&S.you;}
function cur(){return S&&S.players.find(function(p){return p.id===S.turnId;});}
function mine(){return S&&S.turnId===S.you;}
function isHost(){return S&&S.hostId===S.you;}
function lvlBar(can){return h('div',{class:'lvl'},['leve','ousado'].map(function(l){return h('button',{class:S.level===l?'':'g',disabled:!can,onclick:function(){send({t:'level',level:l});}},l==='leve'?'😇 Leve':'😈 Ousado');}));}
function leave(){if(ws){ws.onclose=null;ws.close();}ws=null;S=null;joined=false;msg='';render();}
function render(){app.textContent='';var A=function(x){app.appendChild(x);};
 A(h('h1',{},h('span',{class:'v'},'Verdade'),' ou ',h('span',{class:'d'},'Desafio')));
 if(!S){
  A(h('p',{class:'sub'},'De 2 a 8 jogadores, cada um no seu celular'));
  A(h('div',{class:'card',style:'display:flex;flex-direction:column;gap:10px'},
   h('input',{value:myName,maxlength:'20',placeholder:'Seu nome',oninput:function(e){myName=e.target.value;}}),
   h('input',{value:code,maxlength:'12',placeholder:'Código da sala (ex.: pizza7)',oninput:function(e){code=e.target.value;}}),
   h('p',{class:'small'},'Todos digitam o mesmo código para entrar na mesma sala.')));
  if(msg)A(h('p',{class:'small',style:'color:var(--d)'},msg));
  A(h('button',{class:'ok',onclick:connect},'Entrar na sala'));
  return;
 }
 var ps=S.players;
 if(S.phase==='lobby'){
  A(h('div',{class:'card'},h('p',{class:'sub'},'Sala: '+S.code),
   h('div',{class:'chips',style:'margin-top:10px;justify-content:center'},ps.map(function(p){return h('span',{class:'chip on'},p.name+(p.id===S.you?' (você)':'')+(p.id===S.hostId?' ★':''));})),
   h('p',{class:'small'},ps.length+' de 8 jogadores · compartilhe o código com os amigos')));
  A(lvlBar(isHost()));
  A(h('button',{class:'ok',disabled:!isHost()||ps.length<2,onclick:function(){send({t:'start'});}},!isHost()?'Aguardando o anfitrião (★) começar…':ps.length<2?'Aguardando mais jogadores…':'Começar'));
 }else{
  var c=cur();if(!c)return;
  A(h('div',{class:'who'},'Vez de',h('b',{},c.name+(mine()?' (você)':''))));
  if(S.phase==='pick'){
   A(lvlBar(mine()));
   if(mine())A(h('div',{class:'row'},h('button',{onclick:function(){send({t:'pick',type:'v'});}},'🗣️ Verdade'),h('button',{class:'d',onclick:function(){send({t:'pick',type:'d'});}},'🔥 Desafio')));
   else A(h('div',{class:'card'},h('p',{class:'sub'},'Aguardando '+c.name+' escolher…')));
  }else{
   A(h('div',{class:'card',style:'text-align:center'},h('span',{class:'tag',style:'background:var(--'+(S.type==='v'?'v':'d')+')'},S.type==='v'?'VERDADE':'DESAFIO'),h('div',{class:'big'},S.text)));
   if(mine())A(h('div',{class:'row'},h('button',{class:'g',onclick:function(){send({t:'swap'});}},'↻ Trocar'),h('button',{class:'ok',onclick:function(){send({t:'done'});}},'✓ Feito')));
   else A(h('p',{class:'small'},'Aguardando '+c.name+' cumprir…'));
  }
  A(h('div',{class:'chips',style:'justify-content:center'},ps.map(function(p){return h('span',{class:'chip'+(p.id===c.id?' on':'')},p.name);})));
  A(h('p',{class:'small'},'Combinado: ninguém é obrigado a fazer o que não quiser. Use “Trocar” à vontade.'));
 }
 A(h('button',{class:'g',onclick:leave},'Sair da sala'));
}
render();
})();
</script>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(PAGE);
});

const wss = new WebSocketServer({ server, maxPayload: 2048 });
wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    try { const m = JSON.parse(raw.toString()); if (m && typeof m === 'object') handle(ws, m); } catch (e) {}
  });
  ws.on('close', () => leave(ws));
  ws.on('error', () => {});
});
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
}, 30000);

server.listen(PORT, () => console.log('Verdade ou Desafio rodando na porta ' + PORT));
