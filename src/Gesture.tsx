// Hands use local wrist coordinates. Each forearm pivots independently about its elbow.
type Hand = 'palm' | 'thumb' | 'victory' | 'fist'
function HandShape({ pose }: { pose: Hand }) {
  if (pose === 'victory')
    return (
      <>
        <path d="M-6 3 Q-12-3-9-10L-12-21 Q-10-27-6-23L-1-13L3-24 Q8-28 9-22L6-11 Q12-8 9-3L5 3Z" />
        <path fill="none" d="M5-11Q1-14-2-10L-2-7M-8-8Q-3-11 2-6L-2-3" strokeWidth="1.8" />
      </>
    )
  if (pose === 'thumb')
    return (
      <>
        <path d="M-6 3Q-13 0-11-7Q-10-11-5-12L-6-20Q-4-25 0-22Q3-19 3-13L9-12Q13-10 10-7Q12-4 9-2Q10 2 5 3Z" />
        <path d="M9-7H4M8-2H4M-6-12Q3-14 0-8L-4-6" fill="none" strokeWidth="1.6" />
      </>
    )
  if (pose === 'fist')
    return (
      <>
        <path d="M-6 3Q-11-1-10-10Q-8-15-4-13Q0-17 4-13Q10-14 9-7Q13-4 6 3Z" />
        <path fill="none" d="M-4-13v6m7-6v5m6 1q-11-2-5 4" strokeWidth="1.6" />
      </>
    )
  return (
    <>
      <path d="M-6 2Q-11-2-11-9L-13-16Q-12-20-9-18L-6-12L-8-21Q-7-25-3-23L-1-14L-1-23Q2-27 4-23L4-14L6-19Q9-22 11-17L9-9Q14-13 15-8L10-2Q8 2 5 3Z" />
      <path d="M-4-7Q0-10 5-6" strokeWidth="1.6" fill="none" />
    </>
  )
}

export function Gesture({ id, shirt, face }: { id: string; shirt: string; face: string }) {
  const pose: Hand =
    id === 'madhav'
      ? 'thumb'
      : id === 'kushal'
        ? 'victory'
        : id === 'anmol' || id === 'utkarsh'
          ? 'fist'
          : 'palm'
  return (
    <>
      {[false, true].map((left) => {
        const relaxed = left && id !== 'anmol' && id !== 'utkarsh'
        return (
          <g key={String(left)} transform={left ? 'translate(112 0) scale(-1 1)' : undefined}>
            {relaxed ? (
              <g fill={face}>
                <path d="M79 74Q97 80 80 93L74 86Q84 82 73 81Z" />
                <path d="M72 72L79 66L89 75L82 83L71 79Z" fill={shirt} />
                <circle cx="77" cy="89" r="6" />
              </g>
            ) : (
              <g className={left ? 'arm arm-left' : 'arm arm-right'}>
                <path d="M70 74L79 65L95 73L90 85L73 80Z" fill={shirt} />
                <g className="forearm" fill={face}>
                  <path d="M90 74Q99 75 99 58L109 59Q109 86 90 84Z" />
                  <g transform="translate(104 59)">
                    <HandShape pose={pose} />
                  </g>
                </g>
              </g>
            )}
          </g>
        )
      })}
    </>
  )
}

function Accent({ id }: { id: string }) {
  if (id === 'keerti') return <path d="M0 10C-24-4-8-18 0-8C8-18 24-4 0 10Z" fill="#ff557f" />
  if (id === 'utkarsh')
    return <path d="M-5 2v-14l15-4V2a5 4 0 1 1-4-4v-8l-7 2V6a5 4 0 1 1-4-4Z" fill="#61daff" />
  if (id === 'dhruv') return <path d="M0-12H9L2-2H9L-6 13L-2 2H-10Z" fill="#62f0ff" />
  if (id === 'anmol' || id === 'madhav')
    return <path d="M0-12L4-4L13-3L6 3L8 12L0 7L-8 12L-6 3L-13-3L-4-4Z" fill="#ffca3b" />
  return <path d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12Z" fill="#ffdb49" />
}

export function Flourish({ id }: { id: string }) {
  return (
    <g className="sparks" stroke="#fff" strokeWidth="2.1">
      <g transform="translate(105 11) rotate(14)">
        <g className="pop pop-one">
          <Accent id={id} />
        </g>
      </g>
      <g transform="translate(3 26) scale(.8) rotate(-16)">
        <g className="pop pop-two">
          <Accent id={id} />
        </g>
      </g>
      <g transform="translate(123 26) scale(.52)">
        <g className="pop pop-three">
          <Accent id={id} />
        </g>
      </g>
    </g>
  )
}
