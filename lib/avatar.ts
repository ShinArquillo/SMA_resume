/**
 * The avatar as numbers: a pose goes in, positions and shapes come out. Everything lies on
 * a field of 100 by 100, around a disc at (50, 56) with radius 42. The drawing itself is in
 * components/Avatar.tsx, which also puts the pose on screen.
 */

export interface Pose {
  /** Where the head turns to, -1 to 1, and its tilt (degrees). */
  tx: number
  ty: number
  tilt: number
  /** Where the eyes look, -1 to 1. */
  gx: number
  gy: number
  /** The eyes, 0 shut, 1 open. `joy` turns shut eyes into happy arches. */
  left: number
  right: number
  joy: number
  /** How wide the smile is, and how far the mouth is open. */
  smile: number
  mouth: number
  blush: number
  /** Soft as a cushion: how flat the head is pressed. */
  squash: number
  /** How far the hat hopped off the head. */
  hop: number
  /** The waving hand (degrees). */
  hand: number
  /** Hair and earrings follow the head a little later: the tilt they have reached. */
  sway: number
  /** Whether the hat is there to throw a shadow. */
  shade: number
}

export const REST: Pose = {
  tx: 0, ty: 0, tilt: 0, gx: 0, gy: 0, left: 1, right: 1, joy: 0, smile: 0, mouth: 0, blush: 0.65, squash: 0, hop: 0, hand: 0, sway: 0, shade: 1,
}

/** What each mood changes. */
export const MOODS = {
  rest: {},
  happy: { smile: 1, mouth: 0.5, blush: 0.9, tilt: -4 },
  laugh: { left: 0, right: 0, joy: 1, smile: 1, mouth: 1, blush: 1, tilt: -6 },
  wink: { right: 0, joy: 1, smile: 1, mouth: 0.4, blush: 0.9, tilt: 6 },
  purr: { left: 0, right: 0, joy: 1, smile: 0.7, blush: 1, tilt: 5 },
  wow: { left: 1.1, right: 1.1, smile: -0.5, mouth: 0.5, blush: 0.8 },
  think: { gx: -0.8, gy: -1, smile: -0.5, tilt: 5 },
  talk: { smile: 0.4 },
} satisfies Record<string, Partial<Pose>>

export type Mood = keyof typeof MOODS

/**
 * The avatar at the end of the Experience story and the travelling hat know each other
 * through this. The meadow says where the hat is (in head widths from its place on the
 * head) and how far the story is; the avatar says how its head has moved, so the hat goes
 * along.
 */
export const meeting = {
  progress: 5,
  hat: [0, 0],
  head: { x: 0, y: 0, tilt: 0 },
  /** Called on every frame of the last flight. */
  watch: null as null | (() => void),
}

const r = (n: number) => Math.round(n * 100) / 100
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The head turns and bounces on the neck. Large for the body, that is what makes it cute. */
const NECK = [50, 82]
const HEAD = 1.14
/** The hat as a picture: its width, and the spot that sits on the head. */
export const HAT = { width: 124, x: 50.5, y: 14.5, tilt: -4 }
const HAT_MIDDLE = HAT.y - 0.05 * HAT.width

/** How far the head has carried the hat, in avatar widths. */
export function carried({ tx, ty, tilt, squash, hop }: Pose) {
  const [x, y] = [(HAT.x - NECK[0]) * (1 + squash * 0.7), (HAT_MIDDLE - NECK[1]) * (1 - squash)]
  const a = (tilt * Math.PI) / 180
  return {
    x: (x * Math.cos(a) - y * Math.sin(a) + NECK[0] - HAT.x + tx) / 100,
    y: (x * Math.sin(a) + y * Math.cos(a) + NECK[1] - HAT_MIDDLE + ty * 0.7 - hop) / 100,
    tilt,
  }
}

const EYES = [41, 59]

/** Every part that moves, by the name it has in the drawing. */
export function shapes(p: Pose): Record<string, string> {
  const hat = carried(p)
  const late = p.sway - p.tilt
  const out: Record<string, string> = {
    head: `translate(${r(NECK[0] + p.tx)} ${r(NECK[1] + p.ty * 0.7)}) rotate(${r(p.tilt)}) scale(${r(HEAD * (1 + p.squash * 0.7))} ${r(HEAD * (1 - p.squash))}) translate(${-NECK[0]} ${-NECK[1]})`,
    hat: `translate(${r(hat.x * 100)} ${r(hat.y * 100)}) rotate(${r(hat.tilt)} ${HAT.x} ${r(HAT_MIDDLE)})`,
    // What is near turns further than what is far
    waves: `translate(${r(-p.tx * 1.2)} 0) rotate(${r(late * 0.7)} 50 36)`,
    fringe: `translate(${r(p.tx * 0.9)} ${r(p.ty * 0.5)})`,
    face: `translate(${r(p.tx * 2.6)} ${r(p.ty * 2)})`,
    ringL: `translate(${r(-p.tx * 0.6)} 0) rotate(${r(late * 2.2)} 27.500 61)`,
    ringR: `translate(${r(-p.tx * 0.6)} 0) rotate(${r(late * 2.2)} 72.500 61)`,
    hand: `rotate(${r(p.hand)} 77 91)`,
    blush: String(r(p.blush)),
    shade: String(r(p.shade * 0.36)),
  }
  EYES.forEach((x, i) => {
    const [n, side] = i ? ['R', 1] : ['L', -1]
    const open = i ? p.right : p.left
    const shut = open < 0.16
    // The eye on the far side of a turn gets narrower
    const narrow = 1 - 0.13 * Math.max(0, p.tx * side)
    out[`eye${n}`] = `translate(${r(x + p.gx * 1.2)} ${r(58 + p.gy * 1.1)}) scale(${r(narrow * Math.max(1, open))} ${r(Math.max(0.1, open))})`
    out[`open${n}`] = shut ? '0' : '1'
    out[`shut${n}`] = shut ? '1' : '0'
    // Shut in a laugh the line bends up, in a blink it hangs down
    const end = r(mix(58.5, 60, p.joy))
    out[`lid${n}`] = `M${x - 4.2} ${end}Q${x} ${r(mix(61.5, 52.5, p.joy))} ${x + 4.2} ${end}`
  })
  // Shut, the mouth is one line; it opens downwards from there, or all around in an "oh"
  const oh = Math.min(1, Math.max(0, -2 * p.smile))
  const w = 3.5 + 2 * p.smile
  const top = mix(2.6 + 0.7 * p.smile, 1.2 - 4 * oh, Math.min(1, p.mouth * 1.6))
  const low = top + (8.4 + 4 * oh) * p.mouth
  const near = w * 0.49
  const far = w * mix(0.49, 1.02, Math.min(1, p.mouth * 2))
  const y = 66.5 - 0.9 * Math.max(0, p.smile)
  out.mouth = `M${r(50 - w)} ${r(y)}C${r(50 - near)} ${r(y + top)} ${r(50 + near)} ${r(y + top)} ${r(50 + w)} ${r(y)}C${r(50 + far)} ${r(y + low)} ${r(50 - far)} ${r(y + low)} ${r(50 - w)} ${r(y)}Z`
  out.tongue = `translate(50 ${r(y + low * 0.75 + 1.2)})`
  return out
}
