import { useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import CubeGroup from '@/components/cube/CubeGroup'

export default function CubeScene({ facelets, animation, isAnimating, onAnimationTick }) {
  const groupRef = useRef(null)

  useFrame((_, delta) => {
    if (isAnimating) {
      onAnimationTick(delta)
      return
    }

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.25
    }
  })

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 10, 4]} intensity={1.1} />
      <directionalLight position={[-4, 2, -6]} intensity={0.35} />
      <group ref={groupRef}>
        <CubeGroup facelets={facelets} animation={animation} />
      </group>
      <OrbitControls enablePan={false} minDistance={4} maxDistance={14} enabled={!isAnimating} />
    </>
  )
}
