const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'dados');
const FILE = path.join(DATA_DIR, 'contas.json');

// ===== PERGUNTAS E DESAFIOS (v = verdade, d = desafio). Edite aqui para adicionar mais. =====
const P = {
  leve: {
    v: ["Qual foi a maior mentira que você já contou?","Qual é o seu maior medo bobo?","Qual foi seu maior mico em público?","Quem daqui você levaria para uma ilha deserta e por quê?","Qual música você adora mas tem vergonha de admitir?","Qual foi a última coisa que você pesquisou no celular?","Já fingiu estar doente para faltar a algum compromisso? Conte.","Qual apelido você mais odeia?","Qual é o seu hábito mais estranho?","Qual foi o pior presente que você já ganhou?","Que talento inútil você tem?","Qual a coisa mais estranha que você já comeu?","Qual é o filme ou a série que você já viu mais de 3 vezes?","Qual foi a última coisa que te fez chorar de rir?","Se pudesse ter um superpoder, qual seria?","Qual é a sua maior mania na hora de comer?","Qual matéria da escola você mais odiava?","Qual é a sua lembrança de infância favorita?","Que comida você nunca comeria de novo?","Qual foi a viagem mais legal da sua vida?"],
    d: ["Imite um animal até alguém adivinhar qual é.","Fale com um sotaque diferente até a sua próxima vez.","Dê 10 pulinhos cantando o refrão de uma música.","Faça uma dancinha de 15 segundos, sem música.","Conte uma piada. Se ninguém rir, conte outra.","Diga o alfabeto de trás para frente até onde conseguir.","Faça uma careta e segure por 20 segundos.","Imite alguém do grupo até adivinharem quem é.","Fale só rimando por 1 minuto.","Equilibre um objeto na cabeça por 15 segundos.","Faça uma propaganda de um objeto qualquer ao seu redor.","Narre o que a pessoa ao seu lado está fazendo, como um locutor de futebol.","Faça uma pose de super-herói e diga o seu nome de herói.","Fale o nome de 10 frutas em 15 segundos.","Imite o seu personagem de desenho favorito.","Faça 5 elogios seguidos para a pessoa à sua esquerda.","Cante o refrão de uma música como se fosse uma ópera.","Conte uma história de 30 segundos usando 3 palavras escolhidas pelo grupo.","Faça mímica de um filme até alguém acertar.","Fale 1 minuto sem usar as palavras sim e não."]
  },
  ousado: {
    v: ["Quem do grupo ficaria famoso mais rápido?","Qual foi a maior vergonha que você passou por causa de uma paixão?","Já mandou mensagem para a pessoa errada? O que dizia?","Conte um segredinho que ninguém aqui sabe.","Com quem daqui você faria uma viagem longa de carro? E com quem não?","Qual foi a maior mentira que você contou para impressionar alguém?","Já espiou o celular de alguém? Conte.","Do que você mais se arrepende até hoje?","Qual foi o seu crush mais constrangedor?","O que você faria se ficasse invisível por um dia?","Qual a primeira impressão que você teve de cada pessoa daqui?","Qual a coisa mais corajosa que você já fez?","Qual foi a pior desculpa que você já deu para fugir de um encontro?","Qual é a sua maior insegurança?","Qual foi a maior bobagem que você já fez por amor ou amizade?","Qual foi a última vez que você mentiu para alguém daqui?","Qual foi a coisa mais vergonhosa que você já postou nas redes?","Qual é a sua opinião impopular?","Com quem daqui você trocaria de vida por uma semana?","Qual qualidade sua você acha que ninguém percebe?"],
    d: ["Deixe o grupo escolher uma música e dance por 30 segundos.","Diga uma qualidade e um defeito de cada pessoa do grupo.","Fale um trava-língua 3 vezes seguidas, bem rápido.","Faça um discurso de 30 segundos como candidato a líder do grupo.","Faça uma declaração de amor dramática para um objeto.","Mande agora uma mensagem carinhosa para alguém da sua família.","Fique 1 minuto sem rir enquanto o grupo tenta te fazer rir.","Dê um apelido carinhoso a cada pessoa e use até o fim do jogo.","Faça 10 agachamentos agora.","Fale 1 minuto sobre um assunto escolhido pelo grupo.","Faça um desfile de moda pela sala.","Cante um trecho de uma música com a maior emoção possível.","Mostre a última foto que você tirou, sem explicar nada.","Imite a voz de cada pessoa do grupo.","Faça um stand-up de 30 segundos sobre a sua vida.","Troque uma peça de roupa com a pessoa ao lado.","Diga o que mais admira em cada pessoa daqui.","Faça uma entrevista de emprego de mentira com a pessoa ao lado.","Mande um áudio de 10 segundos elogiando alguém da sua lista.","Deixe o grupo escolher uma pose e fique nela por 30 segundos."]
  },
  maluco: {
    v: ["Qual seria o seu nome de vilão de novela?","Se a sua vida virasse filme, qual seria o título e quem te interpretaria?","Você prefere lutar com 1 cavalo do tamanho de um pato ou 100 patos do tamanho de um cavalo?","Se pudesse falar com um animal, qual seria e o que perguntaria?","Qual é a teoria de conspiração mais absurda em que você já acreditou?","Que invenção inútil você criaria e venderia?","Se ficasse preso num elevador com alguém daqui, quem escolheria?","Qual seria o seu superpoder mais inútil?","Qual é o seu plano para o apocalipse zumbi?","Qual comida você inventaria e que nome daria?","Em qual jogo ou desenho você escolheria viver?","Qual objeto da sua casa você acha que tem vida secreta?","Qual seria o seu golpe especial se fosse lutador?","Qual seria o seu bordão se fosse personagem de desenho?"],
    d: ["Faça um jingle de 15 segundos para vender uma meia furada.","Ande como um caranguejo até o outro lado da sala.","Fale como um robô até a sua próxima vez.","Seja apresentador de telejornal e dê uma notícia absurda.","Faça a sua melhor risada de vilão por 10 segundos.","Dê uma aula de 30 segundos sobre um assunto inventado por você.","Faça uma cena dramática de novela com a pessoa ao lado.","Imite um bebê pedindo comida.","Faça a dança da chuva e peça chuva em voz alta.","Fale tudo cantando por 1 minuto.","Vire uma estátua e não se mexa por 20 segundos.","Invente um grito de guerra e todos repetem.","Faça uma cara para cada emoção: alegria, susto, tédio e raiva.","Narre as horas do seu dia como um documentário de animais selvagens."]
  }
};
const POLL = ["Quem aqui é mais provável de chegar atrasado ao próprio casamento?","Quem aqui é mais provável de ficar famoso?","Quem aqui é mais provável de esquecer o aniversário de um amigo?","Quem aqui é mais provável de chorar assistindo a um filme?","Quem aqui é mais provável de ganhar na loteria e perder o bilhete?","Quem aqui é mais provável de falar sozinho?","Quem aqui é mais provável de se perder mesmo com GPS?","Quem aqui é mais provável de virar chefe de todos nós?","Quem aqui é mais provável de comer a última fatia sem avisar?","Quem aqui é mais provável de dormir em pé?","Quem aqui é mais provável de rir na hora errada?","Quem aqui é mais provável de adotar 10 gatos?","Quem aqui é mais provável de sobreviver a um apocalipse zumbi?","Quem aqui é mais provável de mandar mensagem para a pessoa errada?","Quem aqui é mais provável de viciar em um jogo novo?","Quem aqui é mais provável de contar um segredo sem querer?","Quem aqui é mais provável de ganhar um concurso de dança?","Quem aqui é mais provável de ir morar em outro país?","Quem aqui é mais provável de fazer amizade com um estranho no elevador?","Quem aqui é mais provável de perder o celular dentro de casa?","Quem aqui é mais provável de ter uma banda de garagem?","Quem aqui é mais provável de ser o último a sair da festa?","Quem aqui é mais provável de brigar com um ganso?","Quem aqui é mais provável de abrir uma sorveteria na praia?"];
const XPV = { v: 5, d: 10 }; // XP ganho por Verdade / Desafio cumprido
const EMO = ['😎','🤠','👻','🦊','🐸','🐼','🦄','🐙','🤖','👽','🐯','🍕'];
const COL = ['#e8384f','#2f7df6','#22a06b','#f5a524','#9b5de5','#ff6fb5','#00bbf9','#8d99ae'];

// ===== CONTAS (arquivo contas.json em DATA_DIR) =====
let DB = { users: Object.create(null), sessions: Object.create(null) };
try {
  const j = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  Object.assign(DB.users, j.users || {}); Object.assign(DB.sessions, j.sessions || {});
} catch (e) {}
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(FILE + '.tmp', JSON.stringify(DB)); fs.renameSync(FILE + '.tmp', FILE); }
    catch (e) { console.error('Não foi possível salvar as contas:', e.message); }
  }, 500);
}
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function okPw(u, pw) {
  const a = Buffer.from(hashPw(pw, u.salt), 'hex'), b = Buffer.from(u.hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const tries = new Map();
const blocked = ip => { const t = tries.get(ip); return !!t && t.reset > Date.now() && t.n >= 10; };
function fail(ip) { const now = Date.now(); let t = tries.get(ip); if (!t || t.reset < now) { t = { n: 0, reset: now + 600000 }; tries.set(ip, t); } t.n++; }
function newSession(key) { const tk = crypto.randomBytes(32).toString('hex'); DB.sessions[sha(tk)] = { user: key, exp: Date.now() + 30 * 864e5 }; save(); return tk; }
const out = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
function authOk(ws, key, token) { ws.user = key; const u = DB.users[key]; out(ws, { t: 'auth', name: u.name, v: u.v, d: u.d, xp: u.xp || 0, token }); }

function handleAuth(ws, m) {
  const err = msg => out(ws, { t: 'autherr', msg });
  if (m.t === 'resume') {
    const s = DB.sessions[sha(String(m.token || ''))];
    if (s && s.exp > Date.now() && DB.users[s.user]) return authOk(ws, s.user);
    return out(ws, { t: 'noauth' });
  }
  if (m.t === 'logout') { delete DB.sessions[sha(String(m.token || ''))]; ws.user = null; save(); return out(ws, { t: 'noauth' }); }
  if (m.t === 'register' || m.t === 'login') {
    if (blocked(ws.ip)) return err('Muitas tentativas. Tente de novo em alguns minutos.');
    const name = String(m.user || '').trim(), pw = String(m.pass || ''), key = name.toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(key)) return err('Usuário: 3 a 20 letras, números ou _.');
    if (pw.length < 6 || pw.length > 64) return err('A senha deve ter de 6 a 64 caracteres.');
    if (m.t === 'register') {
      fail(ws.ip);
      if (DB.users[key]) return err('Esse usuário já existe.');
      const salt = crypto.randomBytes(16).toString('hex');
      DB.users[key] = { name, salt, hash: hashPw(pw, salt), v: 0, d: 0, xp: 0, created: Date.now() };
      save(); return authOk(ws, key, newSession(key));
    }
    const u = DB.users[key];
    if (!u || !okPw(u, pw)) { fail(ws.ip); return err('Usuário ou senha incorretos.'); }
    return authOk(ws, key, newSession(key));
  }
  if (m.t === 'delete') {
    const u = ws.user && DB.users[ws.user];
    if (!u) return err('Você não está em uma conta.');
    if (blocked(ws.ip)) return err('Muitas tentativas. Tente de novo em alguns minutos.');
    if (!okPw(u, String(m.pass || ''))) { fail(ws.ip); return err('Senha incorreta.'); }
    const key = ws.user;
    delete DB.users[key];
    for (const k in DB.sessions) if (DB.sessions[k].user === key) delete DB.sessions[k];
    for (const c of wss.clients) if (c.user === key) c.user = null;
    save(); return out(ws, { t: 'deleted' });
  }
}

// ===== MOTOR DE REGRAS (mesmo código usado no modo "mesmo aparelho" do navegador) =====
function makeEngine(CFG, env) {
  var P = CFG.P, POLL = CFG.POLL, LV = Object.keys(P);
  var MODES = ['classico', 'roleta', 'juri', 'provavel', 'livre'], SWOPT = [1, 2, 3, 5, 99], TIMERS = [0, 30, 60, 90];
  function newRoom(code) {
    return { code: code, players: [], phase: 'lobby', mode: 'classico', level: 'leve', type: null, text: '', turnId: null, hostId: null, decks: {}, round: 0, limit: 3, timer: 0, max: 8, order: 'random', lock: false, votes: {}, voters: [], res: null, deadline: 0, tm: null, bans: [], askerId: null };
  }
  function byId(room, id) { for (var i = 0; i < room.players.length; i++) if (room.players[i].id === id) return room.players[i]; return null; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = env.rint(i + 1), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clearTm(room) { if (room.tm) { env.untimer(room.tm); room.tm = null; } room.deadline = 0; }
  function setTm(room, ms, fn) { clearTm(room); room.deadline = env.now() + ms; room.tm = env.timer(function () { room.tm = null; room.deadline = 0; fn(); env.emit(room); }, ms); }
  function draw(room, type) {
    var lv = room.level === 'misto' ? LV[env.rint(LV.length)] : room.level, k = lv + type;
    if (!room.decks[k] || !room.decks[k].length) room.decks[k] = shuffle(P[lv][type].slice());
    return room.decks[k].pop();
  }
  function drawQ(room) { if (!room.decks.q || !room.decks.q.length) room.decks.q = shuffle(POLL.slice()); return room.decks.q.pop(); }
  // A partir de 3 jogadores o sorteio é livre (exceto quem acabou de jogar). Com 2, alterna. Em "ordem", segue a fila.
  function nextTurnId(room) {
    var ps = room.players, i = 0;
    for (var k = 0; k < ps.length; k++) if (ps[k].id === room.turnId) i = k;
    if (room.order === 'seq' || ps.length === 2) return ps[(i + 1) % ps.length].id;
    var o = ps.filter(function (p) { return p.id !== room.turnId; });
    return o[env.rint(o.length)].id;
  }
  function mark(p, type, ok, skip) {
    p.last = type ? { t: type, ok: ok, skip: !!skip } : null;
    if (ok) { if (type === 'v') p.nv++; else if (type === 'd') p.nd++; p.streak++; }
    else { p.streak = 0; if (skip) p.sk++; }
  }
  function pickAsker(room) { var o = room.players.filter(function (p) { return p.id !== room.turnId; }); return o.length ? o[env.rint(o.length)].id : null; }
  function toPick(room) {
    room.phase = 'pick';
    room.type = null; room.text = ''; room.votes = {}; room.voters = []; room.res = null;
    room.askerId = room.mode === 'livre' ? pickAsker(room) : null;
  }
  // Modo "Pergunta livre": quem escreve tem 60 s; se demorar, a rodada é sorteada de novo.
  function armWrite(room) {
    if (room.phase !== 'write') return;
    setTm(room, 60000, function () {
      if (room.phase !== 'write') return;
      var a = byId(room, room.askerId);
      env.notice(room, '⏰ ' + (a ? a.name : 'Ninguém') + ' demorou a escrever. Nova rodada!');
      advance(room); armWrite(room);
    });
  }
  function advance(room) { clearTm(room); room.round++; room.turnId = nextTurnId(room); toPick(room); armWrite(room); }
  function resetGame(room) { clearTm(room); toPick(room); room.phase = 'lobby'; room.askerId = null; room.round = 0; room.players.forEach(function (p) { p.score = 0; p.swaps = 0; p.nv = 0; p.nd = 0; p.sk = 0; p.streak = 0; p.last = null; }); }
  function enterShow(room, type, text) {
    room.type = type; room.text = text; room.phase = 'show';
    if (room.timer > 0) setTm(room, room.timer * 1000, function () { timeUp(room); }); else clearTm(room);
  }
  function timeUp(room) {
    if (room.phase !== 'show') return;
    var p = byId(room, room.turnId); if (p) { if (room.mode !== 'livre') p.score--; mark(p, room.type, false, true); }
    env.notice(room, '⏰ Acabou o tempo de ' + (p ? p.name : '') + '!');
    advance(room);
  }
  function toResult(room) { room.phase = 'result'; setTm(room, 8000, function () { if (room.phase === 'result') advance(room); }); }
  function resolveVote(room) {
    var yes = 0, no = 0;
    Object.keys(room.votes).forEach(function (k) { if (room.votes[k]) yes++; else no++; });
    var ok = yes >= no, p = byId(room, room.turnId);
    if (p) { if (ok) { p.score++; mark(p, room.type, true); env.stat(p, room.type); } else mark(p, room.type, false); }
    room.res = { kind: 'juri', ok: ok, yes: yes, no: no };
    toResult(room);
  }
  function resolvePoll(room) {
    var tally = {}, max = 0;
    Object.keys(room.votes).forEach(function (k) { var t = room.votes[k]; tally[t] = (tally[t] || 0) + 1; if (tally[t] > max) max = tally[t]; });
    var top = Object.keys(tally).filter(function (k) { return tally[k] === max; });
    top.forEach(function (id) { var p = byId(room, id); if (p) p.score++; });
    room.res = { kind: 'poll', tally: tally, top: top };
    toResult(room);
  }
  function pending(room) {
    if (room.phase !== 'vote' && room.phase !== 'poll') return [];
    return room.voters.filter(function (id) { return byId(room, id) && room.votes[id] === undefined; });
  }
  function check(room) {
    if ((room.phase === 'vote' || room.phase === 'poll') && !pending(room).length) { if (room.phase === 'vote') resolveVote(room); else resolvePoll(room); }
  }
  function setOpt(room, k, v) {
    if (k === 'mode') { if (room.phase !== 'lobby' || MODES.indexOf(v) < 0) return false; room.mode = v; return true; }
    if (k === 'level') { if (v !== 'misto' && LV.indexOf(v) < 0) return false; room.level = v; return true; }
    if (k === 'limit') { if (SWOPT.indexOf(v) < 0) return false; room.limit = v; return true; }
    if (k === 'timer') { if (TIMERS.indexOf(v) < 0) return false; room.timer = v; return true; }
    if (k === 'max') { if (typeof v !== 'number' || v < 2 || v > 8 || v < room.players.length) return false; room.max = v; return true; }
    if (k === 'order') { if (v !== 'random' && v !== 'seq') return false; room.order = v; return true; }
    if (k === 'lock') { room.lock = !!v; return true; }
    return false;
  }
  function canJoin(room, keys) {
    if (keys && room.bans.some(function (b) { return b.keys.some(function (k) { return keys.indexOf(k) >= 0; }); })) return 'Você foi banido desta sala.';
    if (room.players.length >= room.max) return 'Sala cheia (' + room.max + ' jogadores).';
    if (room.lock && room.phase !== 'lobby') return 'A partida já começou e a sala está fechada para novos jogadores.';
    return null;
  }
  function add(room, o) {
    var name = o.name, n = 2;
    while (room.players.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); })) name = o.name.slice(0, 16) + ' ' + (n++);
    var p = { id: o.id, name: name, emoji: o.emoji, color: o.color, score: 0, swaps: 0, nv: 0, nd: 0, sk: 0, streak: 0, last: null, ref: o.ref };
    room.players.push(p);
    if (!room.hostId) room.hostId = p.id;
    if (!room.turnId) room.turnId = p.id;
    return p;
  }
  // Retorna 'ok', 'empty' ou 'closed'. Se o anfitrião sai com só 2 pessoas, a sala fecha; com mais, outra pessoa vira anfitrião.
  function remove(room, id) {
    var idx = -1; for (var i = 0; i < room.players.length; i++) if (room.players[i].id === id) idx = i;
    if (idx < 0) return 'none';
    var p = room.players[idx], wasHost = room.hostId === id, wasTurn = room.turnId === id;
    if (wasHost && room.players.length === 2) { clearTm(room); env.closeRoom(room, 'O anfitrião saiu e a sala foi fechada.'); return 'closed'; }
    room.players.splice(idx, 1);
    if (!room.players.length) { clearTm(room); return 'empty'; }
    if (wasHost) { room.hostId = room.players[0].id; env.notice(room, '👑 ' + room.players[0].name + ' agora é o anfitrião.'); }
    if (room.phase !== 'lobby') {
      if (room.players.length < 2) resetGame(room);
      else if (wasTurn) { clearTm(room); room.turnId = room.players[env.rint(room.players.length)].id; toPick(room); armWrite(room); }
      else if (room.mode === 'livre' && (room.phase === 'write' || room.phase === 'pick') && room.askerId === id) { room.askerId = pickAsker(room); armWrite(room); }
      else check(room);
    }
    return 'ok';
  }
  function act(room, id, m) {
    var me = byId(room, id); if (!me || !m) return false;
    var host = room.hostId === id, myTurn = room.turnId === id, t = m.t, ph = room.phase;
    if (t === 'set') return host ? setOpt(room, m.k, m.v) : false;
    if (t === 'start') {
      if (!host || ph !== 'lobby' || room.players.length < 2) return false;
      resetGame(room);
      room.turnId = room.order === 'seq' ? room.players[0].id : room.players[env.rint(room.players.length)].id;
      toPick(room); armWrite(room);
      return true;
    }
    if (t === 'reset') { if (!host || ph === 'lobby') return false; resetGame(room); return true; }
    if (t === 'close') { if (!host) return false; clearTm(room); env.closeRoom(room, 'O anfitrião fechou a sala.'); return true; }
    if (t === 'kick' || t === 'host' || t === 'ban') {
      var tg = byId(room, m.id); if (!host || !tg || tg.id === id) return false;
      if (t === 'host') { room.hostId = tg.id; env.notice(room, '👑 ' + tg.name + ' agora é o anfitrião.'); return true; }
      if (t === 'ban') room.bans.push({ keys: env.keysOf(tg), name: tg.name });
      env.kicked(tg, room, t === 'ban'); remove(room, tg.id); return true;
    }
    if (t === 'unban') { if (!host || typeof m.i !== 'number' || !room.bans[m.i]) return false; room.bans.splice(m.i, 1); return true; }
    if (t === 'level') {
      if (ph === 'pick' && myTurn && room.mode !== 'provavel' && room.mode !== 'livre' && (m.level === 'misto' || LV.indexOf(m.level) >= 0)) { room.level = m.level; return true; }
      return false;
    }
    if (t === 'write') {
      if (ph !== 'write' || room.askerId !== id) return false;
      var wty = room.type === 'v' || room.type === 'd' ? room.type : null; if (!wty) return false;
      var wtx = String(m.text || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
      if (wtx.length < 3) return false;
      enterShow(room, wty, wtx); return true;
    }
    if (t === 'pick') {
      if (ph !== 'pick' || !myTurn) return false;
      if (room.mode === 'livre') {   // quem vai responder escolhe Verdade ou Desafio; depois o perguntador escreve
        if (m.type !== 'v' && m.type !== 'd') return false;
        room.type = m.type; room.text = ''; room.phase = 'write'; armWrite(room); return true;
      }
      if (room.mode === 'provavel') {
        if (m.type !== 'q') return false;
        room.voters = room.players.map(function (p) { return p.id; }); room.votes = {}; room.type = 'q'; room.text = drawQ(room); room.phase = 'poll';
        setTm(room, 30000, function () { if (room.phase === 'poll') resolvePoll(room); });
        return true;
      }
      var ty = m.type;
      if (room.mode === 'roleta') { if (ty !== 'r') return false; ty = env.rint(2) ? 'v' : 'd'; }
      else if (ty !== 'v' && ty !== 'd') return false;
      enterShow(room, ty, draw(room, ty)); return true;
    }
    if (t === 'swap') {
      if (ph !== 'show' || !myTurn || room.mode === 'livre' || me.swaps >= room.limit) return false;
      me.swaps++; room.text = draw(room, room.type); return true;
    }
    if (t === 'skip') { if (ph !== 'show' || !myTurn) return false; if (room.mode !== 'livre') me.score--; mark(me, room.type, false, true); advance(room); return true; }
    if (t === 'done') {
      if (ph !== 'show' || !myTurn) return false;
      if (room.mode === 'juri') {
        clearTm(room);
        room.voters = room.players.filter(function (p) { return p.id !== id; }).map(function (p) { return p.id; });
        room.votes = {}; room.phase = 'vote';
        setTm(room, 20000, function () { if (room.phase === 'vote') resolveVote(room); });
        check(room); return true;
      }
      me.score++; mark(me, room.type, true); env.stat(me, room.type); advance(room); return true;
    }
    if (t === 'vote') {
      if ((ph !== 'vote' && ph !== 'poll') || room.voters.indexOf(id) < 0 || room.votes[id] !== undefined) return false;
      if (ph === 'vote') room.votes[id] = !!m.ok;
      else { var tp = byId(room, m.target); if (!tp || tp.id === id) return false; room.votes[id] = tp.id; }
      check(room); return true;
    }
    if (t === 'next') { if (ph !== 'result' || !(myTurn || host)) return false; advance(room); return true; }
    return false;
  }
  function view(room, you) {
    var lim = room.limit;
    return {
      code: room.code, phase: room.phase, mode: room.mode, level: room.level, type: room.type, text: room.text, turnId: room.turnId, hostId: room.hostId,
      round: room.round, askerId: room.askerId, limit: lim, timer: room.timer, max: room.max, order: room.order, lock: room.lock, res: room.res, pend: pending(room), you: you,
      ms: room.deadline ? Math.max(0, room.deadline - env.now()) : 0,
      bans: room.bans.map(function (b, i) { return { i: i, name: b.name }; }),
      players: room.players.map(function (p) { return { id: p.id, name: p.name, emoji: p.emoji, color: p.color, score: p.score, left: lim >= 99 ? null : Math.max(0, lim - p.swaps), used: p.swaps, nv: p.nv, nd: p.nd, sk: p.sk, streak: p.streak, last: p.last }; })
    };
  }
  return { newRoom: newRoom, add: add, remove: remove, act: act, view: view, setOpt: setOpt, canJoin: canJoin, stop: clearTm };
}


// ===== SALAS =====
const rooms = new Map();
let nextId = 1;
const rint = n => crypto.randomInt(n);
const env = {
  rint, now: Date.now,
  timer: (f, ms) => setTimeout(f, ms), untimer: t => clearTimeout(t),
  emit: room => broadcast(room),
  notice: (room, msg) => room.players.forEach(p => out(p.ref, { t: 'notice', msg })),
  stat: (p, type) => { const ws = p.ref; if (ws) giveXp(ws, type); },
  keysOf: p => { const ws = p.ref, k = []; if (ws && ws.user) k.push('u:' + ws.user); if (ws && ws.dev) k.push('d:' + ws.dev); return k; },
  closeRoom: (room, msg) => {
    for (const p of room.players) { out(p.ref, { t: 'closed', msg }); p.ref.room = null; }
    room.players = []; Engine.stop(room); rooms.delete(room.code);
  },
  kicked: (p, room, banned) => { out(p.ref, { t: 'closed', msg: banned ? 'Você foi banido da sala pelo anfitrião.' : 'Você foi removido da sala pelo anfitrião.' }); p.ref.room = null; }
};
function giveXp(ws, type) {
  const n = XPV[type]; if (!n) return;
  const u = ws.user && DB.users[ws.user];
  if (u) { if (type === 'v') u.v++; else u.d++; u.xp = (u.xp || 0) + n; save(); out(ws, { t: 'stats', v: u.v, d: u.d, xp: u.xp, earn: n }); }
  else out(ws, { t: 'earn', n, type });
}
const Engine = makeEngine({ P, POLL, EMO, COL }, env);

function broadcast(room) {
  for (const p of room.players) out(p.ref, Object.assign({ t: 'state' }, Engine.view(room, p.id)));
}
function leave(ws) {
  const room = ws.room; if (!room) return;
  ws.room = null;
  const r = Engine.remove(room, ws.pid);
  if (r === 'ok') broadcast(room); else if (r === 'empty') rooms.delete(room.code);
}
function handle(ws, m) {
  if (m.t === 'bye') return leave(ws);
  if (m.t === 'earn') {   // modo "mesmo aparelho": quem tem conta ganha XP (no máximo 1 a cada 2,5 s)
    if (ws.user && (m.type === 'v' || m.type === 'd') && Date.now() - (ws.lastEarn || 0) > 2500) { ws.lastEarn = Date.now(); giveXp(ws, m.type); }
    return;
  }
  if (m.t === 'join') {
    if (ws.room) return;
    const acc = ws.user && DB.users[ws.user];
    const name = acc ? acc.name : String(m.name || '').trim().slice(0, 20);
    const code = String(m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);
    if (!name || !code) return out(ws, { t: 'error', msg: 'Digite seu nome e o código da sala.' });
    // remove "fantasmas": conexões mortas ou a mesma conta entrando de novo
    const old = rooms.get(code);
    if (old) for (const p of old.players.slice()) {
      if (p.ref.readyState !== 1) leave(p.ref);
      else if (ws.user && p.ref.user === ws.user) { const w = p.ref; leave(w); w.terminate(); }
    }
    let room = rooms.get(code);
    if (!room) { room = Engine.newRoom(code); rooms.set(code, room); }
    ws.dev = /^[a-z0-9]{8,32}$/.test(String(m.dev || '')) ? String(m.dev) : null;
    const keys = []; if (ws.user) keys.push('u:' + ws.user); if (ws.dev) keys.push('d:' + ws.dev);
    const e = Engine.canJoin(room, keys);
    if (e) { if (!room.players.length) rooms.delete(code); return out(ws, { t: 'error', msg: e }); }
    ws.pid = 'p' + nextId++;
    const emoji = EMO.includes(m.emoji) ? m.emoji : EMO[rint(EMO.length)];
    const color = /^#[0-9a-fA-F]{6}$/.test(m.color || '') ? m.color : COL[rint(COL.length)];
    Engine.add(room, { id: ws.pid, name, emoji, color, ref: ws });
    ws.room = room;
    return broadcast(room);
  }
  const room = ws.room; if (!room) return;
  if (Engine.act(room, ws.pid, m)) broadcast(room);
}

// ===== HTTP + WEBSOCKET =====
const PAGE = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Verdade ou Desafio</title>
<style>
:root{--bg1:#fff3e0;--bg2:#fde4f0;--card:#ffffffcc;--tx:#2a1a3a;--mut:#6b5a7a;--v:#2f7df6;--d:#e8384f;--ok:#22a06b;--bd:#2a1a3a22;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root{--bg1:#1d1233;--bg2:#3a1237;--card:#ffffff14;--tx:#f6eefc;--mut:#b9a8cc;--bd:#ffffff2a}}
:root[data-tema="oceano"]{--bg1:#06283d;--bg2:#0b5e7a;--card:#ffffff14;--tx:#eaf8ff;--mut:#9fcbe0;--bd:#ffffff2a;--v:#35b6ff;--d:#ff6b81}
:root[data-tema="floresta"]{--bg1:#0d2818;--bg2:#1f5a3a;--card:#ffffff14;--tx:#eefbe9;--mut:#a8d3b4;--bd:#ffffff2a;--v:#4cc9a0;--d:#ff9f43}
:root[data-tema="sunset"]{--bg1:#3b0f2f;--bg2:#c2410c;--card:#ffffff1c;--tx:#fff4e8;--mut:#ffd2b0;--bd:#ffffff33;--v:#fbbf24;--d:#f43f5e}
:root[data-tema="galaxia"]{--bg1:#0b0b2e;--bg2:#3b1a6e;--card:#ffffff14;--tx:#efeaff;--mut:#b9a9ee;--bd:#ffffff2e;--v:#8b5cf6;--d:#ec4899;--ok:#14b8a6}
:root[data-tema="neon"]{--bg1:#07070d;--bg2:#1a0b2e;--card:#ffffff10;--tx:#f2f2ff;--mut:#a0a0d0;--bd:#ffffff2a;--v:#00b8d4;--d:#e0189f;--ok:#12b86a}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tx);background:linear-gradient(160deg,var(--bg1),var(--bg2)) fixed;min-height:100vh}
main{max-width:520px;margin:0 auto;padding:18px 16px 40px;display:flex;flex-direction:column;gap:14px}
h1{font-size:30px;margin:6px 0 0;text-align:center;letter-spacing:-.5px}
h1 .v{color:var(--v)}h1 .d{color:var(--d)}
p.sub{margin:0;text-align:center;color:var(--mut)}
.card{background:var(--card);border:1px solid var(--bd);border-radius:20px;padding:16px;backdrop-filter:blur(6px)}
.stack{display:flex;flex-direction:column;gap:10px}
button{font:inherit;font-weight:700;border:0;border-radius:16px;padding:14px 16px;color:#fff;background:var(--v);cursor:pointer;width:100%}
button.d{background:var(--d)}button.ok{background:var(--ok)}
button.g{background:transparent;color:var(--tx);border:1px solid var(--bd)}
button:disabled{opacity:.45;cursor:default}
input{font:inherit;width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--bd);background:var(--card);color:var(--tx)}
.row{display:flex;gap:10px}.row>*{flex:1}
.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.chip{padding:7px 12px;border-radius:999px;border:1px solid var(--bd);font-weight:600;font-size:14px}
.chip.on{background:var(--tx);color:var(--bg1)}
.pl{padding:6px 11px;border-radius:999px;border:2px solid;font-size:13px;font-weight:700;background:var(--card)}
.pl.on{background:var(--tx);color:var(--bg1)}
.who{text-align:center;font-size:15px;color:var(--mut)}
.who b{display:block;font-size:30px;color:var(--tx);margin-top:2px;word-break:break-word}
.av{width:88px;height:88px;border-radius:50%;margin:0 auto 6px;display:flex;align-items:center;justify-content:center;font-size:46px;box-shadow:0 8px 20px #0005,inset 0 0 0 4px #ffffff55}
.av.spin{animation:sp .3s linear infinite}
@keyframes sp{50%{transform:scale(1.1) rotate(8deg)}}
.big{font-size:23px;font-weight:700;line-height:1.3;text-align:center;padding:10px 4px;word-break:break-word}
.tag{display:inline-block;padding:4px 12px;border-radius:999px;color:#fff;font-weight:800;font-size:13px;letter-spacing:.5px}
.small{font-size:13px;color:var(--mut);text-align:center;margin:0}
.err{color:var(--d);font-size:14px;text-align:center;margin:0}
.opt{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.opt button{width:auto;padding:8px 14px;font-size:14px}
.sw{width:34px;height:34px;padding:0;border-radius:50%;border:3px solid transparent}
.sw.on{border-color:var(--tx)}
.emo{width:56px;padding:8px;font-size:22px;flex:none}
label.l{font-size:13px;color:var(--mut);text-align:center;display:block;margin-bottom:6px}
.toast{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);background:var(--tx);color:var(--bg1);padding:10px 16px;border-radius:999px;font-weight:700;font-size:14px;z-index:9;max-width:90%;text-align:center;box-shadow:0 6px 20px #0005}
:root[data-anim="off"] *{animation:none!important;transition:none!important}
:root[data-txt="g"] main{zoom:1.18}
:root[data-txt="p"] main{zoom:.9}
.menu button{font-size:18px;padding:18px}
.tbl{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0}
input[type=range]{padding:0}
.bar2{height:10px;border-radius:6px;background:var(--bd);overflow:hidden}.bar2>i{display:block;height:100%}
.how p{margin:6px 0;color:var(--mut);line-height:1.5}.how b{color:var(--tx)}

.backTop{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:10px;width:46px;height:46px;padding:0;border-radius:50%;font-size:22px;z-index:8;background:var(--card);color:var(--tx);border:1px solid var(--bd);backdrop-filter:blur(8px);box-shadow:0 4px 14px #0003}
main.hb{padding-top:68px}
.ov{position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px;z-index:20}
.dlg{width:100%;max-width:380px;background:var(--bg1);color:var(--tx)}
.dlg p{margin:0 0 14px;text-align:center;font-size:17px;font-weight:600;line-height:1.4}
.pick{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pb{min-height:160px;border-radius:26px;font-size:24px;font-weight:900;letter-spacing:.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 12px 30px #0006,inset 0 0 0 2px #ffffff40;border:0;color:#fff}
.pb i{font-style:normal;font-size:52px;line-height:1}
.pb small{font-weight:600;font-size:13px;opacity:.92;letter-spacing:0;text-transform:none}
.pb.v{background:var(--v);background:linear-gradient(150deg,var(--v),color-mix(in srgb,var(--v) 50%,#000))}
.pb.d{background:var(--d);background:linear-gradient(150deg,var(--d),color-mix(in srgb,var(--d) 50%,#000))}
.pb.one{grid-column:1/-1;min-height:130px}
.pb.glow{animation:glow 1.6s ease-in-out infinite}
.pb:active{transform:scale(.96)}
.stat{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:8px}
.stat span{font-size:12px;font-weight:700;padding:4px 9px;border-radius:999px;background:var(--card);border:1px solid var(--bd);color:var(--tx)}
.xpbar{height:10px;border-radius:6px;background:var(--bd);overflow:hidden}.xpbar>i{display:block;height:100%;background:linear-gradient(90deg,var(--v),var(--d));border-radius:6px}
.lock{opacity:.55}
main.in>*:not(.ov):not(.toast):not(.backTop):not(.cf){animation:rise .38s cubic-bezier(.2,.9,.3,1) both}
main.in>*:nth-child(3){animation-delay:.04s}main.in>*:nth-child(4){animation-delay:.08s}main.in>*:nth-child(5){animation-delay:.12s}main.in>*:nth-child(6){animation-delay:.16s}main.in>*:nth-child(7){animation-delay:.2s}main.in>*:nth-child(8){animation-delay:.24s}
.pop{animation:pop .45s cubic-bezier(.2,1.4,.4,1) both}
.av.me{animation:bob 1.2s ease-in-out infinite}
.toast{animation:drop .3s ease-out both}
.ov{animation:fade .2s both}.dlg{animation:pop .3s both}
.cf span{position:fixed;top:-30px;font-size:26px;animation:fall 2.2s linear forwards;pointer-events:none;z-index:15}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:scale(1)}}
@keyframes glow{50%{transform:scale(1.03);box-shadow:0 0 0 7px #ffffff2e,0 14px 34px #0007}}
@keyframes bob{50%{transform:translateY(-6px)}}
@keyframes drop{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes fall{to{transform:translateY(110vh) rotate(540deg)}}
.duel{border:2px solid var(--v);background:linear-gradient(160deg,var(--card),#ffffff08);box-shadow:0 0 0 4px #ffffff1f,0 12px 30px #0005}
.dvrow{display:flex;align-items:center;justify-content:space-around;gap:6px;margin-top:10px}
.dv{text-align:center;flex:1;min-width:0}
.dv .av{width:76px;height:76px;font-size:40px;margin-bottom:6px}
.dv.w .av{box-shadow:0 0 0 5px var(--v),0 0 24px var(--v)}
.dv.t .av{box-shadow:0 0 0 4px var(--d)}
.dv b{display:block;font-size:19px;word-break:break-word}
.dv small{display:inline-block;margin-top:6px;padding:3px 11px;border-radius:999px;font-weight:800;font-size:11px;letter-spacing:.6px;color:#fff}
.dv.w small{background:var(--v)}.dv.t small{background:var(--d)}
.arr{font-size:30px;animation:nudge 1s ease-in-out infinite}
.pl.wr{box-shadow:0 0 0 3px var(--v)}
@keyframes nudge{50%{transform:translateX(6px)}}
</style>
</head>
<body>
<main id="app"></main>
<script>
(function(){
var CFG=__CFG__,P=CFG.P,EMO=CFG.EMO,COL=CFG.COL,SW=[1,2,3,5,99];
var LV={leve:'😇 Leve',ousado:'😈 Ousado',maluco:'🤪 Maluco',misto:'🎲 Misto'};
var MD={classico:['🎯','Clássico','Você escolhe Verdade ou Desafio.'],roleta:['🎰','Roleta','O jogo sorteia Verdade ou Desafio para você.'],juri:['⚖️','Júri','O grupo vota se você cumpriu. Só pontua se aprovar.'],provavel:['🗳️','Mais provável','Todos votam em quem mais combina com a pergunta.'],livre:['✍️','Pergunta livre','Quem vai responder escolhe Verdade ou Desafio, e outro jogador sorteado escreve a pergunta ou o desafio para ele.']};
var TM=[['festa','🎉','Festa',0],['oceano','🌊','Oceano',50],['floresta','🌲','Floresta',150],['neon','⚡','Neon',300],['sunset','🌅','Pôr do sol',500],['galaxia','🌌','Galáxia',800]];
var XPV={v:5,d:10};
var app=document.getElementById('app');
function add(x){app.appendChild(x);}
function ld(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function rnd(n){return Math.floor(Math.random()*n);}
function genId(){var s='',c='abcdefghijklmnopqrstuvwxyz0123456789';for(var i=0;i<16;i++)s+=c.charAt(rnd(36));return s;}
var DEF={snd:true,vol:0.7,vib:true,anim:true,txt:'m',tema:'festa'};
var U=ld('vod_cfg',null)||{};for(var dk in DEF)if(U[dk]===undefined)U[dk]=DEF[dk];
var me=ld('vod_me',{name:'',emoji:EMO[0],color:COL[1]}),tok=ld('vod_tok',null),gxp=Number(ld('vod_xp',0))||0,dev=ld('vod_dev',null);
if(!dev||!/^[a-z0-9]{8,32}$/.test(dev)){dev=genId();sv('vod_dev',dev);}
if(EMO.indexOf(me.emoji)<0)me.emoji=EMO[0];
if(!/^#[0-9a-fA-F]{6}$/.test(me.color||''))me.color=COL[1];
function applyCfg(){var r=document.documentElement;if(U.tema==='festa')r.removeAttribute('data-tema');else r.setAttribute('data-tema',U.tema);r.setAttribute('data-anim',U.anim?'on':'off');r.setAttribute('data-txt',U.txt);sv('vod_cfg',U);}
applyCfg();

/* ---------- som e vibração (gerados no aparelho) ---------- */
var AC=null;
function snd(n){
 if(!U.snd||U.vol<=0)return;
 try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  var T={tap:[[520,.05]],card:[[440,.07],[660,.1]],ok:[[523,.08],[659,.08],[784,.16]],bad:[[330,.1],[220,.2]],ding:[[880,.09],[1175,.16]],tick:[[300,.03]]}[n]||[];var t=AC.currentTime;
  T.forEach(function(s){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=s[0];g.gain.setValueAtTime(U.vol*0.25,t);g.gain.exponentialRampToValueAtTime(0.0001,t+s[1]);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+s[1]);t+=s[1]*0.9;});}catch(e){}
}
function vib(ms){if(U.vib&&typeof navigator!=='undefined'&&navigator.vibrate){try{navigator.vibrate(ms);}catch(e){}}}

function h(t,a){var e=document.createElement(t);a=a||{};for(var k in a){var v=a[k];
  if(k==='class')e.className=v;
  else if(k==='onclick'&&t==='button'){(function(f){e.addEventListener('click',function(ev){snd('tap');vib(8);return f(ev);});})(v);}
  else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
  else if(k==='disabled'){if(v)e.setAttribute('disabled','');}
  else e.setAttribute(k,v);}
 (function put(l){for(var i=0;i<l.length;i++){var c=l[i];if(c==null)continue;if(Array.isArray(c)){put(c);continue;}e.appendChild(typeof c==='string'?document.createTextNode(c):c);}})([].slice.call(arguments,2));return e;}

/* ---------- estado ---------- */
var ws=null,q=[],S=null,acct=null,scr='menu',msg='',info='',note='',noteT=null,user='',pass='',code='',joined=false,showSet=false,dlg=null;
var L=null,lset={names:['',''],emo:[EMO[0],EMO[1]]};
var wtxt='',wtype='v',wfocus=false,timerEl=null,lastWriteKey='',lastKey='',spinEnd=0,spinI=0,spinT=null,lastPh='',lastSec=-1,rk='',fresh=false,pushed=false,ignorePop=false;
function xp(){return acct?(acct.xp||0):gxp;}
function unlocked(k){for(var i=0;i<TM.length;i++)if(TM[i][0]===k)return xp()>=TM[i][3];return false;}
function toast(m){note=m;clearTimeout(noteT);noteT=setTimeout(function(){note='';render();},4500);snd('ding');}
function notifyXp(prev,n){var now=xp(),t=TM.filter(function(x){return prev<x[3]&&now>=x[3];})[0];toast('⭐ +'+n+' XP'+(t?' · 🎨 Tema '+t[2]+' desbloqueado!':''));}
function resetTema(){if(!unlocked(U.tema)){U.tema='festa';applyCfg();}}
var env={rint:rnd,now:function(){return Date.now();},timer:function(f,ms){return setTimeout(f,ms);},untimer:function(t){clearTimeout(t);},emit:function(){render();},notice:function(r,m){toast(m);},
 stat:function(p,type){var n=XPV[type];if(!n)return;if(acct){openWS(function(){send({t:'earn',type:type});});}else{var p0=xp();gxp+=n;sv('vod_xp',gxp);notifyXp(p0,n);}},
 keysOf:function(){return[];},closeRoom:function(){},kicked:function(){}};
var Engine=(__ENGINE__)(CFG,env);
function ask(text,label,fn,danger){dlg={text:text,label:label,fn:fn,danger:danger};render();}

/* ---------- conexão ---------- */
function send(o){if(ws&&ws.readyState===1)ws.send(JSON.stringify(o));}
function openWS(cb){
 if(ws&&ws.readyState===1){if(cb)cb();return;}
 if(cb)q.push(cb);
 if(ws&&ws.readyState===0)return;
 try{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);}catch(e){msg='Servidor indisponível.';render();return;}
 ws.onopen=function(){if(tok)send({t:'resume',token:tok});var f=q;q=[];f.forEach(function(x){x();});};
 ws.onmessage=function(ev){var m;try{m=JSON.parse(ev.data);}catch(e){return;}onMsg(m);render();};
 ws.onclose=function(){ws=null;q=[];
  if(scr==='room'){msg='Conexão perdida.';scr='menu';code='';}else if(scr==='join'||scr==='auth'||scr==='del'){msg='Não foi possível conectar ao servidor.';}
  S=null;joined=false;lastKey='';showSet=false;dlg=null;render();};
}
function onMsg(m){
 if(m.t==='state'){
  if(!S||(S.phase==='lobby')!==(m.phase==='lobby'))showSet=false;   // ao ir do lobby para o jogo (ou voltar), sai do painel
  m._t=Date.now();S=m;joined=true;scr='room';msg='';
 }
 else if(m.t==='error'||m.t==='autherr')msg=m.msg||'Erro.';
 else if(m.t==='notice')toast(m.msg);
 else if(m.t==='closed'){S=null;joined=false;lastKey='';showSet=false;dlg=null;code='';scr='menu';msg=m.msg||'A sala foi fechada.';}
 else if(m.t==='auth'){acct={name:m.name,v:m.v,d:m.d,xp:m.xp||0};if(m.token){tok=m.token;sv('vod_tok',tok);}if(scr==='auth')scr='menu';user='';pass='';msg='';}
 else if(m.t==='noauth'){acct=null;tok=null;sv('vod_tok',null);resetTema();}
 else if(m.t==='stats'&&acct){var p0=xp();acct.v=m.v;acct.d=m.d;if(m.xp!=null)acct.xp=m.xp;if(m.earn)notifyXp(p0,m.earn);}
 else if(m.t==='earn'){var q0=xp();gxp+=m.n;sv('vod_xp',gxp);notifyXp(q0,m.n);}
 else if(m.t==='deleted'){acct=null;tok=null;sv('vod_tok',null);resetTema();scr='menu';user='';pass='';info='Conta excluída.';msg='';}
}
function leaveRoom(){if(ws&&joined)send({t:'bye'});joined=false;S=null;lastKey='';showSet=false;code='';scr='menu';msg='';render();}
window.addEventListener('pagehide',function(){if(ws&&joined){try{send({t:'bye'});ws.close();}catch(e){}}});

/* ---------- ações (online e mesmo aparelho usam o mesmo motor de regras) ---------- */
function lact(id,m){Engine.act(L,id,m);render();}
var LA={
 write:function(ty,tx){lact(L.askerId,{t:'write',type:ty,text:tx});},
 pick:function(t){lact(L.turnId,{t:'pick',type:t});},swap:function(){lact(L.turnId,{t:'swap'});},done:function(){lact(L.turnId,{t:'done'});},
 skip:function(){lact(L.turnId,{t:'skip'});},next:function(){lact(L.turnId,{t:'next'});},level:function(l){lact(L.turnId,{t:'level',level:l});},
 vote:function(ok){Engine.view(L,null).pend.forEach(function(id){Engine.act(L,id,{t:'vote',ok:ok});});render();},
 voteT:function(v,t){lact(v,{t:'vote',target:t});},
 exit:function(){if(L)Engine.stop(L);L=null;lastKey='';lastPh='';showSet=false;scr='menu';render();}
};
var OA={
 write:function(ty,tx){send({t:'write',type:ty,text:tx});},
 pick:function(t){send({t:'pick',type:t});},swap:function(){send({t:'swap'});},done:function(){send({t:'done'});},skip:function(){send({t:'skip'});},next:function(){send({t:'next'});},
 level:function(l){send({t:'level',level:l});},vote:function(ok){send({t:'vote',ok:ok});},voteT:function(v,t){send({t:'vote',target:t});},exit:leaveRoom
};
var lcount=0,newName='';
function localPanel(){
 var V=Engine.view(L,null),n=V.players.length;
 add(h('div',{class:'card stack'},h('p',{class:'sub'},'⚙️ Configurações da sala'),roomSet(V,true,function(k,v){Engine.setOpt(L,k,v);render();},true)));
 add(h('div',{class:'card stack'},h('p',{class:'sub'},'Jogadores ('+n+'/8)'),
  V.players.map(function(p){return h('div',{class:'tbl'},h('span',{},p.emoji+' '+p.name+' · '+p.score+' pts'),h('button',{class:'g',style:'width:auto;padding:8px 12px',disabled:n<=2,onclick:function(){ask('Remover '+p.name+' da partida?','Remover',function(){if(L.hostId===p.id)L.hostId=L.players.filter(function(x){return x.id!==p.id;})[0].id;Engine.remove(L,p.id);render();},true);}},'🚪'));}),
  n<8?h('div',{class:'row'},h('input',{value:newName,maxlength:'20',placeholder:'Novo jogador',oninput:function(e){newName=e.target.value;}}),h('button',{class:'ok',style:'flex:none;width:auto',onclick:function(){var nm=newName.trim()||('Jogador '+(lcount+1));Engine.add(L,{id:'L'+(lcount++),name:nm,emoji:EMO[n%EMO.length],color:COL[n%COL.length]});newName='';render();}},'+ Adicionar')):null,
  h('p',{class:'small'},n<=2?'É preciso ao menos 2 jogadores.':'🚪 remove da partida · novos jogadores entram com 0 pontos.')));
 add(h('button',{class:'g',onclick:function(){ask('Reiniciar a partida? A pontuação será zerada e você volta à tela de configuração.','Reiniciar',function(){var o=L;Engine.stop(o);lset.names=o.players.map(function(p){return p.name;});lset.emo=o.players.map(function(p){return p.emoji;});L=Engine.newRoom('local');['mode','level','limit','timer','order'].forEach(function(k){L[k]=o[k];});showSet=false;lastKey='';lastPh='';scr='lsetup';render();},true);}},'↺ Reiniciar partida (trocar o modo)'));
 add(h('button',{class:'d',onclick:function(){ask('Encerrar a partida e sair?','Encerrar',LA.exit,true);}},'Encerrar e sair'));
 add(h('button',{class:'ok',style:'padding:18px',onclick:function(){showSet=false;render();}},'Voltar ao jogo'));
}
function lstart(){
 lset.names.forEach(function(n,i){Engine.add(L,{id:'L'+i,name:n.trim()||'Jogador '+(i+1),emoji:lset.emo[i],color:COL[i%COL.length]});});
 L.hostId='L0';lcount=lset.names.length;showSet=false;Engine.act(L,'L0',{t:'start'});lastKey='';lastPh='';scr='lgame';
}
function backAction(){
 if(dlg){dlg=null;render();return;}
 if(scr==='lgame'){if(showSet){showSet=false;render();return;}ask('Sair da partida? O progresso será perdido.','Sair',LA.exit,true);return;}
 if(scr==='room'&&S){
  if(showSet&&S.phase!=='lobby'){showSet=false;render();return;}
  var host=S.hostId===S.you;
  ask(host&&S.players.length<=2?'Você é o anfitrião. Se sair, a sala será fechada.':host?'Sair da sala? Outra pessoa vira anfitriã.':'Sair da sala?','Sair',leaveRoom,true);return;
 }
 if(scr==='join')code='';if(scr==='auth'||scr==='del'){user='';pass='';}
 scr=(scr==='lsetup'||scr==='join')?'play':'menu';msg='';info='';render();
}
function syncHist(){
 if(typeof history==='undefined'||!history.pushState)return;
 if(scr!=='menu'&&!pushed){try{history.pushState({v:1},'');pushed=true;}catch(e){}}
 else if(scr==='menu'&&pushed){pushed=false;ignorePop=true;try{history.back();}catch(e){ignorePop=false;}}
}
window.addEventListener('popstate',function(){
 if(ignorePop){ignorePop=false;return;}
 pushed=false;backAction();
 if(scr!=='menu'||dlg){try{history.pushState({v:1},'');pushed=true;}catch(e){}}
});

/* ---------- peças de interface ---------- */
function opts(items,cur,can,on){return h('div',{class:'opt'},items.map(function(it){return h('button',{class:cur===it[0]?'':'g',disabled:!can,onclick:function(){on(it[0]);}},it[1]);}));}
function lab(t){return h('label',{class:'l'},t);}
function title(){add(h('h1',{},h('span',{class:'v'},'Verdade'),' ou ',h('span',{class:'d'},'Desafio')));}
function secLeft(V){if(!V.ms)return 0;return Math.max(0,Math.ceil((V.ms-(Date.now()-(V._t||Date.now())))/1000));}
function roomSet(V,can,set,local){
 var n=[];
 n.push(lab('Modo de jogo'));n.push(opts(Object.keys(MD).map(function(k){return[k,MD[k][0]+' '+MD[k][1]];}),V.mode,can&&V.phase==='lobby',function(k){set('mode',k);}));
 n.push(h('p',{class:'small'},MD[V.mode][2]+(V.phase!=='lobby'?(local?' (para mudar o modo, reinicie a partida)':' (o modo só muda no lobby)'):'')));
 var cards=V.mode!=='provavel'&&V.mode!=='livre';
 if(cards){
  n.push(lab('Nível das perguntas'));n.push(opts(['leve','ousado','maluco','misto'].map(function(k){return[k,LV[k]];}),V.level,can,function(k){set('level',k);}));
  n.push(lab('Trocas por jogador na partida'));n.push(opts(SW.map(function(x){return[x,x>=99?'∞':String(x)];}),V.limit,can,function(v){set('limit',v);}));
 }
 if(V.mode!=='provavel'){
  n.push(lab('Tempo para cumprir'));n.push(opts([[0,'Sem'],[30,'30s'],[60,'60s'],[90,'90s']],V.timer,can,function(v){set('timer',v);}));
 }
 n.push(lab('Quem joga a seguir'));n.push(opts([['random','🎲 Sorteio'],['seq','➡️ Em ordem']],V.order,can,function(v){set('order',v);}));
 if(!local){
  n.push(lab('Máximo de jogadores'));n.push(opts([2,3,4,5,6,7,8].map(function(x){return[x,String(x)];}),V.max,can,function(v){set('max',v);}));
  n.push(lab('Entrar com a partida em andamento'));n.push(opts([[false,'🔓 Permitido'],[true,'🔒 Bloqueado']],V.lock,can,function(v){set('lock',v);}));
 }
 return n;
}
function summary(V){return h('div',{class:'chips'},[MD[V.mode][0]+' '+MD[V.mode][1]].concat(V.mode==='provavel'?[]:V.mode==='livre'?['⏱ '+(V.timer?V.timer+'s':'sem tempo')]:[LV[V.level],'🔁 '+(V.limit>=99?'∞':V.limit),'⏱ '+(V.timer?V.timer+'s':'sem tempo')],[V.order==='seq'?'➡️ Em ordem':'🎲 Sorteio']).map(function(t){return h('span',{class:'chip'},t);}));}
function hostPanel(V){
 add(h('div',{class:'card stack'},h('p',{class:'sub'},'⚙️ Configurações da sala'),roomSet(V,true,function(k,v){send({t:'set',k:k,v:v});},false)));
 var others=V.players.filter(function(p){return p.id!==V.you;});
 if(others.length)add(h('div',{class:'card stack'},h('p',{class:'sub'},'Jogadores'),others.map(function(p){
  var sb='width:auto;padding:8px 12px';
  return h('div',{class:'tbl'},h('span',{},p.emoji+' '+p.name),h('div',{class:'row',style:'flex:none;gap:6px'},
   h('button',{class:'g',style:sb,onclick:function(){ask('Tornar '+p.name+' o anfitrião?','Confirmar',function(){send({t:'host',id:p.id});});}},'👑'),
   h('button',{class:'g',style:sb,onclick:function(){ask('Remover '+p.name+' da sala? Ele(a) poderá entrar de novo.','Remover',function(){send({t:'kick',id:p.id});},true);}},'🚪'),
   h('button',{class:'g',style:sb,onclick:function(){ask('Banir '+p.name+'? Ele(a) não poderá voltar a esta sala.','Banir',function(){send({t:'ban',id:p.id});},true);}},'🚫')));}),
  h('p',{class:'small'},'👑 anfitrião · 🚪 remover · 🚫 banir')));
 if(V.bans&&V.bans.length)add(h('div',{class:'card stack'},h('p',{class:'sub'},'🚫 Banidos'),V.bans.map(function(b){return h('div',{class:'tbl'},h('span',{},b.name),h('button',{class:'g',style:'width:auto;padding:8px 12px',onclick:function(){send({t:'unban',i:b.i});}},'Desbanir'));}),h('p',{class:'small'},'O banimento vale para o aparelho ou conta da pessoa, enquanto a sala existir.')));
 if(V.phase!=='lobby')add(h('button',{class:'g',onclick:function(){ask('Encerrar a partida e voltar ao lobby? A pontuação será zerada.','Encerrar',function(){send({t:'reset'});},true);}},'Encerrar partida (volta ao lobby)'));
 add(h('button',{class:'d',onclick:function(){ask('Fechar a sala para todos os jogadores?','Fechar sala',function(){send({t:'close'});},true);}},'Fechar a sala'));
}
function spinning(V){
 var k=V.round+':'+V.turnId+':'+V.phase;
 if(k!==lastKey){lastKey=k;if(U.anim&&V.phase==='pick'&&V.players.length>=3){spinEnd=Date.now()+1300;clearInterval(spinT);spinT=setInterval(function(){spinI++;if(spinI%2===0)snd('tick');if(Date.now()>=spinEnd){clearInterval(spinT);spinT=null;}render();},90);}}
 return U.anim&&Date.now()<spinEnd&&V.phase==='pick';
}
function fx(V){
 var k=V.phase+':'+V.round;if(k===lastPh)return;lastPh=k;
 if(V.phase==='show')snd('card');
 else if(V.phase==='result'){var ok=V.res&&(V.res.kind==='poll'||V.res.ok);snd(ok?'ok':'bad');vib(ok?[20,40,20]:60);}
 else if(V.phase==='pick'&&V.you&&V.turnId===V.you){snd('ding');vib(30);}
 else if(V.phase==='write'&&V.you&&V.askerId===V.you){snd('ding');vib(30);}
}
function tag(t,c){return h('span',{class:'tag',style:'background:var(--'+c+')'},t);}
function confetti(){var e=['🎉','✨','⭐','🎊','💫'],a=[];for(var i=0;i<18;i++)a.push(h('span',{style:'left:'+rnd(96)+'%;animation-delay:'+(rnd(12)/10)+'s'},e[i%e.length]));return h('div',{class:'cf'},a);}
function pstats(c,V){
 var s=[];
 if(V.mode==='provavel')s.push('🗳️ escolhido '+c.score+'x');
 else{
  s.push('🗣️ '+c.nv+' verdade'+(c.nv===1?'':'s'));s.push('🔥 '+c.nd+' desafio'+(c.nd===1?'':'s'));
  if(c.sk)s.push('⏭ '+c.sk+' pulada'+(c.sk===1?'':'s'));
  if(V.mode!=='livre')s.push('🔁 '+c.used+(V.limit>=99?'':'/'+V.limit)+' trocas');
  if(c.streak>=2)s.push('⚡ sequência de '+c.streak);
  if(c.last)s.push('Última: '+(c.last.t==='v'?'Verdade':'Desafio')+(c.last.skip?' ⏭':c.last.ok?' ✅':' ❌'));
 }
 return h('div',{class:'stat'},s.map(function(x){return h('span',{},x);}));
}
function duel(ak,c,iAsk,local,ph){
 function av(p,cl,lb){return h('div',{class:'dv '+cl},h('div',{class:'av'+(cl==='w'?' me':''),style:'background:'+(p?p.color:'#888')},p?p.emoji:'?'),h('b',{},p?p.name:'?'),h('small',{},lb));}
 var pick=ph==='pick',nm=ak?ak.name:'o perguntador';
 var ttl=pick?(local?'🎯 '+c.name+' escolhe Verdade ou Desafio':'🎯 '+c.name+' vai escolher; '+nm+' vai escrever'):(iAsk&&!local?'✍️ É a sua vez de escrever!':'✍️ Quem escreve a pergunta:');
 var note=local?(pick?'📱 Passe o celular para '+c.name+' escolher.':'📱 Passe o celular para '+nm+' e não deixe '+c.name+' ver!'):null;
 return h('div',{class:'card duel'+(fresh?' pop':'')},h('p',{class:'sub'},ttl),
  h('div',{class:'dvrow'},av(ak,'w','ESCREVE'),h('span',{class:'arr'},'➜'),av(c,'t','RESPONDE')),
  note?h('p',{class:'small',style:'margin-top:10px'},note):null);
}
function game(V,A){
 var ps=V.players,c=ps.filter(function(p){return p.id===V.turnId;})[0]||ps[0];if(!c)return;
 var you=V.you,local=!you,mine=local||V.turnId===you,isHost=local||V.hostId===you;
 fx(V);
 var sp=spinning(V),sh=sp?ps[spinI%ps.length]:c,rem=secLeft(V),poll=V.phase==='poll'||(V.phase==='result'&&V.res&&V.res.kind==='poll');
 var chips=[h('span',{class:'chip'},'Rodada '+(V.round+1)),h('span',{class:'chip'},MD[V.mode][0]+' '+MD[V.mode][1])];
 timerEl=null;
 if(rem>0){timerEl=h('span',{class:'chip on'},'⏱ '+rem+'s');chips.push(timerEl);}
 add(h('div',{class:'chips'},chips));
 if(V.phase==='write'&&lastWriteKey!==V.round+':'+V.turnId){lastWriteKey=V.round+':'+V.turnId;wtxt='';wtype='v';}
 if(!poll&&!((V.phase==='write'||(V.phase==='pick'&&V.mode==='livre'))&&!sp)){
  add(h('div',{class:'who'},h('div',{class:'av'+(sp?' spin':(!local&&c.id===you?' me':''))+(fresh&&!sp?' pop':''),style:'background:'+sh.color},sh.emoji),sp?'🎲 Sorteando…':(V.phase==='pick'?'Escolhendo:':(V.phase==='write'?'Pergunta para:':'Vez de')),h('b',{},sh.name+(!sp&&!local&&c.id===you?' (você)':'')),sp?null:pstats(c,V)));
 }
 if(!sp){
  var ph=V.phase,pc=fresh?' pop':'';
  if(ph==='pick'){
   if(V.mode==='livre')add(duel(ps.filter(function(p){return p.id===V.askerId;})[0],c,false,local,'pick'));
   if(V.mode!=='provavel'&&V.mode!=='livre')add(opts(['leve','ousado','maluco','misto'].map(function(k){return[k,LV[k]];}),V.level,mine,A.level));
   if(!mine)add(h('div',{class:'card'},h('p',{class:'sub'},'Aguardando '+c.name+(V.mode==='provavel'?' sortear a pergunta…':' escolher…'))));
   else if(V.mode==='roleta')add(h('div',{class:'pick'},h('button',{class:'pb d one glow',onclick:function(){A.pick('r');}},h('i',{},'🎰'),'GIRAR A ROLETA',h('small',{},'O jogo escolhe por você'))));
   else if(V.mode==='provavel')add(h('div',{class:'pick'},h('button',{class:'pb v one glow',onclick:function(){A.pick('q');}},h('i',{},'🎯'),'SORTEAR PERGUNTA',h('small',{},'Todo mundo vota em segredo'))));
   else add(h('div',{class:'pick'},h('button',{class:'pb v glow',onclick:function(){A.pick('v');}},h('i',{},'🗣️'),'VERDADE',h('small',{},'Responda com sinceridade')),h('button',{class:'pb d glow',onclick:function(){A.pick('d');}},h('i',{},'🔥'),'DESAFIO',h('small',{},'Cumpra a missão'))));
  }else if(ph==='write'){
   var ak=ps.filter(function(p){return p.id===V.askerId;})[0],iAsk=local||V.askerId===you;
   add(duel(ak,c,iAsk,local,'write'));
   if(iAsk)add(h('div',{class:'card stack'},
    h('div',{style:'text-align:center'},tag(V.type==='v'?'🗣️ VERDADE: escreva uma pergunta':'🔥 DESAFIO: escreva uma missão',V.type==='v'?'v':'d')),
    h('input',{id:'wtxt',value:wtxt,maxlength:'140',placeholder:(V.type==='v'?'Escreva a pergunta para ':'Escreva o desafio para ')+c.name,oninput:function(e){wtxt=e.target.value;},onfocus:function(){wfocus=true;},onblur:function(){wfocus=false;}}),
    h('p',{class:'small'},'Capriche, mas com respeito! (até 140 letras)'),
    h('button',{class:'ok',style:'padding:18px',onclick:function(){if(wtxt.trim().length<3){toast('Escreva um pouco mais 🙂');render();return;}A.write(V.type,wtxt);}},'Enviar ▶')));
   else add(h('div',{class:'card'},h('p',{class:'sub'},'Aguardando '+(ak?ak.name:'alguém')+' escrever para '+c.name+'…')));
  }else if(ph==='show'||ph==='vote'){
   var wr=V.mode==='livre'?ps.filter(function(p){return p.id===V.askerId;})[0]:null;
   add(h('div',{class:'card'+pc,style:'text-align:center'},tag(V.type==='v'?'VERDADE':'DESAFIO',V.type==='v'?'v':'d'),h('div',{class:'big'},V.text),V.mode==='livre'?h('p',{class:'small'},'✍️ Escrito por '+(wr?wr.emoji+' '+wr.name:'um jogador que saiu')):null));
   if(ph==='show'){
    if(mine)add(h('div',{class:'row'},V.mode==='livre'?null:h('button',{class:'g',disabled:c.left===0,onclick:A.swap},'↻ Trocar'+(c.left==null?'':' ('+c.left+')')),h('button',{class:'g',onclick:function(){if(V.mode==='livre')A.skip();else ask('Pular custa 1 ponto. Pular mesmo?','Pular',A.skip,true);}},V.mode==='livre'?'🚫 Recusar':'⏭ Pular'),h('button',{class:'ok',style:'padding:18px',onclick:A.done},V.mode==='juri'?'✓ Terminei':(V.mode==='livre'?'✓ Respondi':'✓ Feito'))));
    else add(h('p',{class:'small'},'Aguardando '+c.name+' cumprir…'));
   }else{
    var canV=local||V.pend.indexOf(you)>=0;
    if(canV)add(h('div',{class:'card stack'},h('p',{class:'sub'},(local?'O grupo decide: ':'')+c.name+' cumpriu?'),h('div',{class:'row'},h('button',{class:'ok',style:'padding:20px',onclick:function(){A.vote(true);}},'👍 Cumpriu'),h('button',{class:'d',style:'padding:20px',onclick:function(){A.vote(false);}},'👎 Não'))));
    else add(h('p',{class:'small'},V.turnId===you?'O grupo está votando… ('+V.pend.length+' faltam)':'Voto enviado. Faltam '+V.pend.length+'.'));
   }
  }else if(ph==='poll'){
   add(h('div',{class:'card'+pc,style:'text-align:center'},tag('VOTAÇÃO','v'),h('div',{class:'big'},V.text)));
   var voter=local?V.pend[0]:(V.pend.indexOf(you)>=0?you:null);
   if(voter){add(h('p',{class:'sub'},local?'📱 Passe o celular para '+ps.filter(function(p){return p.id===voter;})[0].name+' votar em segredo':'Em quem você vota?'));
    add(h('div',{class:'stack'},ps.filter(function(p){return p.id!==voter;}).map(function(p){return h('button',{class:'g',style:'border-color:'+p.color+';padding:16px',onclick:function(){A.voteT(voter,p.id);}},p.emoji+' '+p.name);})));}
   else add(h('p',{class:'small'},'Voto enviado. Faltam '+V.pend.length+'.'));
  }else if(ph==='result'){
   var r=V.res||{};
   if(r.kind==='juri'){
    if(fresh&&r.ok&&U.anim)add(confetti());
    add(h('div',{class:'card'+pc,style:'text-align:center'},tag(V.type==='v'?'VERDADE':'DESAFIO',V.type==='v'?'v':'d'),h('div',{class:'big'},V.text),h('p',{class:'sub'},(r.ok?'✅ Aprovado! +1 ponto':'❌ Reprovado')+' · 👍 '+r.yes+' · 👎 '+r.no)));
   }else{
    if(fresh&&U.anim)add(confetti());
    add(h('div',{class:'card'+pc,style:'text-align:center'},tag('RESULTADO','v'),h('div',{class:'big'},V.text)));
    var tot=Math.max.apply(null,[1].concat(ps.map(function(p){return r.tally[p.id]||0;})));
    add(h('div',{class:'card stack'},ps.slice().sort(function(a,b){return(r.tally[b.id]||0)-(r.tally[a.id]||0);}).map(function(p){var n=r.tally[p.id]||0,top=r.top.indexOf(p.id)>=0;return h('div',{},h('div',{class:'tbl'},h('span',{},(top?'👑 ':'')+p.emoji+' '+p.name),h('b',{},n+' voto'+(n===1?'':'s'))),h('div',{class:'bar2'},h('i',{style:'width:'+Math.round(n/tot*100)+'%;background:'+p.color})));})));
    if(r.top.length)add(h('p',{class:'small'},'Quem recebeu mais votos responde ou cumpre um mini desafio escolhido pelo grupo!'));
   }
   if(mine||isHost)add(h('button',{class:'ok',style:'padding:18px',onclick:A.next},'Continuar ▶'+(rem?' ('+rem+'s)':'')));
   else add(h('p',{class:'small'},'Continuando em '+rem+'s…'));
  }
 }
 add(h('div',{class:'chips'},ps.map(function(p){var wr0=(V.phase==='write'||(V.phase==='pick'&&V.mode==='livre'))&&p.id===V.askerId&&!sp;return h('span',{class:'pl'+(p.id===c.id&&!sp&&!poll?' on':'')+(wr0?' wr':''),style:'border-color:'+p.color},(wr0?'✍️ ':'')+p.emoji+' '+p.name+' · '+p.score);})));
 add(h('p',{class:'small'},'Combinado: ninguém é obrigado a fazer o que não quiser.'));
 if(isHost)add(h('button',{class:'g',onclick:function(){showSet=true;render();}},'⚙️ Configurações da sala'));
}
function acctCard(){
 if(acct)add(h('div',{class:'card stack'},h('p',{class:'sub'},'👤 '+acct.name),h('p',{class:'small'},'Verdades: '+acct.v+' · Desafios: '+acct.d),
  h('div',{class:'row'},h('button',{class:'g',onclick:function(){ask('Sair da conta?','Sair',function(){var t=tok;acct=null;tok=null;user='';pass='';sv('vod_tok',null);resetTema();openWS(function(){send({t:'logout',token:t});});render();});}},'Sair da conta'),h('button',{class:'g',onclick:function(){scr='del';msg='';info='';pass='';render();}},'Excluir conta'))));
 else add(h('div',{class:'card'},h('button',{class:'g',onclick:function(){scr='auth';msg='';info='';user='';pass='';openWS();render();}},'👤 Entrar ou criar conta (opcional)')));
}
function xpCard(){
 var x=xp(),nx=TM.filter(function(t){return t[3]>x;})[0],pv=TM.filter(function(t){return t[3]<=x;}).pop();
 add(h('div',{class:'card stack'},h('p',{class:'sub'},'⭐ '+x+' XP'),nx?h('div',{class:'xpbar'},h('i',{style:'width:'+Math.round((x-pv[3])/(nx[3]-pv[3])*100)+'%'})):null,
  h('p',{class:'small'},nx?'Próximo tema: '+nx[1]+' '+nx[2]+' ('+nx[3]+' XP)':'Todos os temas desbloqueados! 🎉')));
}
function toggle(label,key,extra){return h('div',{class:'tbl'},h('span',{},label),h('button',{class:U[key]?'ok':'g',style:'width:90px;padding:8px',onclick:function(){U[key]=!U[key];applyCfg();if(extra)extra();render();}},U[key]?'Ligado':'Desligado'));}

/* ---------- telas ---------- */
function render(){
 var st=scr==='room'&&S?S:(scr==='lgame'&&L?L:null),key=scr+(st?':'+st.phase+':'+st.round+':'+st.turnId:'');
 fresh=key!==rk;rk=key;
 app.textContent='';app.className=(fresh?'in ':'')+(scr!=='menu'?'hb':'');
 if(note)add(h('div',{class:'toast'},note));
 if(scr!=='menu')add(h('button',{class:'backTop','aria-label':'Voltar',onclick:backAction},'←'));
 title();
 if(scr==='menu'){
  add(h('p',{class:'sub'},'De 2 a 8 jogadores'));
  if(info)add(h('p',{class:'small'},info));
  if(msg)add(h('p',{class:'err'},msg));
  add(h('div',{class:'stack menu'},h('button',{class:'ok',onclick:function(){scr='play';msg='';render();}},'▶ Jogar'),h('button',{onclick:function(){scr='how';render();}},'📖 Como jogar'),h('button',{class:'d',onclick:function(){scr='cred';render();}},'⭐ Créditos'),h('button',{class:'g',onclick:function(){scr='cfg';render();}},'⚙️ Configurações')));
  xpCard();acctCard();
 }
 else if(scr==='play'){
  add(h('div',{class:'card stack'},h('button',{onclick:function(){L=Engine.newRoom('local');if(acct&&!lset.names[0])lset.names[0]=acct.name;scr='lsetup';render();}},'📱 Jogar no mesmo aparelho'),h('p',{class:'small'},'Passem o celular a cada rodada.')));
  add(h('div',{class:'card stack'},h('button',{class:'d',onclick:function(){scr='join';msg='';openWS();render();}},'🌐 Jogar online com amigos'),h('p',{class:'small'},'Cada um no seu celular, na mesma sala.')));
 }
 else if(scr==='how'){
  add(h('div',{class:'card how'},h('p',{},'🎯 ',h('b',{},'Objetivo: '),'se divertir e conhecer melhor o grupo. Na sua vez, responda uma pergunta (Verdade) ou cumpra uma missão (Desafio).'),
   h('p',{},'🔁 ',h('b',{},'Trocar: '),'sorteia outra carta, mas cada jogador tem um limite de trocas por partida. ',h('b',{},'Pular '),'custa 1 ponto.'),
   h('p',{},'⏱ ',h('b',{},'Tempo: '),'o anfitrião pode ligar um limite para cumprir. Se acabar, perde 1 ponto.'),
   h('p',{},'🎲 ',h('b',{},'Vez: '),'com 3 ou mais jogadores a vez é sorteada, sem repetir a mesma pessoa em seguida.'),
   h('p',{},'⭐ ',h('b',{},'XP: '),'cada Verdade cumprida dá 5 XP e cada Desafio dá 10 XP. Com XP você desbloqueia novos temas em Configurações.')));
  add(h('div',{class:'card how'},h('p',{},h('b',{},'Modos de jogo')),
   Object.keys(MD).map(function(k){return h('p',{},MD[k][0]+' ',h('b',{},MD[k][1]+': '),MD[k][2]);})));
  add(h('div',{class:'card how'},h('p',{},h('b',{},'Online')),h('p',{},'Todos entram com o mesmo código de sala. Quem cria a sala é o anfitrião (★) e controla as configurações, pode remover ou banir jogadores. Se o anfitrião sair e houver mais de 2 pessoas, outra vira anfitrião; com só 2, a sala fecha.'),h('p',{},'Combinado do grupo: ninguém é obrigado a fazer o que não quiser. Respeitem os limites uns dos outros.')));
 }
 else if(scr==='cred'){
  add(h('div',{class:'card how',style:'text-align:center'},h('p',{},h('b',{},'Verdade ou Desafio')),h('p',{},'Criado em conversa com o Claude, da Anthropic.'),h('p',{},'Perguntas, desafios, visual e sons feitos especialmente para este jogo. Os sons são gerados no próprio aparelho, sem arquivos de terceiros.'),h('p',{},'Obrigado por jogar! 🎉')));
 }
 else if(scr==='cfg'){
  add(h('div',{class:'card stack'},h('p',{class:'sub'},'Som e vibração'),toggle('🔊 Sons','snd'),
   h('div',{class:'tbl'},h('span',{},'Volume'),h('input',{type:'range',min:'0',max:'100',value:String(Math.round(U.vol*100)),style:'width:55%',oninput:function(e){U.vol=Number(e.target.value)/100;applyCfg();}})),
   h('button',{class:'g',onclick:function(){snd('ok');}},'▶ Testar som'),toggle('📳 Vibração','vib',function(){vib(30);})));
  add(h('div',{class:'card stack'},h('p',{class:'sub'},'Visual'),toggle('✨ Animações','anim'),lab('Tamanho do texto'),opts([['p','Pequeno'],['m','Normal'],['g','Grande']],U.txt,true,function(v){U.txt=v;applyCfg();render();}),
   lab('Tema · ⭐ '+xp()+' XP'),
   h('div',{class:'opt'},TM.map(function(t){var ok=xp()>=t[3];return h('button',{class:(U.tema===t[0]?'':'g')+(ok?'':' lock'),onclick:function(){if(!ok){toast('🔒 Faltam '+(t[3]-xp())+' XP para desbloquear '+t[2]);render();return;}U.tema=t[0];applyCfg();render();}},(ok?t[1]:'🔒')+' '+t[2]+(ok?'':' · '+t[3]+' XP'));})),
   h('p',{class:'small'},'Ganhe XP cumprindo Verdades (5) e Desafios (10).')));
  add(h('button',{class:'g',onclick:function(){ask('Restaurar todas as configurações para o padrão?','Restaurar',function(){for(var k in DEF)U[k]=DEF[k];applyCfg();render();});}},'Restaurar padrão'));
 }
 else if(scr==='auth'){
  add(h('div',{class:'card stack'},h('p',{class:'sub'},'Entre ou crie uma conta'),
   h('input',{value:user,maxlength:'20',placeholder:'Usuário',autocomplete:'username',autocapitalize:'none',oninput:function(e){user=e.target.value;}}),
   h('input',{type:'password',value:pass,maxlength:'64',placeholder:'Senha (mínimo 6)',autocomplete:'current-password',oninput:function(e){pass=e.target.value;}}),
   h('p',{class:'small'},'A senha é guardada de forma protegida e você pode excluir a conta quando quiser.')));
  if(msg)add(h('p',{class:'err'},msg));
  add(h('div',{class:'row'},h('button',{class:'ok',onclick:function(){msg='';openWS(function(){send({t:'login',user:user,pass:pass});});}},'Entrar'),h('button',{onclick:function(){msg='';openWS(function(){send({t:'register',user:user,pass:pass});});}},'Criar conta')));
 }
 else if(scr==='del'){
  add(h('div',{class:'card stack'},h('p',{class:'sub'},'Excluir a conta '+(acct?acct.name:'')+'?'),h('p',{class:'small'},'Isso apaga a conta, as estatísticas e o XP da conta de forma definitiva. Digite sua senha para confirmar.'),
   h('input',{type:'password',value:pass,placeholder:'Sua senha',oninput:function(e){pass=e.target.value;}})));
  if(msg)add(h('p',{class:'err'},msg));
  add(h('button',{class:'d',onclick:function(){msg='';ask('Excluir a conta para sempre? Não dá para desfazer.','Excluir',function(){openWS(function(){send({t:'delete',pass:pass});});},true);}},'Excluir definitivamente'));
 }
 else if(scr==='lsetup'&&L){
  add(h('div',{class:'card stack'},h('p',{class:'sub'},'Quem vai jogar? (2 a 8)'),
   lset.names.map(function(n,i){return h('div',{class:'row'},h('button',{class:'g emo',onclick:function(){lset.emo[i]=EMO[(EMO.indexOf(lset.emo[i])+1)%EMO.length];render();}},lset.emo[i]),h('input',{value:n,maxlength:'20',placeholder:'Jogador '+(i+1),oninput:function(e){lset.names[i]=e.target.value;}}));}),
   h('div',{class:'row'},h('button',{class:'g',disabled:lset.names.length>=8,onclick:function(){lset.names.push('');lset.emo.push(EMO[lset.names.length-1]);render();}},'+ Jogador'),h('button',{class:'g',disabled:lset.names.length<=2,onclick:function(){lset.names.pop();lset.emo.pop();render();}},'− Jogador')),
   h('p',{class:'small'},'Toque no emoji para trocar o avatar.')));
  add(h('div',{class:'card stack'},roomSet(Engine.view(L,null),true,function(k,v){Engine.setOpt(L,k,v);render();},true)));
  add(h('button',{class:'ok',onclick:function(){lstart();render();}},'Começar'));
 }
 else if(scr==='lgame'&&L){if(showSet)localPanel();else game(Engine.view(L,null),LA);}
 else if(scr==='join'){
  add(h('div',{class:'card stack'},
   acct?h('p',{class:'sub'},'Jogando como 👤 '+acct.name):h('input',{value:me.name,maxlength:'20',placeholder:'Seu nome',oninput:function(e){me.name=e.target.value;}}),
   h('input',{value:code,maxlength:'12',placeholder:'Código da sala (ex.: pizza7)',autocapitalize:'none',oninput:function(e){code=e.target.value;}}),
   lab('Avatar'),
   h('div',{class:'chips'},EMO.map(function(e){return h('button',{class:'sw'+(me.emoji===e?' on':''),style:'background:var(--card);font-size:18px',onclick:function(){me.emoji=e;render();}},e);})),
   lab('Cor'),
   h('div',{class:'chips'},COL.map(function(c){return h('button',{class:'sw'+(me.color===c?' on':''),style:'background:'+c,onclick:function(){me.color=c;render();}});})),
   h('p',{class:'small'},'Todos digitam o mesmo código para entrar na mesma sala.')));
  if(msg)add(h('p',{class:'err'},msg));
  add(h('button',{class:'ok',onclick:function(){
   if((!acct&&!me.name.trim())||!code.trim()){msg='Digite seu nome e um código de sala.';render();return;}
   msg='';sv('vod_me',me);var m={t:'join',name:me.name.trim(),code:code,emoji:me.emoji,color:me.color,dev:dev};openWS(function(){send(m);});}},'Entrar na sala'));
 }
 else if(scr==='room'&&S){
  var host=S.hostId===S.you;
  if(host&&(showSet||S.phase==='lobby')){
   if(S.phase==='lobby')add(h('div',{class:'card stack'},h('p',{class:'sub'},'Sala: '+S.code),h('div',{class:'chips'},S.players.map(function(p){return h('span',{class:'pl',style:'border-color:'+p.color},p.emoji+' '+p.name+(p.id===S.you?' (você)':'')+(p.id===S.hostId?' ★':''));})),h('p',{class:'small'},S.players.length+' de '+S.max+' jogadores · compartilhe o código com os amigos')));
   hostPanel(S);
   if(S.phase==='lobby')add(h('button',{class:'ok',style:'padding:18px',disabled:S.players.length<2,onclick:function(){showSet=false;send({t:'start'});}},S.players.length<2?'Aguardando mais jogadores…':'Começar'));
   else add(h('button',{class:'ok',onclick:function(){showSet=false;render();}},'Voltar ao jogo'));
  }
  else if(S.phase==='lobby'){
   add(h('div',{class:'card stack'},h('p',{class:'sub'},'Sala: '+S.code),h('div',{class:'chips'},S.players.map(function(p){return h('span',{class:'pl',style:'border-color:'+p.color},p.emoji+' '+p.name+(p.id===S.you?' (você)':'')+(p.id===S.hostId?' ★':''));})),h('p',{class:'small'},S.players.length+' de '+S.max+' jogadores')));
   add(h('div',{class:'card stack'},h('p',{class:'sub'},'Configurações (definidas pelo anfitrião)'),summary(S)));
   add(h('button',{class:'ok',disabled:true},'Aguardando o anfitrião (★) começar…'));
  }
  else game(S,OA);
 }
 else{scr='menu';render();return;}
 if(dlg)add(h('div',{class:'ov'},h('div',{class:'dlg card'},h('p',{},dlg.text),h('div',{class:'row'},h('button',{class:'g',onclick:function(){dlg=null;render();}},'Cancelar'),h('button',{class:dlg.danger?'d':'ok',onclick:function(){var f=dlg.fn;dlg=null;render();f();}},dlg.label)))));
 syncHist();
 if(wfocus){var we=document.getElementById('wtxt');if(we&&we.focus){try{we.focus();we.setSelectionRange(we.value.length,we.value.length);}catch(e){}}}
}
setInterval(function(){
 var V=scr==='room'&&S&&S.phase!=='lobby'?S:(scr==='lgame'&&L?Engine.view(L,null):null);
 if(!V||!V.ms||showSet)return;V._t=V._t||Date.now();var s=secLeft(V);
 if(s!==lastSec){lastSec=s;if(V.phase==='write'&&(scr==='lgame'||V.askerId===V.you)&&timerEl)timerEl.textContent='⏱ '+s+'s';else render();}
},400);
render();
if(tok)openWS();
})();
</script>
</body>
</html>
`.replace('__CFG__', () => JSON.stringify({ P, POLL, EMO, COL }).replace(/</g, '\\u003c')).replace('__ENGINE__', () => makeEngine.toString());
const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(PAGE);
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });
wss.on('connection', (ws, req) => {
  const xf = req && req.headers && req.headers['x-forwarded-for'];
  ws.ip = (xf ? String(xf).split(',')[0].trim() : req && req.socket && req.socket.remoteAddress) || 'x';
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    try {
      const m = JSON.parse(raw.toString());
      if (!m || typeof m !== 'object') return;
      if (['resume', 'logout', 'register', 'login', 'delete'].includes(m.t)) handleAuth(ws, m); else handle(ws, m);
    } catch (e) {}
  });
  ws.on('close', () => leave(ws));
  ws.on('error', () => {});
});
// A cada 10s: derruba conexões que não respondem e limpa jogadores fantasmas das salas.
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch (e) {} }
  for (const room of Array.from(rooms.values())) for (const p of room.players.slice()) if (p.ref.readyState !== 1) leave(p.ref);
}, 10000);
server.listen(PORT, () => console.log('Verdade ou Desafio rodando na porta ' + PORT));
