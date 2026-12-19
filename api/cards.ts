import { createHmac, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { BlobPreconditionFailedError, get, put } from '@vercel/blob'
import initial from '../src/team.json' with { type: 'json' }

type Card = (typeof initial)[number]
type Snapshot = { team: Card[]; version: string }
const file = 'directory.json'
const lifetime = 8 * 3600
const { ADMIN_PASSWORD, EDITOR_KEY, SESSION_SECRET, BLOB_READ_WRITE_TOKEN } = process.env
const configured = !!(EDITOR_KEY && ADMIN_PASSWORD && SESSION_SECRET)
const cookieName = '__Host-orbit'
const sign = (s: string) => createHmac('sha256', SESSION_SECRET!).update(s).digest('hex')
function same(a: unknown, b: string) {
  return typeof a === 'string' && timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)))
}
function session(req: IncomingMessage) {
  const token = req.headers.cookie
    ?.split(/;\s*/)
    .find((s) => s.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1)
  if (!configured || !token) return false
  const [exp, mac] = token.split('.')
  return Number(exp) > Date.now() && same(mac, sign('session.' + exp))
}
function setSession(res: ServerResponse, active: boolean) {
  const exp = Date.now() + lifetime * 1000
  const value = active ? exp + '.' + sign('session.' + exp) : ''
  res.setHeader(
    'Set-Cookie',
    cookieName +
      '=' +
      value +
      '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' +
      (active ? lifetime : 0),
  )
}

// The CDN can prefix the same ETag with W/ when serving a compressed response.
// Read the uncompressed representation and pass the storage validator to ifMatch.
const storageTag = (tag: string) => tag.replace(/^W\//, '')
export async function read(): Promise<Snapshot> {
  const data =
    BLOB_READ_WRITE_TOKEN &&
    (await get(file, {
      access: 'private',
      useCache: false,
      headers: { 'Accept-Encoding': 'identity' },
    }))
  if (!data) return { team: initial, version: 'initial' }
  if (data.statusCode !== 200) throw Error('Storage unavailable')
  const saved = (await new Response(data.stream).json()) as Card[]
  return {
    team: initial.map((base) => ({ ...base, ...saved.find((p) => p.id === base.id) })),
    version: storageTag(data.blob.etag),
  }
}

function https(value: string, host?: string) {
  try {
    const u = new URL(value)
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      (!host || u.hostname === host || u.hostname.endsWith('.' + host))
    )
  } catch {
    return false
  }
}
function valid(input: unknown): Card | null {
  if (!input || typeof input !== 'object') return null
  const p = input as Record<keyof Card, unknown>
  const original = initial.find((person) => person.id === p.id)
  if (!original) return null
  const limits = {
    name: 38,
    title: 52,
    role: 180,
    bio: 1400,
    github: 400,
    linkedin: 400,
    profile: 600,
    image: 200000,
    id: 32,
    phone: 30,
    email: 180,
  }
  const clean = {} as Card
  for (const k of Object.keys(limits) as (keyof Card)[]) {
    const optional = ['phone', 'email', 'github', 'linkedin'].includes(k)
    const s = p[k]
    if (
      typeof s !== 'string' ||
      (!optional && !s.trim()) ||
      s.length > limits[k] ||
      (k !== 'bio' && /[\r\n\0]/.test(s))
    )
      return null
    clean[k] = s.trim()
  }
  const img = clean.image
  if (
    img !== original.image &&
    !(img.length < 2000 && https(img)) &&
    !/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(img)
  )
    return null
  if (
    (clean.phone &&
      (!/^\+?[\d ()-]+$/.test(clean.phone) ||
        !/^\d{7,15}$/.test(clean.phone.replace(/\D/g, '')))) ||
    (clean.email && !/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(clean.email)) ||
    (clean.github && !https(clean.github, 'github.com')) ||
    (clean.linkedin && !https(clean.linkedin, 'linkedin.com')) ||
    !https(clean.profile)
  )
    return null
  return clean
}

async function body(req: IncomingMessage & { body?: unknown }) {
  if (req.body !== undefined) return req.body
  let raw = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 240000) return null
  }
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  const send = (status: number, data: unknown) => {
    res.statusCode = status
    res.end(JSON.stringify(data))
  }
  const conflict = () =>
    send(409, { error: 'Another edit has been saved. Reload the page before editing again.' })
  try {
    const authorized = session(req)
    if (req.method === 'GET') return send(200, { ...(await read()), authorized })
    if (req.method !== 'POST') return send(405, { error: 'Use GET or POST.' })
    if (!configured) return send(503, { error: 'The editor needs server credentials.' })
    if (
      !req.headers['content-type']?.startsWith('application/json') ||
      (req.headers.origin !== 'https://' + req.headers.host &&
        !(
          process.env.NODE_ENV === 'development' &&
          req.headers.origin === 'http://' + req.headers.host
        ))
    ) {
      return send(403, { error: 'Open the editor on this site.' })
    }
    const data = await body(req)
    if (data?.action === 'login') {
      if (!(
        same(data.key, EDITOR_KEY!) &&
        same(data.username, 'admin') &&
        same(data.password, ADMIN_PASSWORD!)
      )) {
        return send(401, { error: 'Check your private link, username and password.' })
      }
      setSession(res, true)
      return send(200, { authorized: true })
    }
    if (data?.action === 'logout') {
      setSession(res, false)
      return send(200, { authorized: false })
    }
    if (!authorized) return send(401, { error: 'Your session ended. Sign in again.' })
    const card = valid(data?.card)
    if (data?.action !== 'save' || !card)
      return send(400, { error: 'Check all fields, including the photo and social URLs.' })
    if (!BLOB_READ_WRITE_TOKEN) return send(503, { error: 'Storage is not connected.' })
    const current = await read()
    if (current.version !== data.version) return conflict()
    const team = current.team.map((p) => (p.id === card.id ? card : p))
    const saved = await put(file, JSON.stringify(team), {
      access: 'private',
      addRandomSuffix: false,
      contentType: 'application/json',
      ...(current.version === 'initial' ? { allowOverwrite: false } : { ifMatch: current.version }),
    })
    return send(200, { team, version: storageTag(saved.etag), authorized: true })
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) return conflict()
    console.error('Directory request failed', error instanceof Error ? error.name : 'Unknown error')
    return send(503, { error: 'The directory is temporarily unavailable. Please retry.' })
  }
}
