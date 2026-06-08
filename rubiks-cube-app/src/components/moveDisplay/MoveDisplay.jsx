function MoveLine({ emptyText, highlightIndex, label, moves }) {
  return (
    <div className="move-display">
      <h2>{label}</h2>
      {moves.length === 0 ? (
        <p className="move-display__empty">{emptyText}</p>
      ) : (
        <p className="move-display__list">
          {moves.map((move, index) => {
            const isDone = highlightIndex !== null && index < highlightIndex
            const isCurrent = highlightIndex !== null && index === highlightIndex

            return (
              <span
                key={`${move}-${index}`}
                className={[
                  'move-token',
                  isDone ? 'move-token--done' : '',
                  isCurrent ? 'move-token--current' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {move}
              </span>
            )
          })}
        </p>
      )}
    </div>
  )
}

export default function MoveDisplay({
  moveHistory = [],
  scrambleHistory = [],
  solutionMoves = [],
  playbackNextIndex = null,
}) {
  return (
    <div className="move-stack">
      <MoveLine
        label="Move History"
        moves={moveHistory}
        highlightIndex={null}
        emptyText="Use the move buttons or scramble the cube."
      />
      <MoveLine
        label="Scramble"
        moves={scrambleHistory}
        highlightIndex={null}
        emptyText="No scramble generated yet."
      />
      <MoveLine
        label="Solution"
        moves={solutionMoves}
        highlightIndex={solutionMoves.length > 0 ? playbackNextIndex : null}
        emptyText="Solve computes an optimal Kociemba solution for the current cube state."
      />
    </div>
  )
}
