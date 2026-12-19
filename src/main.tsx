import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, Orbit, Pause, Play } from 'lucide-react'
import { Card, Profile } from './Card'
import Sky from './Sky'
import initial from './team.json'
import { directory } from './directory'
import './style.css'

const home = 'https://dakshdynamics.akshatcodes.me'
const wrap = (i: number) => ((i % initial.length) + initial.length) % initial.length
const currentCard = () => initial.findIndex((p) => location.pathname === '/card/' + p.id)

function Directory() {
  const [team, setTeam] = useState(initial)
  useEffect(() => {
    const refresh = () =>
      directory()
        .then((data) => setTeam(data.team))
        .catch(() => {
          /* Keep the last working cards offline. */
        })
    void refresh()
    addEventListener('focus', refresh)
    return () => removeEventListener('focus', refresh)
  }, [])
  const [active, setActive] = useState(Math.max(0, currentCard()))
  const [open, setOpen] = useState(currentCard)
  const [grid, setGrid] = useState(false)
  const [running, setRunning] = useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [held, setHeld] = useState(false)
  const start = useRef<number | null>(null),
    dragged = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const move = (by: number) => setActive((i) => wrap(i + by))
  useEffect(() => {
    if (!running || grid || held || open >= 0) return
    const id = setInterval(() => {
      if (!document.hidden && !stage.current?.querySelector('a:hover, :focus-visible')) move(1)
    }, 5200)
    return () => clearInterval(id)
  }, [running, grid, held, open, active])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (open >= 0 || grid) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }
    function pop() {
      const i = currentCard()
      setOpen(i)
      if (i >= 0) setActive(i)
    }
    addEventListener('keydown', key)
    addEventListener('popstate', pop)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('popstate', pop)
    }
  }, [open, grid])
  function show(i: number) {
    setActive(i)
    setOpen(i)
    history.pushState({ opened: true }, '', '/card/' + team[i].id)
  }
  function close() {
    if (history.state?.opened) history.back()
    else {
      history.replaceState(null, '', '/')
      setOpen(-1)
    }
  }
  function down(e: PointerEvent) {
    dragged.current = false
    if (grid || !e.isPrimary || e.button !== 0) return
    start.current = e.clientX
    setHeld(true)
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (grid || start.current === null || !e.isPrimary) return
    const dx = e.clientX - start.current
    if (Math.abs(dx) < 5 && !dragged.current) return
    dragged.current = true
    const width = e.currentTarget.querySelector<HTMLElement>('.slot')!.offsetWidth
    const shift = Math.max(-0.65, Math.min(0.65, dx / width))
    e.currentTarget.style.setProperty('--shift', String(shift))
    e.currentTarget.classList.add('dragging')
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    if (start.current === null || !e.isPrimary) return
    const dx = e.clientX - start.current
    start.current = null
    e.currentTarget.classList.remove('dragging')
    e.currentTarget.style.removeProperty('--shift')
    setHeld(false)
    if (e.type === 'pointerup' && Math.abs(dx) > 34) {
      dragged.current = true
      move(dx < 0 ? 1 : -1)
    }
  }
  return (
    <>
      <Sky />
      <header>
        <a href="/" className="brand">
          <img src="/mark.webp" alt="" />
          Daksh Dynamics
        </a>
        <div className="modes">
          <button aria-label="Orbit view" aria-pressed={!grid} onClick={() => setGrid(false)}>
            <Orbit /> <span>Orbit</span>
          </button>
          <button aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}>
            <LayoutGrid /> <span>Grid</span>
          </button>
        </div>
        <a
          href={home}
          className="site"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Daksh Dynamics"
        >
          <span>Visit website</span>
          <ArrowUpRight size={17} />
        </a>
      </header>
      <main className={grid ? 'grid' : 'orbit'}>
        <div className="intro">
          <h1>
            Meet the <em>team</em>
          </h1>
          <p>Select a card to explore a profile</p>
        </div>
        <div
          ref={stage}
          className="stage"
          aria-label="Team cards"
          role="region"
          onPointerDown={down}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
          onClickCapture={(e) => {
            if (dragged.current && e.detail) {
              e.preventDefault()
              e.stopPropagation()
              dragged.current = false
            }
          }}
          onDragStart={(e) => e.preventDefault()}
        >
          {!grid && (
            <div className="rings" aria-hidden>
              <i />
              <i />
              <i />
              <b />
              <b />
              <b />
              <b />
            </div>
          )}
          {team.map((p, i) => {
            const half = Math.floor(team.length / 2)
            const offset = wrap(i - active + half) - half
            return (
              <div key={p.id} className="slot" data-step={offset} inert={!grid && offset === -half}>
                <Card p={p} index={i} focusable={grid || offset === 0} onOpen={() => show(i)} />
              </div>
            )
          })}
        </div>
        {!grid && (
          <nav aria-label="Carousel controls">
            <button className="round" aria-label="Previous card" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <span className="sr-only" aria-live={running ? 'off' : 'polite'}>
              {team[active].name}, {active + 1} of {team.length}
            </span>
            <div className="dots">
              {team.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setActive(i)}
                  aria-label={'Show ' + p.name}
                  aria-current={i === active}
                />
              ))}
            </div>
            <button className="round" aria-label="Next card" onClick={() => move(1)}>
              <ArrowRight />
            </button>
            <button
              className="pause"
              aria-label={running ? 'Pause rotation' : 'Start rotation'}
              onClick={() => setRunning(!running)}
            >
              {running ? <Pause /> : <Play />}
            </button>
          </nav>
        )}
      </main>
      {open >= 0 && <Profile p={team[open]} close={close} />}
    </>
  )
}

const root = createRoot(document.getElementById('root')!)
if (location.pathname.replace(/\/$/, '') === '/admin') {
  const key = new URLSearchParams(location.hash.slice(1)).get('key') || ''
  history.replaceState(null, '', '/admin')
  document.title = 'Edit cards · Daksh Orbit'
  import('./Admin').then(({ default: Admin }) => root.render(<Admin accessKey={key} />))
} else root.render(<Directory />)
