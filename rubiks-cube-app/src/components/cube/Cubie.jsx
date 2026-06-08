import { useMemo } from 'react'
import * as THREE from 'three'
import { FACE_COLORS, DEFAULT_STICKER } from '@/constants/colors'

const BOX_FACES = ['R', 'L', 'U', 'D', 'F', 'B']

const CUBIE_SIZE = 0.95
const GAP = 1.05

export default function Cubie({ x, y, z, faceColors }) {
  const materials = useMemo(
    () =>
      BOX_FACES.map((face) => {
        const letter = faceColors[face]
        const color = letter ? FACE_COLORS[letter] : DEFAULT_STICKER
        return new THREE.MeshStandardMaterial({ color })
      }),
    [faceColors],
  )

  return (
    <mesh position={[x * GAP, y * GAP, z * GAP]} material={materials}>
      <boxGeometry args={[CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE]} />
    </mesh>
  )
}
