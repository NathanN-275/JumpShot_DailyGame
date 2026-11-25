import assert from 'node:assert/strict';
import test from 'node:test';
import worker, { Match, Queue } from '../worker/index.mjs';
import bank from '../worker/bank.json' with { type: 'json' };

function context() {
  const values = new Map();
  const kv = {
    get: key => structuredClone(values.get(key)),
    put: (key, value) => values.set(key, structuredClone(value)),
  };
  return {
    storage: { kv, transactionSync: fn => fn(), sync: async () => {}, get: async key => kv.get(key), put: async (key, value) => kv.put(key, value), setAlarm: async () => {} },
    getWebSockets: () => [],
  };
}

test('without a successful steal only the higher answer scores, and ties award nothing', async t => {
  let now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const scenarios = [
    { base: [25, 50], awarded: [0, 50], trySteal: true },
    { base: [100, 50], awarded: [100, 0] },
    { base: [50, 50], awarded: [0, 0] },
    { base: [200, 25], awarded: [200, 0] },
    { base: [0, 25], awarded: [0, 25] },
    { base: [0, 0], awarded: [0, 0] },
  ];
  for (const { base, awarded, trySteal } of scenarios) {
    const ctx = context();
    const match = new Match(ctx, {});
    await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'round', tickets: ['a', 'b'], bot: false }) }));
    const state = await ctx.storage.get('state');
    state.deck[0] = 0;
    state.answers = base.map((points, seat) => points ? { name: `Answer ${seat}`, points } : null);
    state.deadline = now;
    await ctx.storage.put('state', state);
    await match.alarm();

    const counter = await ctx.storage.get('state');
    if (counter.phase === 'counter') {
      if (trySteal) {
        const weakAnswer = bank.names[0].answers.find(([, tier]) => tier === 'layup')[0];
        const replies = [];
        await match.webSocketMessage({ deserializeAttachment: () => ({ seat: 0 }), serializeAttachment() {}, send: message => replies.push(JSON.parse(message)) }, JSON.stringify({ answer: weakAnswer }));
        assert.deepEqual(replies, [{ error: 'That answer cannot steal this shot.' }]);
      }
      now = counter.deadline;
      await match.alarm();
    }
    const round = await (await match.fetch(new Request('https://match/?ticket=a'))).json();
    assert.equal(round.phase, 'reveal');
    assert.deepEqual(round.scores, awarded, `Base scores: ${base}`);
    assert.deepEqual(round.roundPoints, awarded);
    assert.deepEqual(round.answers.map(answer => answer?.points ?? 0), base);
    assert.deepEqual((await ctx.storage.get('state')).history[0].roundPoints, awarded);
  }
});

test('a six-second steal window closes on the first successful steal and prevents a steal back', async t => {
  const now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const ctx = context();
  const match = new Match(ctx, {});
  const tickets = ['a', 'b'];
  await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'one', tickets, bot: false }) }));
  const state = await ctx.storage.get('state');
  state.deck[0] = 0;
  state.answers = [{ name: 'Common', tier: 'dunk', points: 10 }, { name: 'Uncommon', tier: 'jumpshot', points: 50 }];
  state.deadline = now - 1;
  await ctx.storage.put('state', state);
  await match.alarm();
  const counter = await ctx.storage.get('state');
  assert.equal(counter.phase, 'counter');
  assert.equal(counter.stealSeat, 0);
  assert.equal(counter.deadline, now + 6000);

  const submit = (seat, answer) => match.webSocketMessage({ deserializeAttachment: () => ({ seat }), serializeAttachment() {}, send() {} }, JSON.stringify({ answer }));
  const [stealAnswer] = bank.names[0].answers.find(([, tier]) => tier === 'three');
  const [rarerAnswer] = bank.names[0].answers.find(([, tier]) => tier === 'half');
  await submit(0, stealAnswer);
  const result = await ctx.storage.get('state');
  assert.equal(result.phase, 'reveal');
  assert.equal(result.steal.name, stealAnswer);
  assert.deepEqual(result.scores, [30, 0]);
  const reveal = await (await match.fetch(new Request('https://match/?ticket=a'))).json();
  assert.equal(reveal.steal.bonus, 20);
  assert.deepEqual(reveal.roundPoints, [30, 0]);

  await submit(1, rarerAnswer);
  assert.deepEqual(await ctx.storage.get('state'), result);
});

test('a 25-point layup answer wins a steal and awards the configured 10-point steal bonus', async t => {
  const now = Date.now();
  t.mock.method(Date, 'now', () => now);
  const ctx = context();
  const match = new Match(ctx, {});
  await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'layup-steal', tickets: ['a', 'b'], bot: false }) }));
  const state = await ctx.storage.get('state');
  const questionIndex = bank.history.findIndex(question => question.league === 'college-women' && question.answers.some(([, tier]) => tier === 'layup'));
  assert.notEqual(questionIndex, -1);
  state.deck[0] = bank.names.length + questionIndex;
  const question = bank.history[questionIndex];
  const answer = question.answers.find(([, tier]) => tier === 'layup');
  state.answers = [{ name: 'Defender answer', tier: 'dunk', points: 10 }, null];
  state.deadline = now - 1;
  await ctx.storage.put('state', state);
  await match.alarm();
  assert.equal((await ctx.storage.get('state')).stealSeat, 1);
  const submit = (seat, value) => match.webSocketMessage({ deserializeAttachment: () => ({ seat }), serializeAttachment() {}, send() {} }, JSON.stringify({ answer: value[0] }));
  await submit(1, answer);
  const result = await ctx.storage.get('state');
  assert.equal(result.phase, 'reveal');
  assert.equal(result.steal.tier, 'layup');
  assert.equal(result.steal.points, 25);
  assert.deepEqual(result.scores, [0, 10]);
  const reveal = await (await match.fetch(new Request('https://match/?ticket=b'))).json();
  assert.equal(reveal.steal.bonus, 10);
});

test('the exported question bank includes each league and draws unique match prompts', async () => {
  for (const [league, count] of Object.entries({ 'college-men': 34, 'college-women': 34, wnba: 25 })) {
    assert.equal(bank.history.filter(question => question.league === league).length, count);
  }
  const ctx = context();
  const match = new Match(ctx, {});
  await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'league-deck', tickets: ['a', 'b'], bot: false }) }));
  const state = await ctx.storage.get('state');
  assert.equal(state.deck.length, 7);
  assert.equal(new Set(state.deck).size, 7);
  const leagues = state.deck.slice(2).map(index => bank.history[index - bank.names.length].league || 'nba');
  assert.equal(leagues.length, 5);
  assert(leagues.every(league => ['nba', 'college-men', 'college-women', 'wnba'].includes(league)));
});

test('a bot match requires a human player ticket and repeated initialization preserves its state', async () => {
  const ctx = context();
  const match = new Match(ctx, {});
  const init = body => match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify(body) }));
  const params = { id: 'bot-match', tickets: ['player', null], bot: true };
  assert.equal((await init(params)).status, 200);
  const state = await ctx.storage.get('state');
  assert.equal((await match.fetch(new Request('https://match/?ticket=player'))).status, 200);
  assert.equal((await match.fetch(new Request('https://match/'))).status, 403);
  assert.equal((await match.fetch(new Request('https://match/review'))).status, 403);
  assert.equal((await match.fetch(new Request('https://match/?ticket=other', { headers: { Upgrade: 'websocket' } }))).status, 403);
  assert.equal((await init(params)).status, 200);
  assert.equal((await init({ ...params, tickets: ['different', null] })).status, 409);
  assert.deepEqual(await ctx.storage.get('state'), state);
});

test('a finished match returns the scored answer history and complete bank only to its players', async () => {
  const ctx = context();
  const match = new Match(ctx, {});
  await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'review', tickets: ['a', 'b'], bot: false }) }));
  const state = await ctx.storage.get('state');
  assert.ok(state.deadline - Date.now() <= 25000 && state.deadline - Date.now() > 24000);
  assert.equal((await match.fetch(new Request('https://match/review?ticket=a'))).status, 409);
  state.phase = 'done';
  state.scores = [100, 50];
  state.history = [{ answers: [{ name: 'First', tier: 'three', points: 100 }, { name: 'Second', tier: 'jumpshot', points: 50 }], steal: null, stealSeat: null }];
  await ctx.storage.put('state', state);
  assert.equal((await match.fetch(new Request('https://match/review?ticket=outsider'))).status, 403);
  const review = await (await match.fetch(new Request('https://match/review?ticket=a'))).json();
  assert.deepEqual(review.scores, [100, 50]);
  assert.equal(review.questions.length, 7);
  assert.equal(review.questions[0].played.answers[0].name, 'First');
  assert.deepEqual(review.questions[0].played.roundPoints, [100, 50]);
  assert.ok(review.questions[0].answers.length > 0);
});

test('a finished match saved before the date expansion keeps its original answer list', async () => {
  const ctx = context();
  const match = new Match(ctx, {});
  await match.fetch(new Request('https://match/init', { method: 'POST', body: JSON.stringify({ id: 'dated-review', tickets: ['a', 'b'], bot: false }) }));
  const state = await ctx.storage.get('state');
  const oldPrompt = 'Name a WNBA champion from 2020 through 2026.';
  const index = Number(Object.keys(bank.legacyHistory).find(i => bank.legacyHistory[i].prompt === oldPrompt));
  assert.ok(bank.history[index].answers.length >= 15);
  state.deck[0] = bank.names.length + index;
  state.phase = 'done';
  state.scores = [100, 0];
  state.history = [{ answers: [{ name: 'Golden State Valkyries', tier: 'three', points: 100 }, null] }];
  await ctx.storage.put('state', state);
  const review = () => match.fetch(new Request('https://match/review?ticket=a')).then(response => response.json());
  assert.equal((await review()).questions[0].prompt, bank.history[index].prompt);
  delete state.questionBankVersion;
  await ctx.storage.put('state', state);
  const previous = await review();
  assert.equal(previous.questions[0].prompt, oldPrompt);
  assert.equal(previous.questions[0].answers.length, 5);
  assert.equal(previous.questions[0].played.answers[0].points, 100);
  assert.deepEqual(previous.scores, [100, 0]);
});

test('one waiting player automatically gets a bot after ten seconds', async () => {
  const ctx = context();
  const created = [];
  const queue = new Queue(ctx, { MATCH: { getByName: id => ({ fetch: async () => { created.push(id); return new Response('ok'); } }) } });
  const joined = await (await queue.fetch(new Request('https://queue/join', { method: 'POST' }))).json();
  const entries = await ctx.storage.get('entries');
  entries[joined.ticket].at -= 10001;
  await ctx.storage.put('entries', entries);
  const status = await (await queue.fetch(new Request(`https://queue/status?ticket=${joined.ticket}`))).json();
  assert.equal(status.match, created[0]);
});

test('an abandoned search cannot take a new human opponent after ten seconds', async () => {
  const ctx = context();
  const created = [];
  const queue = new Queue(ctx, { MATCH: { getByName: id => ({ fetch: async (_url, options) => { created.push({ id, body: JSON.parse(options.body) }); return new Response('ok'); } }) } });
  const old = await (await queue.fetch(new Request('https://queue/join', { method: 'POST' }))).json();
  const entries = await ctx.storage.get('entries');
  entries[old.ticket].at -= 10001;
  await ctx.storage.put('entries', entries);
  const fresh = await (await queue.fetch(new Request('https://queue/join', { method: 'POST' }))).json();
  assert.equal(fresh.match, undefined);
  assert.equal(created.length, 0);
  const resumed = await (await queue.fetch(new Request(`https://queue/status?ticket=${old.ticket}`))).json();
  assert.equal(created.length, 1);
  assert.equal(created[0].body.bot, true);
  assert.equal(resumed.match, created[0].id);
});

test('an in-flight human match keeps its reserved seats while another player joins', async () => {
  const ctx = context();
  const pending = Promise.withResolvers();
  const initializing = Promise.withResolvers();
  const creations = [];
  const queue = new Queue(ctx, { MATCH: { getByName: id => ({ fetch: async (_url, options) => {
    creations.push({ id, tickets: JSON.parse(options.body).tickets });
    initializing.resolve();
    await pending.promise;
    return new Response('ok');
  } }) } });
  const join = async () => (await queue.fetch(new Request('https://queue/join', { method: 'POST' }))).json();
  const first = await join();
  const secondJoining = join();
  await initializing.promise;
  const third = await join();
  assert.equal(third.match, undefined);
  const firstPolling = queue.fetch(new Request(`https://queue/status?ticket=${first.ticket}`)).then(r => r.json());
  pending.resolve();
  const [second, firstStatus] = await Promise.all([secondJoining, firstPolling]);
  assert.equal(firstStatus.match, second.match);
  assert.deepEqual(Object.keys(firstStatus).sort(), ['match', 'ticket']);
  assert.ok(creations.every(({ id, tickets }) => id === second.match && tickets[0] === first.ticket && tickets[1] === second.ticket));
  assert.deepEqual(await ctx.storage.get('queue'), [third.ticket]);
});

test('a failed match initialization retries the original pairing', async () => {
  const ids = [];
  const queue = new Queue(context(), { MATCH: { getByName: id => ({ fetch: async () => {
    ids.push(id);
    return new Response(null, { status: ids.length === 1 ? 503 : 200 });
  } }) } });
  const join = async () => (await queue.fetch(new Request('https://queue/join', { method: 'POST' }))).json();
  const first = await join();
  const second = await join();
  assert.equal(second.match, undefined);
  const poll = async ticket => (await queue.fetch(new Request(`https://queue/status?ticket=${ticket}`))).json();
  assert.equal((await poll(first.ticket)).match, ids[0]);
  assert.equal((await poll(second.ticket)).match, ids[0]);
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 1);
});

test('rate-limited searches are rejected before reaching the queue', async () => {
  const request = new Request('https://versus.example/api/queue', { method: 'POST', headers: { 'CF-Connecting-IP': '192.0.2.1' } });
  const env = {
    VERSUS_JOIN_LIMIT: { limit: async ({ key }) => ({ success: key !== '192.0.2.1' }) },
    QUEUE: { getByName() { assert.fail('A limited request should not reach matchmaking'); } },
  };
  const response = await worker.fetch(request, env);
  assert.equal(response.status, 429);
});
