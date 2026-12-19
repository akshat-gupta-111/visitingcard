import { useRef, useEffect, useState } from 'react'
import {
  ArrowUpRight,
  ArrowDownToLine,
  Check,
  Copy,
  Globe,
  X,
  QrCode,
  Mail,
  Phone,
  FlipHorizontal2,
} from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import Carrier from './Carrier'
import CardEmote from './CardEmote'
import type { Person } from './directory'
const number = (i: number) => String(i + 1).padStart(2, '0')

function Social({ type }: { type: 'github' | 'linkedin' }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {type === 'github' ? (
        <path d="M12 .6a11.68 11.68 0 0 0-3.7 22.76c.58.11.8-.25.8-.56v-2.18c-3.25.7-3.94-1.38-3.94-1.38-.53-1.35-1.3-1.71-1.3-1.71-1.06-.72.08-.71.08-.71 1.18.08 1.8 1.21 1.8 1.21 1.04 1.8 2.73 1.28 3.4.98.11-.76.41-1.28.74-1.57-2.59-.3-5.31-1.3-5.31-5.77 0-1.28.46-2.32 1.2-3.14-.12-.29-.52-1.48.12-3.09 0 0 .99-.31 3.22 1.2a11.19 11.19 0 0 1 5.85 0c2.23-1.51 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.09.75.82 1.2 1.86 1.2 3.14 0 4.48-2.73 5.46-5.33 5.75.42.36.8 1.08.8 2.18v3.2c0 .31.21.68.81.56A11.68 11.68 0 0 0 12 .6Z" />
      ) : (
        <path
          fillRule="evenodd"
          d="M4 1.5h16.1A2.4 2.4 0 0 1 22.5 4v16a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 20V4A2.5 2.5 0 0 1 4 1.5ZM6.3 4.4a1.84 1.84 0 1 0 0 3.68 1.84 1.84 0 1 0 0-3.68ZM4.7 9.5v10h3.17v-10Zm5.23 0v10h3.13v-5c0-1.34.28-2.53 1.88-2.53 1.6 0 1.62 1.5 1.62 2.63v4.9h3.15v-5.52c0-2.71-.59-4.78-3.76-4.78a3.37 3.37 0 0 0-3.02 1.65V9.5Z"
        />
      )}
    </svg>
  )
}

function Links({
  p,
  labels = false,
  focusable = true,
}: {
  p: Person
  labels?: boolean
  focusable?: boolean
}) {
  return (
    <>
      {(['github', 'linkedin'] as const).map((type) => {
        if (!p[type]) return null
        const label = type === 'github' ? 'GitHub' : 'LinkedIn'
        return (
          <a
            key={type}
            tabIndex={focusable ? 0 : -1}
            href={p[type]}
            aria-label={p.name + ' on ' + label}
            title={label}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Social type={type} />
            {labels && label}
          </a>
        )
      })}
    </>
  )
}

export function Portrait({ p }: { p: Person }) {
  return (
    <div className="portrait">
      <div className="crop" data-person={p.image.startsWith('/team/') ? p.id : ''}>
        <span>
          {p.name
            .split(' ')
            .map((x) => x[0])
            .join('')
            .slice(0, 2)}
        </span>
        <img
          src={p.image}
          key={p.image}
          alt=""
          draggable={false}
          onError={(e) => (e.currentTarget.hidden = true)}
        />
      </div>
    </div>
  )
}

function Contacts({ p, focusable = true }: { p: Person; focusable?: boolean }) {
  if (!p.phone && !p.email) return null
  return (
    <div className="contacts">
      {p.phone && (
        <a tabIndex={focusable ? 0 : -1} href={'tel:' + p.phone.replace(/[^+\d]/g, '')}>
          <Phone />
          {p.phone}
        </a>
      )}
      {p.email && (
        <a
          tabIndex={focusable ? 0 : -1}
          href={'mailto:' + encodeURIComponent(p.email).replace('%40', '@')}
        >
          <Mail />
          {p.email}
        </a>
      )}
    </div>
  )
}
function Wordmark() {
  return (
    <div className="badge">
      <img src="/mark.webp" alt="" />
      Daksh Dynamics
    </div>
  )
}

export function Card({
  p,
  index,
  onOpen,
  focusable = true,
}: {
  p: Person
  index: number
  onOpen?: () => void
  focusable?: boolean
}) {
  return (
    <>
      <article className="card" data-robot={p.id === 'dhruv'}>
        <Wordmark />
        <div className="caption">
          <h2 style={{ fontSize: Math.min(7.05, 110 / Math.max(1, p.name.length)) + 'cqw' }}>
            {p.name}
          </h2>
          <p>{p.title}</p>
        </div>
        <Contacts p={p} focusable={focusable} />
        {p.id === 'dhruv' && !p.phone && !p.email && (
          <div className="bot-copy">
            Live demos &amp; morale
            <br />
            dhruv.akshatcodes.me
          </div>
        )}
        <div className={onOpen ? 'actions' : 'actions social-row'}>
          <Links p={p} focusable={focusable} labels={!onOpen} />
          {(!onOpen || p.id === 'dhruv') && (
            <a
              href={p.profile}
              tabIndex={focusable ? 0 : -1}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Globe />
              {p.id === 'dhruv' ? 'Dhruv OS' : 'Profile'}
            </a>
          )}
          {onOpen && (
            <button
              className="open"
              tabIndex={focusable ? 0 : -1}
              onClick={onOpen}
              aria-label={'Open ' + p.name + '’s card'}
            >
              <ArrowUpRight />
            </button>
          )}
        </div>
        <div className="print" aria-hidden="true" />
        <Portrait p={p} />
        <span className="serial" aria-hidden="true">
          DD {number(index)}
        </span>
      </article>
      {onOpen && <Carrier id={p.id} />}
    </>
  )
}

export function Profile({
  p,
  close,
  website = false,
  index = 0,
}: {
  p: Person
  close: () => void
  website?: boolean
  index?: number
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const [view, setView] = useState<'front' | 'bio' | 'qr'>(website ? 'qr' : 'front')
  const qr = view === 'qr'
  const back = view === 'bio'
  const canvas = useRef<HTMLCanvasElement>(null)
  const url = website ? 'https://orbit.akshatcodes.me/' : location.origin + '/card/' + p.id
  const label = website ? 'Daksh Orbit' : p.name
  function downloadQr() {
    if (!canvas.current) return
    const link = document.createElement('a')
    link.href = canvas.current.toDataURL('image/png')
    link.download = website ? 'Daksh Orbit QR.png' : p.name + ' - Daksh Orbit.png'
    link.click()
  }
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Copy this card link', url)
    }
  }
  const escapeField = (s: string) => s.replace(/[\\,;]/g, '\\$&')
  const names = p.name.trim().split(/\s+/)
  const fields = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'FN:' + escapeField(p.name),
    'N:' + escapeField(names.slice(1).join(' ')) + ';' + escapeField(names[0]) + ';;;',
    'ORG:Daksh Dynamics',
    'TITLE:' + escapeField(p.title),
    'URL:' + p.profile,
    ...(p.phone ? ['TEL;TYPE=CELL:' + p.phone.replace(/[^+\d]/g, '')] : []),
    ...(p.email ? ['EMAIL;TYPE=INTERNET:' + escapeField(p.email)] : []),
    ...(p.linkedin ? ['X-SOCIALPROFILE;TYPE=linkedin:' + p.linkedin] : []),
    ...(p.github ? ['X-SOCIALPROFILE;TYPE=github:' + p.github] : []),
    'END:VCARD',
    '',
  ]
  const qrImage = (
    <div className="qr">
      <QRCodeCanvas
        ref={canvas}
        value={url}
        size={website ? 1184 : 740}
        marginSize={4}
        level="M"
        fgColor="#08172e"
        title={'QR code for ' + label}
        style={{ width: '100%', height: 'auto' }}
      />
    </div>
  )
  return (
    <dialog
      className={website ? 'team-dialog' : 'card-dialog'}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        if (!website && view !== 'front') setView('front')
        else close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      aria-label={label}
    >
      <section className={website ? 'profile' : 'expanded'}>
        <button
          className="round close"
          onClick={close}
          aria-label={website ? 'Close QR code' : 'Close profile'}
        >
          <X size={19} />
        </button>
        {website ? (
          <>
            <img className="profile-mark" src="/mark.webp" alt="Daksh Dynamics" />
            {qrImage}
            <h2>{label}</h2>
            <p className="scan">Scan to meet the whole team</p>
          </>
        ) : (
          <>
            <CardEmote key={p.id} p={p} />
            <div className="paper-frame">
              <div className={'turn' + (back || qr ? ' reversed' : '')}>
                <div className="face" inert={back || qr}>
                  <Card p={p} index={index} />
                </div>
                <div className="face reverse" inert={!back && !qr}>
                  <article className={'card ' + (qr ? 'personal-qr' : 'about-card')}>
                    <Wordmark />
                    {qr ? (
                      <>
                        <div className="qr-owner">
                          <h2
                            style={{
                              fontSize: Math.min(5.45, 85 / Math.max(1, p.name.length)) + 'cqw',
                            }}
                          >
                            {p.name}
                          </h2>
                          <p>{p.title}</p>
                          <span>Scan to open my card</span>
                        </div>
                        {qrImage}
                      </>
                    ) : (
                      <>
                        <h2>{p.name}</h2>
                        <div className="full-role">{p.role}</div>
                        <p className="bio">{p.bio}</p>
                      </>
                    )}
                    <div className="print" aria-hidden="true" />
                    <span className="serial" aria-hidden="true">
                      DD {number(index)}
                    </span>
                  </article>
                </div>
              </div>
              <button
                className="flip"
                aria-label={back || qr ? 'Back to profile' : 'Flip card to read bio'}
                onClick={() => setView(view === 'front' ? 'bio' : 'front')}
              >
                <FlipHorizontal2 />
                {back || qr ? 'Front' : 'Flip card'}
              </button>
            </div>
          </>
        )}
        <div className="save">
          {qr ? (
            <button className="download" onClick={downloadQr}>
              <ArrowDownToLine size={17} />
              Save QR
            </button>
          ) : (
            <a
              href={'data:text/vcard;charset=utf-8,' + encodeURIComponent(fields.join('\r\n'))}
              download={p.name + '.vcf'}
            >
              <ArrowDownToLine size={17} />
              Save contact
            </a>
          )}
          <button onClick={copy}>
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
          {!website && (
            <button
              className="qr-toggle"
              aria-label={qr ? 'View contact details' : 'Show QR code'}
              aria-pressed={qr}
              onClick={() => setView(qr ? 'front' : 'qr')}
            >
              <QrCode size={18} />
              {qr ? 'Card' : 'QR code'}
            </button>
          )}
        </div>
      </section>
    </dialog>
  )
}
