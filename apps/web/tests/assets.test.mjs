import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  changeArchive,
  getAsset,
  listAssets,
  saveAsset,
} from '../src/api/assets.ts'

test('asset requests use authenticated API routes and preserve search text', async (t) => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url: new URL(url), options })
    return Response.json({})
  })
  const signal = new AbortController().signal
  const data = {
    name: 'Portable',
    category: 'computer',
    importance: 'medium',
    description: null,
    operating_system: null,
  }
  const token = 'test'
  await listAssets(
    token,
    {
      page: 2,
      limit: 12,
      archived: true,
      search: 'é & 50%',
      category: '',
      importance: 'high',
    },
    signal,
  )
  await saveAsset(token, data)
  await getAsset(token, 3, signal)
  await saveAsset(token, data, 3)
  await changeArchive(token, 3, 'archive')
  await changeArchive(token, 3, 'restore')
  assert.deepEqual(Object.fromEntries(calls[0].url.searchParams), {
    page: '2',
    limit: '12',
    archived: 'true',
    search: 'é & 50%',
    importance: 'high',
  })
  assert.deepEqual(
    calls.map(({ url, options }) => [url.pathname, options.method ?? 'GET']),
    [
      ['/api/v1/assets', 'GET'],
      ['/api/v1/assets', 'POST'],
      ['/api/v1/assets/3', 'GET'],
      ['/api/v1/assets/3', 'PATCH'],
      ['/api/v1/assets/3/archive', 'POST'],
      ['/api/v1/assets/3/restore', 'POST'],
    ],
  )
  assert.ok(calls.every(({ options }) => options.headers.has('Authorization')))
  assert.deepEqual(JSON.parse(calls[1].options.body), data)
  assert.equal(calls[2].options.signal, signal)
})
