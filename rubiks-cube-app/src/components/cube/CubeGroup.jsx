import { useMemo } from 'react'
import { isCubieOnLayer } from '@/lib/cube'
import { getCubieFaceColors } from '@/utils/cubeMap'
import { easeOutCubic } from '@/utils/easing'
import Cubie from '@/components/cube/Cubie'

const LAYER = [-1, 0, 1]

function buildCubies(facelets) {
  const cubies = []

  for (const x of LAYER) {
    for (const y of LAYER) {
      for (const z of LAYER) {
        if (x === 0 && y === 0 && z === 0) continue
        cubies.push({
          key: `${x}${y}${z}`,
          x,
          y,
          z,
          faceColors: getCubieFaceColors(facelets, x, y, z),
        })
      }
    }
  }

  return cubies
}

function rotationForAxis(axis, angle) {
  if (axis === 'x') return [angle, 0, 0]
  if (axis === 'y') return [0, angle, 0]
  return [0, 0, angle]
}

export default function CubeGroup({ facelets, animation }) {
  const cubies = useMemo(() => buildCubies(facelets), [facelets])

  const { staticCubies, layerCubies, layerRotation } = useMemo(() => {
    if (!animation) {
      return {
        staticCubies: cubies,
        layerCubies: [],
        layerRotation: [0, 0, 0],
      }
    }

    const easedProgress = easeOutCubic(animation.progress)
    const angle = animation.angle * easedProgress

    return {
      staticCubies: cubies.filter(
        (cubie) => !isCubieOnLayer(cubie.x, cubie.y, cubie.z, animation.axis, animation.layer),
      ),
      layerCubies: cubies.filter((cubie) =>
        isCubieOnLayer(cubie.x, cubie.y, cubie.z, animation.axis, animation.layer),
      ),
      layerRotation: rotationForAxis(animation.axis, angle),
    }
  }, [animation, cubies])

  return (
    <group>
      {staticCubies.map((cubie) => (
        <Cubie
          key={cubie.key}
          x={cubie.x}
          y={cubie.y}
          z={cubie.z}
          faceColors={cubie.faceColors}
        />
      ))}

      {layerCubies.length > 0 && (
        <group rotation={layerRotation}>
          {layerCubies.map((cubie) => (
            <Cubie
              key={cubie.key}
              x={cubie.x}
              y={cubie.y}
              z={cubie.z}
              faceColors={cubie.faceColors}
            />
          ))}
        </group>
      )}
    </group>
  )
}
