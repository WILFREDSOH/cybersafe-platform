import assert from 'node:assert/strict'
import { test, beforeEach, afterEach } from 'node:test'
import {
  createSessionManager,
  expirationTime,
} from '../src/contexts/session.ts'
import { apiRequest } from '../src/api/client.ts'
import { login } from '../src/api/auth.ts'

const originalFetch = globalThis.fetch
const profile = {
  id: 1,
  first_name: 'Marie',
  last_name: 'Test',
  email: 'marie@example.com',
}
const credentials = { email: profile.email, password: 'test-only' }
let manager
let changes
let token

function makeToken(exp) {
  return (
    'header.' +
    Buffer.from(JSON.stringify({ exp })).toString('base64url') +
    '.signature'
  )
}

beforeEach((t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 100000 })
  globalThis.document = new EventTarget()
  globalThis.window = new EventTarget()
  changes = []
  token = makeToken(110)
  globalThis.fetch = async (url, options) => {
    if (url.endsWith('/login')) return Response.json({ access_token: token })
    assert.ok(options.headers.get('Authorization') === 'Bearer ' + token)
    return Response.json(profile)
  }
  manager = createSessionManager((session, expired) =>
    changes.push([session?.user.id, expired]),
  )
})

afterEach(() => {
  manager.dispose()
  globalThis.fetch = originalFetch
  delete globalThis.window
  delete globalThis.document
})

function signIn() {
  return manager.login(credentials, new AbortController().signal)
}

test('invalid expiration or expired token never starts a session', async () => {
  assert.throws(() => expirationTime('invalid'))
  for (const exp of [undefined, '123', 100, 99]) {
    token = makeToken(exp)
    await assert.rejects(signIn())
  }
  assert.deepEqual(changes, [])
})

test('expiration fires once at exp, including after a visibility change', async (t) => {
  await signIn()
  t.mock.timers.tick(9999)
  assert.deepEqual(changes, [[1, false]])
  t.mock.timers.tick(1)
  document.dispatchEvent(new Event('visibilitychange'))
  assert.deepEqual(changes, [
    [1, false],
    [undefined, true],
  ])
})

test('returning to a sleeping tab rechecks the clock', async (t) => {
  await signIn()
  t.mock.timers.setTime(120000)
  window.dispatchEvent(new Event('pageshow'))
  assert.deepEqual(changes.at(-1), [undefined, true])
})

test('logout cancels timeouts and pending authentication', async (t) => {
  await signIn()
  const pending = signIn()
  manager.logout()
  await assert.rejects(pending, { name: 'AbortError' })
  t.mock.timers.tick(20000)
  assert.deepEqual(changes, [
    [1, false],
    [undefined, false],
  ])
})

test('latest login wins and replaces the previous timer', async (t) => {
  await signIn()
  const pending = signIn()
  token = makeToken(130)
  await Promise.all([assert.rejects(pending, { name: 'AbortError' }), signIn()])
  t.mock.timers.tick(10000)
  assert.deepEqual(changes, [
    [1, false],
    [1, false],
  ])
})

test('only a 401 for the active authenticated request expires the session', async () => {
  await signIn()
  globalThis.fetch = async () => new Response(null, { status: 401 })
  await assert.rejects(login(credentials), { status: 401 })
  await assert.rejects(apiRequest('/auth/me', {}, 'different'), { status: 401 })
  assert.equal(changes.length, 1)
  await assert.rejects(apiRequest('/auth/me', {}, token), { status: 401 })
  assert.deepEqual(changes.at(-1), [undefined, true])
})

test('a late 401 cannot clear a renewed session with an identical token', async () => {
  await signIn()
  const previous = globalThis.fetch
  const deferred = Promise.withResolvers()
  globalThis.fetch = () => deferred.promise
  const response = apiRequest('/auth/me', {}, token)
  globalThis.fetch = previous
  await signIn()
  deferred.resolve(new Response(null, { status: 401 }))
  await assert.rejects(response, { status: 401 })
  assert.deepEqual(changes, [
    [1, false],
    [1, false],
  ])
})

test('expiry of a previous session does not cancel a new login', async (t) => {
  await signIn()
  token = makeToken(150)
  const pending = signIn()
  t.mock.timers.tick(10000)
  await pending
  assert.deepEqual(changes, [
    [1, false],
    [undefined, true],
    [1, false],
  ])
})

test('disposing the provider removes all session observers', async (t) => {
  await signIn()
  manager.dispose()
  t.mock.timers.tick(20000)
  document.dispatchEvent(new Event('visibilitychange'))
  globalThis.fetch = async () => new Response(null, { status: 401 })
  await assert.rejects(apiRequest('/auth/me', {}, token), { status: 401 })
  assert.deepEqual(changes, [[1, false]])
})

test('a rejected profile prevents session creation', async () => {
  const previous = globalThis.fetch
  globalThis.fetch = async (url, options) =>
    url.endsWith('/me')
      ? new Response(null, { status: 401 })
      : previous(url, options)
  await assert.rejects(signIn(), { status: 401 })
  assert.deepEqual(changes, [])
})
