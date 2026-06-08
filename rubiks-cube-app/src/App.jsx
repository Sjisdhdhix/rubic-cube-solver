import { Canvas } from '@react-three/fiber'
import ErrorBoundary from '@/components/ErrorBoundary'
import Controls from '@/components/controls/Controls'
import PlaybackControls from '@/components/controls/PlaybackControls'
import CubeScene from '@/components/cube/CubeScene'
import MoveDisplay from '@/components/moveDisplay/MoveDisplay'
import { useCubeState } from '@/hooks/useCubeState'
import './App.css'

export default function App() {
  const {
    facelets,
    moveHistory,
    scrambleHistory,
    solutionMoves,
    animation,
    isAnimating,
    playback,
    moveDurationMs,
    canSolve,
    canPlaySolution,
    canPauseSolution,
    canStepSolution,
    solverReady,
    isSolving,
    solverError,
    applyMove,
    advanceAnimation,
    scramble,
    reset,
    solve,
    playSolution,
    pauseSolution,
    stepSolution,
    setMoveSpeed,
  } = useCubeState()

  return (
    <main className="app-shell">
      <section className="cube-stage" aria-label="Interactive Rubik's cube">
        <ErrorBoundary>
          <Canvas camera={{ position: [4.5, 4, 6], fov: 42 }}>
            <CubeScene
              facelets={facelets}
              animation={animation}
              isAnimating={isAnimating}
              onAnimationTick={advanceAnimation}
            />
          </Canvas>
        </ErrorBoundary>
      </section>

      <aside className="side-panel" aria-label="Cube controls">
        <div>
          <p className="eyebrow">Rubik's Cube</p>
          <h1>Web Solver</h1>
          <p className="summary">
            Scramble the cube, compute an optimal Kociemba solution, then play it back with pause,
            step, and speed controls.
          </p>
        </div>

        <Controls
          canSolve={canSolve}
          isAnimating={isAnimating}
          isSolving={isSolving}
          solverReady={solverReady}
          solverError={solverError}
          onMove={applyMove}
          onScramble={scramble}
          onSolve={solve}
          onReset={reset}
        />
        <PlaybackControls
          canPlay={canPlaySolution}
          canPause={canPauseSolution}
          canStep={canStepSolution}
          moveDurationMs={moveDurationMs}
          playback={playback}
          onPlay={playSolution}
          onPause={pauseSolution}
          onStep={stepSolution}
          onSpeedChange={setMoveSpeed}
        />
        <MoveDisplay
          moveHistory={moveHistory}
          scrambleHistory={scrambleHistory}
          solutionMoves={solutionMoves}
          playbackNextIndex={playback.nextIndex}
        />
      </aside>
    </main>
  )
}
