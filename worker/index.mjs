import bank from './bank.json' with { type: 'json' };

const points = { dunk: 10, layup: 25, jumpshot: 50, three: 100, half: 200 };
const bonus = { layup: 10, jumpshot: 15, three: 20, half: 30 };
const STEAL_WINDOW_MS = 6000;
const QUEUE_WAIT_MS = 10_000;
const QUEUE_TICKET_TTL_MS = 86_400_000;
const RECONNECT_MS = 15_000;
const QUESTION_BANK_VERSION = 2;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const all = [...bank.names, ...bank.history];
function questionAt(state, index = state.deck[state.round]) {
  // Matches saved before the date-range expansion still use their original questions.
  const previous = state.questionBankVersion ? undefined : bank.legacyHistory[index - bank.names.length];
  return previous ?? all[index];
}
const random = size => crypto.getRandomValues(new Uint32Array(1))[0] % size;
function deck() {
  const names = bank.names.map((_, i) => i);
  const draw = list => list.splice(random(list.length), 1)[0];
  const selected = [draw(names), draw(names)];
  const byLeague = new Map();
  bank.history.forEach((question, index) => {
    const league = question.league || 'nba';
    if (!byLeague.has(league)) byLeague.set(league, []);
    byLeague.get(league).push(bank.names.length + index);
  });
  for (let i = 0; i < 5; i++) {
    const league = draw([...byLeague.keys()]);
    const possible = byLeague.get(league);
    selected.push(draw(possible));
    if (!possible.length) byLeague.delete(league);
  }
  return selected;
}
function accepted(question, text) {
  const key = normalize(text);
  if (!key || key.length > 64) return null;
  for (const [name, tier, aliases = []] of question.answers) {
    const shared = question.team ? [] : bank.aliases[name] || [];
    if ([name, ...aliases, ...shared].some(value => normalize(value) === key)) return { name, tier, points: points[tier] };
  }
  return null;
}
function awardRound({ answers, steal, stealSeat }, higherOnly = true) {
  const [blue, red] = answers.map(answer => answer?.points ?? 0);
  if (steal && stealSeat !== null) {
    const stealBonus = bonus[steal.tier] ?? 0;
    return stealSeat === 0 ? [blue + stealBonus, 0] : [0, red + stealBonus];
  }
  if (!higherOnly) return [blue, red];
  return [blue > red ? blue : 0, red > blue ? red : 0];
}
function roundReceipt(state, round) {
  const played = state.history?.[round];
  if (!played) return { answers: [null, null], steal: null, stealSeat: null, roundPoints: [0, 0] };
  // Saved rounds before this rule change awarded both base answers.
  return { ...played, roundPoints: played.roundPoints ?? awardRound(played, false) };
}
function publicState(state, seat) {
  const q = questionAt(state);
  const reveal = state.phase === 'reveal' || state.phase === 'done';
  return {
    matchId: state.id, seat, bot: state.bot, phase: state.phase, round: state.round, serverNow: Date.now(),
    deadline: state.deadline, scores: state.scores, prompt: q?.prompt, hint: q?.hint,
    team: !!q?.team, submitted: state.answers.map(Boolean),
    answers: state.answers.map((a, i) => reveal || i === seat ? a : state.phase === 'counter' ? a && { tier: a.tier, points: a.points } : null),
    roundPoints: state.phase === 'reveal' ? roundReceipt(state, state.round).roundPoints : null,
    stealSeat: state.stealSeat,
    steal: reveal && state.steal ? { ...state.steal, bonus: bonus[state.steal.tier] } : null,
    winner: state.winner ?? null,
  };
}
function chooseBot(state) {
  if (!state.bot) return;
  const q = questionAt(state);
  const [name, tier] = q.answers[random(q.answers.length)];
  state.answers[1] = { name, tier, points: points[tier] };
}
function isHumanSeat(state, seat) {
  return seat === 0 || (seat === 1 && !state.bot);
}
function settleForfeit(state, now) {
  const forfeiter = state.disconnectedUntil.findIndex(until => until && until <= now);
  if (forfeiter < 0) return false;
  state.phase = 'done';
  state.winner = 1 - forfeiter;
  state.deadline = null;
  return true;
}
export class Match {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/init') {
      const { id, tickets, bot } = await request.json();
      const existing = await this.ctx.storage.get('state');
      if (existing) {
        const sameMatch = existing.id === id && existing.bot === bot && existing.tickets.every((ticket, seat) => ticket === tickets[seat]);
        return sameMatch ? Response.json({ ok: true }) : new Response('match conflict', { status: 409 });
      }
      const now = Date.now();
      const state = { id, tickets, bot, questionBankVersion: QUESTION_BANK_VERSION, deck: deck(), history: [], round: 0, phase: 'answer', deadline: now + 25000, scores: [0, 0], answers: [null, null], steal: null, stealSeat: null, disconnectedUntil: [now + RECONNECT_MS, bot ? null : now + RECONNECT_MS] };
      chooseBot(state);
      await this.save(state);
      return Response.json({ ok: true });
    }
    const state = await this.ctx.storage.get('state');
    if (!state) return new Response('match missing', { status: 404 });
    const ticket = url.searchParams.get('ticket');
    if (!ticket) return new Response('forbidden', { status: 403 });
    const seat = state.tickets.indexOf(ticket);
    if (!isHumanSeat(state, seat)) return new Response('forbidden', { status: 403 });
    if (request.method === 'GET' && url.pathname === '/review') {
      if (state.phase !== 'done') return new Response('match in progress', { status: 409 });
      return Response.json({ scores: state.scores, winner: state.winner, questions: state.deck.map((index, round) => {
        const question = questionAt(state, index);
        return {
          prompt: question.prompt,
          answers: question.answers.map(([name, tier]) => [name, tier]),
          played: roundReceipt(state, round),
        };
      }) });
    }
    if (request.headers.get('Upgrade') === 'websocket') {
      if (this.ctx.getWebSockets().some(ws => ws.readyState === WebSocket.OPEN && ws.deserializeAttachment()?.seat === seat)) {
        return new Response('seat already connected', { status: 409 });
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ seat });
      const forfeited = state.phase !== 'done' && settleForfeit(state, Date.now());
      state.disconnectedUntil[seat] = null;
      await this.save(state);
      if (forfeited) this.broadcast(state);
      else server.send(JSON.stringify(publicState(state, seat)));
      return new Response(null, { status: 101, webSocket: client });
    }
    return Response.json(publicState(state, seat));
  }
  async save(state) {
    await this.ctx.storage.put('state', state);
    const next = [state.deadline, ...state.disconnectedUntil.filter(Boolean)].filter(Boolean);
    if (next.length) await this.ctx.storage.setAlarm(Math.min(...next));
  }
  broadcast(state) {
    for (const ws of this.ctx.getWebSockets()) {
      const seat = ws.deserializeAttachment()?.seat;
      try {
        if (isHumanSeat(state, seat)) ws.send(JSON.stringify(publicState(state, seat)));
        else ws.close(1008, 'Invalid player seat');
      } catch { /* reconnect will resync */ }
    }
  }
  async webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > 1024) return;
    const connection = ws.deserializeAttachment();
    if (!connection) return;
    const now = Date.now();
    const windowStart = Math.floor(now / 1000);
    const requests = connection.windowStart === windowStart ? connection.requests + 1 : 1;
    if (requests > 8) return;
    ws.serializeAttachment({ seat: connection.seat, windowStart, requests });
    const { seat } = connection;
    let payload; try { payload = JSON.parse(message); } catch { return; }
    if (typeof payload?.answer !== 'string' || payload.answer.length > 64) return;
    const state = await this.ctx.storage.get('state');
    if (!state || !isHumanSeat(state, seat) || now >= state.deadline) return;
    const answering = state.phase === 'answer';
    if (answering ? state.answers[seat] : state.phase !== 'counter' || state.stealSeat !== seat || state.steal) return;
    const match = accepted(questionAt(state), payload.answer);
    if (!match) { ws.send(JSON.stringify({ error: 'Answer not in the bank. Try again.' })); return; }
    if (answering) {
      state.answers[seat] = match;
    } else if (match.points > (state.answers[1 - seat]?.points || 0) && !state.answers.some(answer => answer?.name === match.name)) {
      state.steal = match;
      this.settle(state, now);
    } else {
      ws.send(JSON.stringify({ error: 'That answer cannot steal this shot.' }));
      return;
    }
    await this.save(state); this.broadcast(state);
  }
  async webSocketClose(ws, code, reason) {
    if (code !== 1006) {
      // Complete the close handshake on hibernating sockets before the client reconnects.
      if (code >= 1000 && code < 5000 && ![1004, 1005, 1015].includes(code)) ws.close(code, reason);
      else ws.close();
    }
    const seat = ws.deserializeAttachment()?.seat;
    const state = await this.ctx.storage.get('state');
    if (!state || state.phase === 'done' || !isHumanSeat(state, seat)) return;
    if (this.ctx.getWebSockets().some(other => other !== ws && other.readyState === WebSocket.OPEN && other.deserializeAttachment()?.seat === seat)) return;
    state.disconnectedUntil[seat] = Date.now() + RECONNECT_MS;
    await this.save(state); this.broadcast(state);
  }
  async alarm() {
    const state = await this.ctx.storage.get('state');
    if (!state || state.phase === 'done') return;
    const now = Date.now();
    if (settleForfeit(state, now)) {
      await this.save(state);
      this.broadcast(state);
      return;
    }
    if (now >= state.deadline && state.phase === 'answer') {
      const a = state.answers.map(answer => answer?.points || 0);
      state.stealSeat = a[0] === a[1] || Math.max(...a) === 200 ? null : a[0] < a[1] ? 0 : 1;
      if (state.stealSeat !== null) {
        state.phase = 'counter'; state.deadline = now + STEAL_WINDOW_MS;
        if (state.bot && state.stealSeat === 1) {
          const q = questionAt(state);
          const [name, tier] = q.answers[random(q.answers.length)];
          if (points[tier] > a[0] && !state.answers.some(answer => answer?.name === name)) {
            state.steal = { name, tier, points: points[tier] };
            this.settle(state, now);
          }
        }
      } else this.settle(state, now);
    } else if (now >= state.deadline && state.phase === 'counter') this.settle(state, now);
    else if (now >= state.deadline && state.phase === 'reveal') {
      if (++state.round === 7) { state.phase = 'done'; state.winner = state.scores[0] === state.scores[1] ? -1 : state.scores[0] > state.scores[1] ? 0 : 1; state.deadline = null; }
      else { state.phase = 'answer'; state.deadline = now + 25000; state.answers = [null, null]; state.steal = null; state.stealSeat = null; chooseBot(state); }
    }
    await this.save(state); this.broadcast(state);
  }
  settle(state, now) {
    const roundPoints = awardRound(state);
    roundPoints.forEach((points, seat) => { state.scores[seat] += points; });
    state.history ||= [];
    state.history[state.round] = { answers: state.answers, steal: state.steal, stealSeat: state.stealSeat, roundPoints };
    state.phase = 'reveal';
    state.deadline = now + (state.answers.some(Boolean) || state.steal ? 4750 : 3500);
  }
}
export class Queue {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  reserve(entries, tickets) {
    const assignment = { id: crypto.randomUUID(), tickets, bot: tickets[1] === null };
    for (const ticket of tickets) {
      if (ticket) Object.assign(entries[ticket], { match: assignment.id, assignment });
    }
  }
  async fetch(request) {
    const url = new URL(request.url);
    const joining = request.method === 'POST' && url.pathname === '/join';
    const ticket = joining ? crypto.randomUUID() : url.searchParams.get('ticket');
    if (!ticket || !UUID.test(ticket)) return new Response('missing ticket', { status: 404 });

    const storage = this.ctx.storage;
    // Commit both seats together before making any calls to the Match object.
    const entry = storage.transactionSync(() => {
      let queue = storage.kv.get('queue') ?? [];
      let entries = storage.kv.get('entries') ?? {};
      const now = Date.now();
      if (joining) {
        entries = Object.fromEntries(Object.entries(entries).filter(([, entry]) => now - entry.at < QUEUE_TICKET_TTL_MS));
        queue = queue.filter(waiting => entries[waiting] && !entries[waiting].match && now - entries[waiting].at < QUEUE_WAIT_MS);
        const other = queue.shift();
        entries[ticket] = { at: now };
        if (other) this.reserve(entries, [other, ticket]);
        else queue.push(ticket);
      } else if (!entries[ticket] || now - entries[ticket].at >= QUEUE_TICKET_TTL_MS) {
        return null;
      } else if (request.method === 'DELETE') {
        queue = queue.filter(waiting => waiting !== ticket);
        delete entries[ticket];
      } else if (!entries[ticket].match && now - entries[ticket].at >= QUEUE_WAIT_MS) {
        queue = queue.filter(waiting => waiting !== ticket);
        this.reserve(entries, [ticket, null]);
      } else {
        return entries[ticket];
      }
      storage.kv.put('queue', queue);
      storage.kv.put('entries', entries);
      return entries[ticket] ?? null;
    });

    if (request.method === 'DELETE') return Response.json({ cancelled: true });
    if (!entry) return new Response('missing ticket', { status: 404 });
    if (entry.assignment) {
      try {
        await storage.sync();
        const stub = this.env.MATCH.getByName(entry.match);
        const response = await stub.fetch('https://match/init', { method: 'POST', body: JSON.stringify(entry.assignment) });
        if (!response.ok) return Response.json({ ticket });
      } catch {
        // A later poll retries the same reservation and match ID.
        return Response.json({ ticket });
      }
      if (!storage.kv.get('entries')?.[ticket]) return new Response('search cancelled', { status: 404 });
    }
    return Response.json({ ticket, match: entry.match });
  }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = env.FRONTEND_ORIGIN || 'http://localhost:8000';
    if (origin && origin !== allowed) return new Response('origin denied', { status: 403 });
    const headers = { 'Access-Control-Allow-Origin': allowed, 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    const isQueue = url.pathname === '/api/queue';
    const match = /^\/api\/match\/([^/]+)(\/review)?$/.exec(url.pathname);
    if (!isQueue && (!match || !UUID.test(match[1]))) return new Response('not found', { status: 404, headers });
    const joining = isQueue && request.method === 'POST';
    const methods = isQueue ? ['GET', 'POST', 'DELETE'] : ['GET'];
    if (!methods.includes(request.method)) return new Response('method not allowed', { status: 405, headers });
    const limiter = joining ? env.VERSUS_JOIN_LIMIT : env.VERSUS_REQUEST_LIMIT;
    const key = request.headers.get('CF-Connecting-IP') ?? 'local';
    if (!(await limiter.limit({ key })).success) {
      return new Response('Too many requests', { status: 429, headers: { ...headers, 'Retry-After': '60' } });
    }
    const route = isQueue ? env.QUEUE.getByName('global') : env.MATCH.getByName(match[1]);
    const target = isQueue ? `https://queue/${joining ? 'join' : 'status'}${url.search}` : `https://match${match[2] ?? '/'}${url.search}`;
    const response = await route.fetch(new Request(target, request));
    if (response.status === 101) return response;
    const result = new Response(response.body, response);
    for (const [key, value] of Object.entries(headers)) result.headers.set(key, value);
    result.headers.set('Cache-Control', 'no-store');
    return result;
  }
};
