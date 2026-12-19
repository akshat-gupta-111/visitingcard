import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { after, test } from 'node:test'
import roster from '../src/team.json' with { type: 'json' }

// Start an isolated read-only instance with no cloud credentials.
delete process.env.BLOB_READ_WRITE_TOKEN
process.env.NODE_ENV = 'development'
process.env.SESSION_SECRET = randomBytes(48).toString('hex')
process.env.ADMIN_PASSWORD = randomBytes(20).toString('hex')
const { default: handler } = await import('../api/cards.ts')
const server = createServer(handler)
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
after(() => server.close())
const origin = 'http://127.0.0.1:' + server.address().port
const url = origin + '/api/cards'
const login = { action: 'login', username: 'admin', password: process.env.ADMIN_PASSWORD }
function post(body, cookie = '', from = origin) {
  return fetch(url, {
    method: 'POST',
    headers: { origin: from, 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  })
}

test('seven unique profiles and their public links are available without a session', async () => {
  const result = await fetch(url)
  assert.equal(result.status, 200)
  const data = await result.json()
  assert.equal(data.authorized, false)
  assert.equal(data.team.length, 7)
  assert.equal(new Set(data.team.map((p) => p.id)).size, 7)
  for (const p of data.team) {
    if (p.id === 'dhruv') {
      assert.equal(new URL(p.profile).hostname, 'dhruv.akshatcodes.me')
      continue
    }
    assert.equal(new URL(p.github).hostname, 'github.com')
    assert.match(new URL(p.linkedin).hostname, /^(www\.)?linkedin\.com$/)
  }
  assert.deepEqual(data.team, roster)
})
test('direct login needs the correct username and password and a same-origin request', async () => {
  assert.equal((await post({ action: 'login' })).status, 401)
  assert.equal((await post({ ...login, username: 'other' })).status, 401)
  assert.equal((await post({ ...login, password: 'wrong' })).status, 401)
  assert.equal((await post(login, '', 'https://example.com')).status, 403)
})

test('a signed session is required to edit cards', async () => {
  assert.equal((await post({ action: 'save', card: roster[0] })).status, 401)
  const response = await post(login)
  assert.equal(response.status, 200)
  const session = response.headers.get('set-cookie')
  assert.match(session, /Secure; HttpOnly; SameSite=Strict/)
  const cookie = session.split(';')[0]
  const directory = await fetch(url, { headers: { cookie } })
  assert.equal((await directory.json()).authorized, true)
  const save = { action: 'save', card: roster[0], version: 'initial' }
  assert.equal((await post(save, cookie + 'x')).status, 401)
  assert.equal(
    (await post({ ...save, card: { ...save.card, linkedin: 'https://example.com' } }, cookie))
      .status,
    400,
  )
  assert.equal(
    (await post({ ...save, card: { ...save.card, name: 'invalid\nname' } }, cookie)).status,
    400,
  )
  assert.equal((await post(save, cookie)).status, 503)
  assert.match((await post({ action: 'logout' }, cookie)).headers.get('set-cookie'), /Max-Age=0/)
})

test('contact fields reject invalid numbers and mail links and the robot can have blank contacts', async () => {
  const auth = await post(login)
  const cookie = auth.headers.get('set-cookie').split(';')[0]
  const validate = async (card) =>
    (await post({ action: 'save', card, version: 'initial' }, cookie)).status
  const example = { ...roster[0], email: 'test@example.org', phone: '+1 202 555 0100' }
  assert.equal(await validate({ ...example, email: 'invalid' }), 400)
  assert.equal(await validate({ ...example, phone: 'phone:123' }), 400)
  assert.equal(await validate({ ...example, phone: '+1 202 555 0100\nNOTE:other' }), 400)
  // Valid input reaches the disconnected test store.
  assert.equal(await validate(example), 503)
  assert.equal(await validate(roster.find((person) => person.id === 'dhruv')), 503)
})
