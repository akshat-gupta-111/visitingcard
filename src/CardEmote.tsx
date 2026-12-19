import { useState } from 'react'
import Carrier from './Carrier'
import type { Person } from './directory'
import './emote.css'

export default function CardEmote({ p }: { p: Person }) {
  const [take, replay] = useState(0)
  return (
    <button
      type="button"
      className="emote"
      data-member={p.id}
      data-alternate={take % 2 === 1}
      aria-label={'Replay ' + p.name + '’s emote'}
      title="Replay emote"
      onClick={() => replay((t) => t + 1)}
    >
      <span key={take} className="arrival">
        <Carrier id={p.id} performing />
      </span>
    </button>
  )
}
