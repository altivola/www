// The hero scene: the Pinguin Charming crate pops one product card at a time and it hops into the
// shipping box. Built on engine.ts (same engine as the Pichy Wedding homepage).
import {
  box,
  clipAbove,
  ease,
  echo,
  el,
  lerp,
  MB,
  type Projector,
  pathOf,
  projector,
  ring,
  span,
  travel,
  type Vec2,
  type Vec3,
  v,
} from './engine'

export const products = ['Pichy DB', 'Pichy Wedding', 'Codex for VS Code', 'Pichy Sites'] as const

const LOOP = 2.8
const tau = Math.PI * 2
const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP

type Mark = { pts: [number, number][]; close?: boolean; cls: string }

function ellipse(cx: number, cz: number, rx: number, rz: number, seg = 24): [number, number][] {
  return Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * tau
    return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz] as [number, number]
  })
}

function heart(cx: number, cz: number, s: number): [number, number][] {
  return Array.from({ length: 29 }, (_, i) => {
    const a = (i / 28) * tau
    const x = 16 * Math.sin(a) ** 3
    const z = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)
    return [cx + (x / 17) * s, cz + (z / 17) * s] as [number, number]
  })
}

// One glyph per product, drawn on the card face in local x/z (card is 44 wide, 54 tall).
const glyphs: Mark[][] = [
  [
    { pts: ellipse(0, 14, 13, 4.5), close: true, cls: 'k paper' },
    {
      pts: [
        [-13, 14],
        [-13, -6],
      ],
      cls: 'd',
    },
    {
      pts: [
        [13, 14],
        [13, -6],
      ],
      cls: 'd',
    },
    {
      pts: ellipse(0, 4, 13, 4.5, 24)
        .slice(12)
        .concat([[13, 4]]),
      cls: 'd',
    },
    { pts: ellipse(0, -6, 13, 4.5, 24).slice(0, 13), cls: 'd' },
    {
      pts: [
        [-12, -18],
        [12, -18],
      ],
      cls: 'd',
    },
  ],
  [
    {
      pts: [
        [-15, 14],
        [15, 14],
        [15, -6],
        [-15, -6],
      ],
      close: true,
      cls: 'k paper',
    },
    {
      pts: [
        [-15, 14],
        [0, 2],
        [15, 14],
      ],
      cls: 'd',
    },
    { pts: heart(0, -15, 6), close: true, cls: 'k ink' },
  ],
  [
    {
      pts: [
        [-6, 14],
        [-15, 4],
        [-6, -6],
      ],
      cls: 'o-thin',
    },
    {
      pts: [
        [6, 14],
        [15, 4],
        [6, -6],
      ],
      cls: 'o-thin',
    },
    {
      pts: [
        [3, 16],
        [-3, -8],
      ],
      cls: 'o-thin',
    },
    {
      pts: [
        [-12, -18],
        [12, -18],
      ],
      cls: 'd',
    },
  ],
  [
    {
      pts: [
        [-16, 16],
        [16, 16],
        [16, -8],
        [-16, -8],
      ],
      close: true,
      cls: 'k paper',
    },
    {
      pts: [
        [-16, 10],
        [16, 10],
      ],
      cls: 'd',
    },
    {
      pts: [
        [-12, 4],
        [4, 4],
      ],
      cls: 'd',
    },
    {
      pts: [
        [-12, -1],
        [10, -1],
      ],
      cls: 'd',
    },
    {
      pts: [
        [-12, -18],
        [12, -18],
      ],
      cls: 'd',
    },
  ],
]

const W = 44
const T = 2.5
const H = 54
const from: Vec3 = [40, 34, 46]
const to: Vec3 = [176, 30, 34]

type Pose = { c: Vec3; angle: number; clip: number }

function pose(p: number): Pose {
  const below = (z: number) => z - H / 2 - 2
  const clear = (z: number) => z + H / 2 + 4
  if (p < 0.3) {
    const k = ease.out3(span(p, 0.06, 0.3))
    return { c: [from[0], from[1], lerp(below(from[2]), clear(from[2]), k)], angle: 0, clip: from[2] }
  }
  if (p < 0.7) {
    const k = span(p, 0.3, 0.7)
    const z = lerp(clear(from[2]), clear(to[2]), k) + 4 * 52 * k * (1 - k)
    return { c: [lerp(from[0], to[0], k), lerp(from[1], to[1], k), z], angle: tau * k, clip: k < 0.5 ? from[2] : to[2] }
  }
  const k = ease.in2(span(p, 0.7, 0.9))
  return { c: [to[0], to[1], lerp(clear(to[2]), below(to[2]), k)], angle: 0, clip: to[2] }
}

const faces: { n: Vec3; q: Vec3[]; cls: string }[] = [
  {
    n: [0, -1, 0],
    q: [
      [-W / 2, -T / 2, H / 2],
      [W / 2, -T / 2, H / 2],
      [W / 2, -T / 2, -H / 2],
      [-W / 2, -T / 2, -H / 2],
    ],
    cls: 'card',
  },
  {
    n: [0, 1, 0],
    q: [
      [W / 2, T / 2, H / 2],
      [-W / 2, T / 2, H / 2],
      [-W / 2, T / 2, -H / 2],
      [W / 2, T / 2, -H / 2],
    ],
    cls: 'card',
  },
  {
    n: [0, 0, 1],
    q: [
      [-W / 2, -T / 2, H / 2],
      [W / 2, -T / 2, H / 2],
      [W / 2, T / 2, H / 2],
      [-W / 2, T / 2, H / 2],
    ],
    cls: 'paper',
  },
  {
    n: [0, 0, -1],
    q: [
      [-W / 2, -T / 2, -H / 2],
      [-W / 2, T / 2, -H / 2],
      [W / 2, T / 2, -H / 2],
      [W / 2, -T / 2, -H / 2],
    ],
    cls: 'paper',
  },
  {
    n: [1, 0, 0],
    q: [
      [W / 2, -T / 2, H / 2],
      [W / 2, T / 2, H / 2],
      [W / 2, T / 2, -H / 2],
      [W / 2, -T / 2, -H / 2],
    ],
    cls: 'paper',
  },
  {
    n: [-1, 0, 0],
    q: [
      [-W / 2, T / 2, H / 2],
      [-W / 2, -T / 2, H / 2],
      [-W / 2, -T / 2, -H / 2],
      [-W / 2, T / 2, -H / 2],
    ],
    cls: 'paper',
  },
]

const axis: Vec3 = [0, 1, 0]
const local = (x: number, y: number, z: number, at: Pose): Vec3 => v.add(at.c, v.rot([x, y, z], axis, at.angle))

function staticBlock(P: Projector, b: [number, number, number, number, number, number], g: Element, top = 'paper') {
  const [x0, y0, , x1, y1] = b
  const foot: Vec3[] = [
    [x0, y0, 0],
    [x1, y0, 0],
    [x1, y1, 0],
    [x0, y1, 0],
  ]
  el('path', { d: pathOf(foot.map(P).map((p): Vec2 => [p[0] - 9, p[1] + 10])), class: 'ink shadow' }, g)
  for (const F of box(...b, top).filter((face) => v.dot(face.n, P.V) > 0)) {
    el('path', { d: pathOf(F.q.map(P)), class: `o ${F.cls}` }, g)
  }
}

function slot(P: Projector, x0: number, y0: number, x1: number, y1: number, z: number, g: Element) {
  const pts: Vec3[] = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]
  el('path', { d: pathOf(pts.map(P)), class: 'ink' }, g)
}

const front = (P: Projector, y: number, pts: [number, number][], g: Element, cls: string, close = true) =>
  el(
    'path',
    {
      d: pathOf(
        pts.map(([x, z]) => P([x, y, z])),
        close,
      ),
      class: cls,
    },
    g,
  )

export const view: [number, number, number] = [0, 70, 290]
export const still = 1.4

/** Builds the scene into svg. Returns render(t, win, ppu) and calls onProduct when the card changes. */
export function build(svg: SVGSVGElement, onProduct: (index: number) => void) {
  const P = projector([24, 236])
  const back = el('g', {}, svg)
  // Pinguin Charming crate with the brand mark on its front.
  staticBlock(P, [0, 0, 0, 84, 64, 46], back)
  front(
    P,
    0,
    [
      [14, 38],
      [36, 38],
      [36, 14],
      [14, 14],
    ],
    back,
    'k card',
  )
  front(
    P,
    -0.2,
    ring([25, 0, 27], [1, 0, 0], [0, 0, 1], 6, 20).map((p): [number, number] => [p[0], p[2]]),
    back,
    'd',
  )
  front(
    P,
    -0.2,
    [
      [31, 33],
      [31, 19],
    ],
    back,
    'd',
    false,
  )
  front(
    P,
    0,
    [
      [46, 30],
      [72, 30],
    ],
    back,
    'd',
    false,
  )
  front(
    P,
    0,
    [
      [46, 22],
      [64, 22],
    ],
    back,
    'd',
    false,
  )
  slot(P, 16, 32, 64, 36, 46, back)
  // Shipping box.
  staticBlock(P, [140, 0, 0, 212, 60, 34], back)
  front(
    P,
    0,
    [
      [150, 17],
      [170, 17],
    ],
    back,
    'dash',
    false,
  )
  front(
    P,
    0,
    [
      [184, 22],
      [196, 17],
      [184, 12],
    ],
    back,
    'd',
    false,
  )
  slot(P, 152, 28, 200, 32, 34, back)
  const burstG = el('g', { class: 'burst' }, back)
  const apex = P([108, 32, 150])
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * tau - Math.PI / 2
    el(
      'line',
      {
        x1: String(apex[0] + Math.cos(a) * 30),
        y1: String(apex[1] + Math.sin(a) * 30),
        x2: String(apex[0] + Math.cos(a) * 39),
        y2: String(apex[1] + Math.sin(a) * 39),
        class: 'd',
      },
      burstG,
    )
  }

  const hero = el('g', {}, svg)
  const cards = glyphs.map((marks) => {
    const group = el('g', {}, hero)
    const fx = echo(group, (g) => ({
      faces: faces.map((F) => el('path', { class: `o ${F.cls}` }, g)),
      marks: marks.map((m) => el('path', { class: m.cls }, g)),
    }))
    return { group, fx, marks }
  })

  const corners = (at: Pose) =>
    (
      [
        [-W / 2, -T / 2, H / 2],
        [W / 2, -T / 2, H / 2],
        [W / 2, T / 2, -H / 2],
        [-W / 2, T / 2, -H / 2],
      ] as Vec3[]
    ).map(([x, y, z]) => local(x, y, z, at))

  let shown = -1
  return (time: number, win: number, ppu: number) => {
    const index = ((Math.floor(time / LOOP) % cards.length) + cards.length) % cards.length
    if (index !== shown) {
      shown = index
      cards.forEach((c, i) => {
        c.group.style.display = i === index ? '' : 'none'
      })
      onProduct(index)
    }
    const card = cards[index]
    if (!card) return
    const at = (s: number) => pose(wrap(s) / LOOP)
    const a = corners(at(time - win / 2)).map(P)
    const b = corners(at(time + win / 2)).map(P)
    const streak = win ? travel(a, b, ppu) : 0
    card.fx.paint((L, u) => {
      const ps = at(time + u * win)
      faces.forEach((F, i) => {
        const node = L.faces[i] as SVGPathElement
        if (v.dot(v.rot(F.n, axis, ps.angle), P.V) <= 0) {
          node.setAttribute('d', '')
          return
        }
        node.setAttribute(
          'd',
          pathOf(
            clipAbove(
              F.q.map(([x, y, z]) => local(x, y, z, ps)),
              ps.clip,
            ).map(P),
          ),
        )
      })
      const facing = v.dot(v.rot([0, -1, 0], axis, ps.angle), P.V) > 0
      card.marks.forEach((m, i) => {
        const node = L.marks[i] as SVGPathElement
        const pts = m.pts.map(([x, z]) => local(x, -T / 2 - 0.2, z, ps))
        if (!facing || pts.some((p) => p[2] < ps.clip)) {
          node.setAttribute('d', '')
          return
        }
        node.setAttribute('d', pathOf(pts.map(P), m.close ?? false))
      })
    }, streak)
    const p = wrap(time) / LOOP
    burstG.style.opacity = String(Math.max(0, 1 - Math.abs(p - 0.5) / 0.1))
  }
}

export { LOOP, MB }
