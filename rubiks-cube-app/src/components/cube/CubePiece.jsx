import { memo, useMemo } from 'react'
import * as THREE from 'three'

const CUBIE_SIZE = 0.95
const materialCache = new Map()
const sharedGeometry = new THREE.BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE)

function getOrCreateMaterial(color) {
  if (!materialCache.has(color)) {
    materialCache.set(color, new THREE.MeshStandardMaterial({ color }))
  }

  return materialCache.get(color)
}

function CubePiece({ position, colors }) {
  const materials = useMemo(
    () => [
      getOrCreateMaterial(colors.px),
      getOrCreateMaterial(colors.nx),
      getOrCreateMaterial(colors.py),
      getOrCreateMaterial(colors.ny),
      getOrCreateMaterial(colors.pz),
      getOrCreateMaterial(colors.nz),
    ],
    [colors],
  )

  return <mesh position={position} geometry={sharedGeometry} material={materials} />
}

export default memo(CubePiece)
