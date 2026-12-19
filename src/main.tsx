import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Globe, LayoutGrid, Orbit, Pause, Play, X } from 'lucide-react'
import Sky from './Sky'
import initial from './team.json'
import { directory, type Person } from './directory'
import './style.css'

const home = 'https://dakshdynamics.akshatcodes.me'
const wrap = (i:number) => (i % initial.length + initial.length) % initial.length
const number = (i:number) => String(i + 1).padStart(2,'0')
const currentCard = () => initial.findIndex(p=>location.pathname === '/card/' + p.id)

function Social({type}: {type:'github'|'linkedin'}) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    {type === 'github' ? <path d="M12 .6a11.68 11.68 0 0 0-3.7 22.76c.58.11.8-.25.8-.56v-2.18c-3.25.7-3.94-1.38-3.94-1.38-.53-1.35-1.3-1.71-1.3-1.71-1.06-.72.08-.71.08-.71 1.18.08 1.8 1.21 1.8 1.21 1.04 1.8 2.73 1.28 3.4.98.11-.76.41-1.28.74-1.57-2.59-.3-5.31-1.3-5.31-5.77 0-1.28.46-2.32 1.2-3.14-.12-.29-.52-1.48.12-3.09 0 0 .99-.31 3.22 1.2a11.19 11.19 0 0 1 5.85 0c2.23-1.51 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.09.75.82 1.2 1.86 1.2 3.14 0 4.48-2.73 5.46-5.33 5.75.42.36.8 1.08.8 2.18v3.2c0 .31.21.68.81.56A11.68 11.68 0 0 0 12 .6Z"/> :
      <path fillRule="evenodd" d="M4 1.5h16.1A2.4 2.4 0 0 1 22.5 4v16a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 20V4A2.5 2.5 0 0 1 4 1.5ZM6.3 4.4a1.84 1.84 0 1 0 0 3.68 1.84 1.84 0 1 0 0-3.68ZM4.7 9.5v10h3.17v-10Zm5.23 0v10h3.13v-5c0-1.34.28-2.53 1.88-2.53 1.6 0 1.62 1.5 1.62 2.63v4.9h3.15v-5.52c0-2.71-.59-4.78-3.76-4.78a3.37 3.37 0 0 0-3.02 1.65V9.5Z"/>}
  </svg>
}

function Links({p,labels=false}:{p:Person,labels?:boolean}) {
  return <>{(['github','linkedin'] as const).map(type=>{
    const label = type==='github'?'GitHub':'LinkedIn'
    return <a key={type} href={p[type]} aria-label={p.name+' on '+label} title={label} target="_blank" rel="noopener noreferrer"><Social type={type}/>{labels && label}</a>
  })}</>
}

function Portrait({p}:{p:Person}){
  return <div className="portrait"><div className="crop" data-person={p.image.startsWith('/team/') ? p.id : ''}>
    <span>{p.name.split(' ').map(x=>x[0]).join('').slice(0,2)}</span>
    <img src={p.image} key={p.image} alt="" draggable={false} onError={e=>e.currentTarget.hidden=true}/>
  </div></div>
}

function Card({p,index,onOpen}:{p:Person,index:number,onOpen:()=>void}){
  return <article className="card">
    <div className="badge"><img src="/mark.webp" alt=""/><span>DD <i/> {number(index)}</span></div>
    <Portrait p={p}/>
    <div className="caption">
      <h2 className={p.name.length>16?'long':''}>{p.name}</h2>
      <p>{p.title}</p>
    </div>
    <div className="actions">
      <Links p={p}/>
      <button className="open" onClick={onOpen} aria-label={'Open '+p.name+'’s card'}><ArrowUpRight/></button>
    </div>
  </article>
}

function Profile({p,close}:{p:Person, close:()=>void}){
  const ref = useRef<HTMLDialogElement>(null)
  const [copied,setCopied]=useState(false)
  useEffect(()=>{
    const dialog=ref.current!
    dialog.showModal()
    document.body.style.overflow='hidden'
    return ()=>{dialog.close();document.body.style.overflow=''}
  },[])
  async function copy(){
    try{await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(()=>setCopied(false),2200)}
    catch {window.prompt('Copy this card link',location.href)}
  }
  const fields=['BEGIN:VCARD','VERSION:3.0','FN:'+p.name,'ORG:Daksh Dynamics','TITLE:'+p.title,'URL:'+p.profile,'X-SOCIALPROFILE;TYPE=linkedin:'+p.linkedin,'X-SOCIALPROFILE;TYPE=github:'+p.github,'END:VCARD','']
  return <dialog ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} aria-labelledby="profile-title">
    <section className="profile">
      <button className="round close" onClick={close} aria-label="Close profile"><X size={18}/></button>
      <img className="profile-mark" src="/mark.webp" alt="Daksh Dynamics"/>
      <Portrait p={p}/>
      <h2 id="profile-title">{p.name}</h2>
      <div className="full-role">{p.role}</div>
      <p className="bio">{p.bio}</p>
      <div className="connect"><Links p={p} labels/><a href={p.profile} target="_blank" rel="noopener noreferrer"><Globe size={18}/>Profile</a></div>
      <div className="save"><a href={'data:text/vcard;charset=utf-8,'+encodeURIComponent(fields.join('\r\n'))} download={p.name+'.vcf'}><ArrowDownToLine size={17}/>Save contact</a>
        <button onClick={copy}>{copied?<Check size={17}/>:<Copy size={17}/>}{copied?'Copied':'Copy link'}</button>
      </div>
    </section>
  </dialog>
}

function Directory(){
  const [team,setTeam]=useState(initial)
  useEffect(()=>{
    const refresh=()=>directory().then(data=>setTeam(data.team)).catch(()=>{/* Keep the last working cards offline. */})
    void refresh()
    addEventListener('focus',refresh)
    return ()=>removeEventListener('focus',refresh)
  },[])
  const [active,setActive]=useState(Math.max(0,currentCard()))
  const [open,setOpen]=useState(currentCard)
  const [grid,setGrid]=useState(false)
  const [running,setRunning]=useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [held,setHeld]=useState(false)
  const start=useRef(0), dragged=useRef(false)
  const move=(by:number)=>setActive(i=>wrap(i+by))
  useEffect(()=>{
    if(!running || grid || held || open>=0)return
    const id=setInterval(()=>move(1),5200)
    return ()=>clearInterval(id)
  },[running,grid,held,open,active])
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(open>=0||grid)return
      if(e.key==='ArrowLeft')move(-1)
      if(e.key==='ArrowRight')move(1)
    }
    function pop(){
      const i=currentCard()
      setOpen(i)
      if(i>=0)setActive(i)
    }
    addEventListener('keydown',key)
    addEventListener('popstate',pop)
    return ()=>{removeEventListener('keydown',key);removeEventListener('popstate',pop)}
  },[open,grid])
  function show(i:number){
    setActive(i); setOpen(i)
    history.pushState({opened:true},'', '/card/'+team[i].id)
  }
  function close(){
    if(history.state?.opened)history.back()
    else{history.replaceState(null,'','/');setOpen(-1)}
  }
  function down(e:PointerEvent){
    dragged.current=false
    if(grid)return
    start.current=e.clientX
    setHeld(true)
    ;(e.target as Element).setPointerCapture(e.pointerId)
  }
  function up(e:PointerEvent){
    setHeld(false)
    if(grid)return
    const dx=e.clientX-start.current
    if (Math.abs(dx)>34){dragged.current=true; move(dx<0?1:-1)}
  }
  return <>
    <Sky/>
    <header>
      <a href="/" className="brand"><img src="/mark.webp" alt=""/>Daksh Dynamics</a>
      <div className="modes">
        <button aria-label="Orbit view" aria-pressed={!grid} onClick={()=>setGrid(false)}><Orbit/> <span>Orbit</span></button>
        <button aria-label="Grid view" aria-pressed={grid} onClick={()=>setGrid(true)}><LayoutGrid/> <span>Grid</span></button>
      </div>
      <a href={home} className="site" target="_blank" rel="noopener noreferrer" aria-label="Visit Daksh Dynamics"><span>Visit website</span><ArrowUpRight size={17}/></a>
    </header>
    <main className={grid?'grid':'orbit'}>
      <div className="intro">
        <h1>Meet the <em>team</em></h1>
        <p>Select a card to explore a profile</p>
      </div>
      <div className="stage" aria-label="Team cards" role="region" onPointerDown={down} onPointerUp={up} onPointerCancel={()=>setHeld(false)}
        onClickCapture={e=>{if(dragged.current && e.detail){e.preventDefault();e.stopPropagation();dragged.current=false}}}
        onDragStart={e=>e.preventDefault()}>
        {!grid && <div className="rings" aria-hidden><i/><i/><i/><b/><b/><b/><b/></div>}
        {team.map((p,i)=>{
          const offset=wrap(i-active+3)-3
          return <div key={p.id} className="slot" data-step={offset} inert={!grid && offset===-3}>
            <Card p={p} index={i} onOpen={()=>show(i)}/>
          </div>
        })}
      </div>
      {!grid && <nav aria-label="Carousel controls">
        <button className="round" aria-label="Previous card" onClick={()=>move(-1)}><ArrowLeft/></button>
        <div className="dots">
          {team.map((p,i)=><button key={p.id} onClick={()=>setActive(i)} aria-label={'Show '+p.name} aria-current={i===active}/>)}
        </div>
        <button className="round" aria-label="Next card" onClick={()=>move(1)}><ArrowRight/></button>
        <button className="pause" aria-label={running?'Pause rotation':'Start rotation'} onClick={()=>setRunning(!running)}>{running?<Pause/>:<Play/>}</button>
      </nav>}
    </main>
    {open>=0 && <Profile p={team[open]} close={close}/>}
  </>
}

createRoot(document.getElementById('root')!).render(<Directory/>)
