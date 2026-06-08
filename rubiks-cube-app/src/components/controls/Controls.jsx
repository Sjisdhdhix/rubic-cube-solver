import { MOVE_NOTATIONS } from '@/lib/cube'

export default function Controls({
  canSolve,
  isAnimating,
  isSolving,
  solverReady,
  solverError,
  onMove,
  onScramble,
  onSolve,
  onReset,
}) {
  const solveLabel = isSolving ? 'Solving...' : 'Solve'

  return (
    <div className="controls-panel">
      {!solverReady && !solverError && (
        <p className="status-hint">Initializing optimal solver...</p>
      )}
      {solverError && <p className="status-hint status-hint--error">{solverError}</p>}
      {isAnimating && <p className="status-hint">Animating move...</p>}

      <div className="primary-actions">
        <button type="button" onClick={onScramble} disabled={isAnimating || isSolving}>
          Scramble
        </button>
        <button type="button" onClick={onSolve} disabled={!canSolve}>
          {solveLabel}
        </button>
        <button type="button" onClick={onReset} disabled={isAnimating || isSolving}>
          Reset
        </button>
      </div>

      <div className="move-grid" aria-label="Cube move controls">
        {MOVE_NOTATIONS.map((move) => (
          <button
            key={move}
            type="button"
            onClick={() => onMove(move)}
            disabled={isAnimating || isSolving}
          >
            {move}
          </button>
        ))}
      </div>
    </div>
  )
}
