import { Gesture, Flourish } from './Gesture'
// Draw the limbs independently so feet can step without moving the card or the hands.
const uniforms = {
  akshat: {
    shirt: '#eee7d3',
    pants: '#304973',
    hair: '#222534',
    face: '#efad77',
    glasses: true,
    fringe:
      'M25 34 Q24 20 35 14 L29 13 Q37 4 50 7 L55 3 Q86 4 89 24 L86 42 L80 28 Q70 24 69 16 Q58 26 36 24 L28 40Z',
  },
  anmol: {
    shirt: '#faf9ee',
    pants: '#184783',
    hair: '#30232a',
    face: '#df9964',
    glasses: true,
    fringe:
      'M25 39 Q19 24 27 18 Q21 7 34 9 Q40 0 47 6 Q55 0 66 6 Q82 1 83 13 Q94 15 87 40 L81 27 L78 20 Q53 26 33 20Z',
  },
  keerti: {
    shirt: '#e63b54',
    pants: '#334061',
    hair: '#432e30',
    face: '#efac78',
    glasses: false,
    fringe: 'M22 46 Q12 12 45 6 Q57 2 66 7 Q91 7 90 48 L81 41 Q82 26 63 16 Q58 31 33 33 L26 49Z',
  },
  kushal: {
    shirt: '#353f59',
    pants: '#252b41',
    hair: '#25202a',
    face: '#f2ad76',
    glasses: true,
    fringe: 'M26 40 Q11 22 31 13 Q34 4 54 6 L67 3 L64 8 Q88 7 89 31 L84 40 L78 23 Q67 33 32 24Z',
  },
  madhav: {
    shirt: '#334778',
    pants: '#273855',
    hair: '#202234',
    face: '#e9a772',
    glasses: false,
    fringe:
      'M26 42 Q24 38 24 31 C5 15 41 4 53 6 Q76 1 88 15 Q95 24 85 42 L79 22 Q74 22 68 16 Q55 25 34 24Z',
  },
  utkarsh: {
    shirt: '#276250',
    pants: '#203e49',
    hair: '#352930',
    face: '#eda873',
    glasses: true,
    fringe:
      'M23 38 Q16 26 27 18 L20 17 Q34 4 47 7 L43 3 Q60 0 72 8 L87 5 L82 14 Q95 21 85 40 L78 25 L68 19 Q55 30 33 24 L26 42Z',
  },
}
const boots = ['l', 'r']
function Dhruv() {
  return (
    <>
      <path d="M35 9h42v12H35z" fill="#20354c" />
      <rect x="29" y="18" width="54" height="83" rx="10" fill="white" />
      <path d="M30 26q26 12 52 0v8q-26 12-52 0Z" fill="#4ad6ff" />
      <rect x="35" y="8" width="42" height="17" rx="8" fill="#20334b" />
      <g className="blink" fill="#8dfaff" stroke="none">
        <circle cx="47" cy="16" r="3" />
        <circle cx="65" cy="16" r="3" />
      </g>
      <path d="M50 46q6 7 12 0M30 82h51" fill="none" />
      <circle cx="56" cy="65" r="11" fill="#2254d6" />
      <circle className="power" cx="56" cy="65" r="5" fill="#a2f1ff" />
      <rect x="34" y="97" width="44" height="14" rx="3" fill="#667ea5" />
      {[22, 77].map((x) => (
        <g key={x} transform={'translate(' + x + ' 96)'}>
          <rect width="13" height="22" rx="6" fill="#26344c" />
          <path d="m3 8 7-4m-7 10 7-4m-7 10 7-4" stroke="#6486ad" strokeWidth="2" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(112 0) scale(-1 1)' : undefined}>
          <g className="antenna">
            <path d="M29 58Q9 60 11 13" fill="none" strokeWidth="7" />
            <path d="M29 58Q9 60 11 13" fill="none" stroke="#638bfd" strokeWidth="3" />
            <rect x="4" y="3" width="16" height="12" rx="5" fill="#f7fbff" />
          </g>
        </g>
      ))}
    </>
  )
}
function Walker({ id, performing }: { id: keyof typeof uniforms; performing: boolean }) {
  const { hair, face, shirt, pants, fringe, glasses } = uniforms[id]
  const girl = id === 'keerti'
  return (
    <>
      {girl && <path d="M25 27Q20 61 17 72Q30 91 58 85Q96 90 92 64Q86 50 89 25" fill={hair} />}
      {boots.map((side, i) => (
        <g key={side} transform={i ? 'translate(112 0) scale(-1 1)' : ''}>
          <g className={'leg leg-' + side}>
            <path fill={pants} d="M39 87h17l-5 24-14-1Z" />
            <path fill="#fbfcff" d="M38 106q6 4 12 1l1 10H30q-3-8 8-11Z" />
            <path d="M31 114h18" stroke="#5b81be" strokeWidth="1.6" />
          </g>
          {!performing && (
            <>
              <path d="M45 72Q16 62 12 15" fill="none" strokeWidth="13" />
              <path d="M45 72Q16 62 12 15" fill="none" stroke={face} strokeWidth="8" />
              <path fill={shirt} d="M44 64L28 51 17 63Q24 76 41 81Z" />
              <path fill={face} d="M17 18Q7 21 5 13Q2 3 8 3Q11-1 14 3Q20 2 19 9Q24 10 17 18Z" />
              <path d="M9 4v5m5-5v5" strokeWidth="1.3" stroke="#a65b47" />
            </>
          )}
        </g>
      ))}
      <path d="M41 64L36 95Q56 100 76 95L71 64Z" fill={shirt} />
      {id === 'madhav' ? (
        <>
          <path d="M45 70l11 22 11-22" fill="#fff" />
          <path d="M54 76l-1 9 3 6 3-6-1-9" fill="#235bff" strokeWidth="1" />
        </>
      ) : id === 'akshat' ? (
        <g stroke="#927a58" strokeWidth="1.3">
          <path d="M42 78l28 13M43 89l26-12m-13 0v19M39 84l25 12m8-12L49 96M40 92l30 0" />
        </g>
      ) : id === 'kushal' ? (
        <path d="M49 73v8m14-8v8M44 92l4-6h15l5 6" fill="none" stroke="#e5efff" strokeWidth="1.6" />
      ) : (
        <>
          <path
            d="M46 70l10 16 10-16"
            fill={id === 'utkarsh' ? '#ffad65' : 'none'}
            stroke="#4277ed"
            strokeWidth="3"
          />
          <path d="M51 83h10v9H51z" fill="white" strokeWidth="1.4" />
        </>
      )}
      <g className="head">
        <path fill={face} d="M28 40Q17 36 19 48Q20 55 29 54M84 40Q95 36 93 48Q92 55 83 54" />
        <path fill={face} d="M26 35Q26 10 56 10Q86 10 86 35L85 50Q83 71 56 72Q29 71 27 51Z" />
        <path fill={hair} d={fringe} />
        <path d="M36 17q7-6 18-6" stroke="#ffffff" opacity=".21" strokeWidth="3" fill="none" />
        <g fill="#f87e68" opacity=".61" stroke="none">
          <ellipse cx="36" cy="55" rx="6" ry="3" />
          <ellipse cx="76" cy="55" rx="6" ry="3" />
        </g>
        <path d="M37 36q4-3 10-1m18 0q6-2 10 1" fill="none" strokeWidth="2" />
        <g className="blink" fill="#19243a" stroke="none">
          {[43, 69].map((x) => (
            <g key={x} className={x === 69 ? 'right-eye' : 'left-eye'}>
              <ellipse cx={x} cy="46" rx="3.5" ry="5" />
              <circle cx={x + 1} cy="44" r="1.3" fill="white" />
            </g>
          ))}
          {girl && <path d="M41 44l-4-2m34 2 4-2" stroke="#19243a" strokeWidth="2" />}
        </g>
        {performing && <path className="wink" d="M64 47q5-6 10 0" fill="none" strokeWidth="3" />}
        {glasses && (
          <g fill="#ffffff18" stroke="#172745" strokeWidth="2.25">
            <rect x="30" y="38" width="23" height="16" rx="6" />
            <rect x="59" y="38" width="23" height="16" rx="6" />
            <path d="M53 44q3-3 6 0M26 41l4 2m52 0 4-2" />
          </g>
        )}
        {id === 'anmol' && <path d="M32 59q22 19 48 0Q56 84 32 59" fill={hair} stroke="none" />}
        {id === 'utkarsh' || id === 'madhav' ? (
          <path d="M50 58q6 6 12 0" fill="none" />
        ) : (
          <path d="M50 57h12q-6 13-12 0Z" fill="#f36361" strokeWidth="2" />
        )}
        {girl && (
          <g fill="#ffd967" strokeWidth="1.4">
            <circle cx="24" cy="55" r="3" />
            <circle cx="88" cy="55" r="3" />
          </g>
        )}
      </g>
      {performing && <Gesture id={id} face={face} shirt={shirt} />}
    </>
  )
}
export default function Carrier({ id, performing = false }: { id: string; performing?: boolean }) {
  return (
    <svg
      className={performing ? 'performer' : 'carrier'}
      viewBox="0 0 112 120"
      aria-hidden="true"
      stroke="#192642"
      strokeWidth="2.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {id === 'dhruv' ? (
        <Dhruv />
      ) : (
        <Walker id={id as keyof typeof uniforms} performing={performing} />
      )}
      {performing && <Flourish id={id} />}
    </svg>
  )
}
