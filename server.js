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
function authOk(ws, key, token) { ws.user = key; const u = DB.users[key]; out(ws, { t: 'auth', name: u.name, v: u.v, d: u.d, token }); }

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
      DB.users[key] = { name, salt, hash: hashPw(pw, salt), v: 0, d: 0, created: Date.now() };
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
  var MODES = ['classico', 'roleta', 'juri', 'provavel'], SWOPT = [1, 2, 3, 5, 99], TIMERS = [0, 30, 60, 90];
  function newRoom(code) {
    return { code: code, players: [], phase: 'lobby', mode: 'classico', level: 'leve', type: null, text: '', turnId: null, hostId: null, decks: {}, round: 0, limit: 3, timer: 0, max: 8, order: 'random', lock: false, votes: {}, voters: [], res: null, deadline: 0, tm: null };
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
  function toPick(room) { room.phase = 'pick'; room.type = null; room.text = ''; room.votes = {}; room.voters = []; room.res = null; }
  function advance(room) { clearTm(room); room.round++; room.turnId = nextTurnId(room); toPick(room); }
  function resetGame(room) { clearTm(room); toPick(room); room.phase = 'lobby'; room.round = 0; room.players.forEach(function (p) { p.score = 0; p.swaps = 0; }); }
  function enterShow(room, type, text) {
    room.type = type; room.text = text; room.phase = 'show';
    if (room.timer > 0) setTm(room, room.timer * 1000, function () { timeUp(room); }); else clearTm(room);
  }
  function timeUp(room) {
    if (room.phase !== 'show') return;
    var p = byId(room, room.turnId); if (p) p.score--;
    env.notice(room, '⏰ Acabou o tempo de ' + (p ? p.name : '') + '!');
    advance(room);
  }
  function toResult(room) { room.phase = 'result'; setTm(room, 8000, function () { if (room.phase === 'result') advance(room); }); }
  function resolveVote(room) {
    var yes = 0, no = 0;
    Object.keys(room.votes).forEach(function (k) { if (room.votes[k]) yes++; else no++; });
    var ok = yes >= no, p = byId(room, room.turnId);
    if (ok && p) { p.score++; env.stat(p, room.type); }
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
  function canJoin(room) {
    if (room.players.length >= room.max) return 'Sala cheia (' + room.max + ' jogadores).';
    if (room.lock && room.phase !== 'lobby') return 'A partida já começou e a sala está fechada para novos jogadores.';
    return null;
  }
  function add(room, o) {
    var name = o.name, n = 2;
    while (room.players.some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); })) name = o.name.slice(0, 16) + ' ' + (n++);
    var p = { id: o.id, name: name, emoji: o.emoji, color: o.color, score: 0, swaps: 0, ref: o.ref };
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
      else if (wasTurn) { clearTm(room); room.turnId = room.players[env.rint(room.players.length)].id; toPick(room); }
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
      resetGame(room); room.phase = 'pick';
      room.turnId = room.order === 'seq' ? room.players[0].id : room.players[env.rint(room.players.length)].id;
      return true;
    }
    if (t === 'reset') { if (!host || ph === 'lobby') return false; resetGame(room); return true; }
    if (t === 'close') { if (!host) return false; clearTm(room); env.closeRoom(room, 'O anfitrião fechou a sala.'); return true; }
    if (t === 'kick' || t === 'host') {
      var tg = byId(room, m.id); if (!host || !tg || tg.id === id) return false;
      if (t === 'host') { room.hostId = tg.id; env.notice(room, '👑 ' + tg.name + ' agora é o anfitrião.'); return true; }
      env.kicked(tg, room); remove(room, tg.id); return true;
    }
    if (t === 'level') {
      if (ph === 'pick' && myTurn && room.mode !== 'provavel' && (m.level === 'misto' || LV.indexOf(m.level) >= 0)) { room.level = m.level; return true; }
      return false;
    }
    if (t === 'pick') {
      if (ph !== 'pick' || !myTurn) return false;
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
      if (ph !== 'show' || !myTurn || me.swaps >= room.limit) re
