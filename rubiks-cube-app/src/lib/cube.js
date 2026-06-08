export const BASE_MOVES = ['U', 'D', 'F', 'B', 'L', 'R']
export const MOVE_SUFFIXES = ['', "'", '2']
export const MOVE_NOTATIONS = BASE_MOVES.flatMap((move) =>
  MOVE_SUFFIXES.map((suffix) => `${move}${suffix}`),
)

const FACES = ['U', 'R', 'F', 'D', 'L', 'B']
export const AXIS_INDEX = { x: 0, y: 1, z: 2 }
const MOVE_DEFS = {
  U: ['y', 1, -1],
  D: ['y', -1, 1],
  F: ['z', 1, -1],
  B: ['z', -1, 1],
  L: ['x', -1, 1],
  R: ['x', 1, -1],
}

export function inverseMove(move) {
  if (move.endsWith('2')) return move
  if (move.endsWith("'")) return move.slice(0, -1)
  return `${move}'`
}

export function invertMoves(moves) {
  return [...moves].reverse().map(inverseMove)
}

export function parseMoveAnimation(notation) {
  const face = notation[0]
  const suffix = notation.slice(1)
  const [axis, layer, direction] = MOVE_DEFS[face]
  const turns = suffix === '2' ? 2 : 1
  const signedDirection = suffix === "'" ? -direction : direction
  const angle = signedDirection * turns * (Math.PI / 2)

  return { axis, layer, angle, notation }
}

export function isCubieOnLayer(x, y, z, axis, layer) {
  const position = [x, y, z]
  return position[AXIS_INDEX[axis]] === layer
}

export const SOLVED_FACELETS =
  'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB'

export function isSolved(facelets) {
  return facelets === SOLVED_FACELETS
}

export function randomMoves(count = 20) {
  const moves = []
  let previousFace = null

  while (moves.length < count) {
    const face = BASE_MOVES[Math.floor(Math.random() * BASE_MOVES.length)]
    if (face === previousFace) continue

    const suffix = MOVE_SUFFIXES[Math.floor(Math.random() * MOVE_SUFFIXES.length)]
    moves.push(`${face}${suffix}`)
    previousFace = face
  }

  return moves
}

function faceFromNormal([x, y, z]) {
  if (y === 1) return 'U'
  if (x === 1) return 'R'
  if (z === 1) return 'F'
  if (y === -1) return 'D'
  if (x === -1) return 'L'
  return 'B'
}

function faceletIndex(face, [x, y, z]) {
  const offset = FACES.indexOf(face) * 9

  switch (face) {
    case 'U':
      return offset + (z + 1) * 3 + (x + 1)
    case 'R':
      return offset + (1 - y) * 3 + (1 - z)
    case 'F':
      return offset + (1 - y) * 3 + (x + 1)
    case 'D':
      return offset + (1 - z) * 3 + (x + 1)
    case 'L':
      return offset + (1 - y) * 3 + (z + 1)
    case 'B':
      return offset + (1 - y) * 3 + (1 - x)
    default:
      return offset
  }
}

function rotateVector([x, y, z], axis, direction) {
  if (axis === 'x') return direction === 1 ? [x, -z, y] : [x, z, -y]
  if (axis === 'y') return direction === 1 ? [z, y, -x] : [-z, y, x]
  return direction === 1 ? [-y, x, z] : [y, -x, z]
}

function createSolvedStickers() {
  const stickers = []

  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        if (y === 1) stickers.push({ position: [x, y, z], normal: [0, 1, 0], color: 'U' })
        if (x === 1) stickers.push({ position: [x, y, z], normal: [1, 0, 0], color: 'R' })
        if (z === 1) stickers.push({ position: [x, y, z], normal: [0, 0, 1], color: 'F' })
        if (y === -1) stickers.push({ position: [x, y, z], normal: [0, -1, 0], color: 'D' })
        if (x === -1) stickers.push({ position: [x, y, z], normal: [-1, 0, 0], color: 'L' })
        if (z === -1) stickers.push({ position: [x, y, z], normal: [0, 0, -1], color: 'B' })
      }
    }
  }

  return stickers
}

export default class Cube {
  constructor() {
    this.identity()
  }

  identity() {
    this.stickers = createSolvedStickers()
  }

  turn(axis, layer, direction) {
    const axisIndex = AXIS_INDEX[axis]

    this.stickers = this.stickers.map((sticker) => {
      if (sticker.position[axisIndex] !== layer) return sticker

      return {
        ...sticker,
        position: rotateVector(sticker.position, axis, direction),
        normal: rotateVector(sticker.normal, axis, direction),
      }
    })
  }

  move(notation) {
    const face = notation[0]
    const suffix = notation.slice(1)
    const [axis, layer, direction] = MOVE_DEFS[face]
    const turns = suffix === '2' ? 2 : 1
    const signedDirection = suffix === "'" ? -direction : direction

    for (let i = 0; i < turns; i += 1) {
      this.turn(axis, layer, signedDirection)
    }
  }

  applyMoves(moves) {
    for (const move of moves) {
      this.move(move)
    }
  }

  asString() {
    const facelets = Array.from({ length: 54 }, (_, index) => FACES[Math.floor(index / 9)])

    for (const sticker of this.stickers) {
      const face = faceFromNormal(sticker.normal)
      facelets[faceletIndex(face, sticker.position)] = sticker.color
    }

    return facelets.join('')
  }
}
