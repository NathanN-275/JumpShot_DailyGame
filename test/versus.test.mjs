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

  await submit(1, rarerAnswer);
  assert.deepEqual(await ctx.storage.get('state'), result);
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
  assert.ok(review.questions[0].answers.length > 0);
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
