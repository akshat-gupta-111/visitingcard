import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Check, LockKeyhole, LogOut, RotateCcw, Upload } from 'lucide-react'
import Sky from './Sky'
import { Card, Portrait, Profile } from './Card'
import { directory, type Person, type Snapshot } from './directory'
import initial from './team.json'
import './admin.css'

async function photo(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12000000)
    throw Error('Choose a PNG, JPEG or WebP image under 12 MB.')
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const side = Math.min(bitmap.width, bitmap.height)
  canvas.width = canvas.height = Math.min(side, 480)
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  bitmap.close()
  const result = canvas.toDataURL('image/webp', 0.87)
  if (result.length > 200000) throw Error('Try a smaller photo.')
  return result
}

export default function Admin({ accessKey }: { accessKey: string }) {
  const [state, setState] = useState<Snapshot | null>(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [idx, setIdx] = useState(0)
  const [draft, setDraft] = useState(initial[0])
  const [preview, setPreview] = useState(false)
  const person = state?.team[idx]
  const dirty = !!person && JSON.stringify(draft) !== JSON.stringify(person)

  async function task(fn: () => Promise<void>) {
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please retry.')
    } finally {
      setBusy(false)
    }
  }
  async function load() {
    const data = await directory()
    setState(data)
    setDraft(data.team[0])
    setIdx(0)
  }
  useEffect(() => {
    void task(load)
  }, [])
  useEffect(() => {
    if (!dirty) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    addEventListener('beforeunload', warn)
    return () => removeEventListener('beforeunload', warn)
  }, [dirty])
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    void task(async () => {
      await directory({ ...values, action: 'login', key: accessKey })
      await load()
    })
  }
  function canSwitch() {
    return !dirty || confirm('Discard unsaved changes?')
  }
  function select(i: number) {
    if (!state || idx === i || !canSwitch()) return
    setIdx(i)
    setDraft(state.team[i])
    setError('')
    setSuccess('')
  }
  function logout() {
    if (!canSwitch()) return
    void task(async () => {
      await directory({ action: 'logout' })
      setState(null)
    })
  }
  function update(field: keyof Person, value: string) {
    setDraft((p) => ({ ...p, [field]: value }))
    setSuccess('')
    setError('')
  }
  function save(e: FormEvent) {
    e.preventDefault()
    void task(async () => {
      const data = await directory({ action: 'save', card: draft, version: state?.version })
      setDraft(data.team[idx])
      setState(data)
      setSuccess('Published to the team page.')
    })
  }
  function field(key: keyof Person, label: string, maxLength: number, type = 'text') {
    return (
      <label>
        {label}
        <input
          required={!['phone', 'email', 'github', 'linkedin'].includes(key)}
          maxLength={maxLength}
          type={type}
          value={draft[key]}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    )
  }
  const message = (
    <div aria-live="polite" className={error ? 'problem' : 'success'}>
      {error || success}
    </div>
  )
  return (
    <main className="admin">
      <Sky />
      <header>
        <a href="/" className="brand">
          <img src="/mark.webp" alt="" />
          Daksh Dynamics
        </a>
        <a className="site" href="/" aria-label="Back to team">
          <ArrowLeft size={16} />
          <span>Back to team</span>
        </a>
        {state?.authorized && (
          <button className="secondary" disabled={busy} onClick={logout}>
            <LogOut size={16} />
            Sign out
          </button>
        )}
      </header>
      {!state?.authorized ? (
        <form onSubmit={login} className="login panel">
          <LockKeyhole size={26} />
          <h1>Card admin</h1>
          <p>
            {accessKey
              ? 'Sign in to manage your team’s visiting cards.'
              : 'Open your private admin link to sign in.'}
          </p>
          {accessKey && (
            <>
              <label>
                Username
                <input autoComplete="username" name="username" required />
              </label>
              <label>
                Password
                <input autoComplete="current-password" name="password" type="password" required />
              </label>
              <button className="primary" disabled={busy}>
                {busy ? 'Checking…' : 'Sign in'}
                <ArrowRight size={17} />
              </button>
            </>
          )}
          {message}
        </form>
      ) : (
        <div className="dashboard">
          <h1>Team cards</h1>
          <div className="selection">
            {state.team.map((p, i) => (
              <button key={p.id} aria-pressed={idx === i} onClick={() => select(i)} disabled={busy}>
                <Portrait p={p} />
                {p.name.split(' ')[0]}
              </button>
            ))}
          </div>
          <div className="editor">
            <form onSubmit={save} className="panel">
              <fieldset disabled={busy}>
                <div className="fields">
                  {field('name', 'Full name', 38)}
                  {field('title', 'Card title', 52)}
                </div>
                <div className="fields">
                  {field('phone', 'Phone', 30, 'tel')}
                  {field('email', 'Email', 180, 'email')}
                </div>
                {field('role', 'Full role', 180)}
                <label>
                  About
                  <textarea
                    required
                    rows={5}
                    maxLength={1400}
                    value={draft.bio}
                    onChange={(e) => update('bio', e.target.value)}
                  />
                </label>
                <div className="fields">
                  {field('github', 'GitHub', 400, 'url')}
                  {field('linkedin', 'LinkedIn', 400, 'url')}
                </div>
                {field('profile', 'Profile URL', 600, 'url')}
                <div className="image-edit">
                  <label>
                    Photo URL
                    <input
                      type="url"
                      maxLength={2000}
                      value={draft.image.startsWith('https:') ? draft.image : ''}
                      placeholder={
                        draft.image.startsWith('data:') ? 'Uploaded portrait' : 'Original portrait'
                      }
                      onChange={(e) => update('image', e.target.value || initial[idx].image)}
                    />
                  </label>
                  <label className="secondary">
                    <Upload size={16} />
                    Upload
                    <input
                      className="file"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        if (file) void task(async () => update('image', await photo(file)))
                      }}
                    />
                  </label>
                  {draft.image !== initial[idx].image && (
                    <button
                      type="button"
                      className="secondary"
                      aria-label="Restore original portrait"
                      title="Restore original portrait"
                      onClick={() => update('image', initial[idx].image)}
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    className="secondary"
                    disabled={!dirty}
                    onClick={() => {
                      setDraft(state.team[idx])
                      setError('')
                    }}
                  >
                    Discard
                  </button>
                  <button className="primary" disabled={!dirty}>
                    {busy ? 'Saving…' : 'Save changes'}
                    <Check size={17} />
                  </button>
                </div>
                {message}
              </fieldset>
            </form>
            <aside>
              <div className="slot">
                <Card p={draft} index={idx} onOpen={() => setPreview(true)} />
              </div>
              <p>Click the card to preview the profile.</p>
            </aside>
          </div>
        </div>
      )}
      {preview && <Profile p={draft} close={() => setPreview(false)} />}
    </main>
  )
}
