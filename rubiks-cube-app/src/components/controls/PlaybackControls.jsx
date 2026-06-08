export default function PlaybackControls({
  canPlay,
  canPause,
  canStep,
  moveDurationMs,
  playback,
  onPlay,
  onPause,
  onStep,
  onSpeedChange,
}) {
  const hasSequence = playback.moves.length > 0
  const progressLabel = hasSequence
    ? `${Math.min(playback.nextIndex, playback.moves.length)} / ${playback.moves.length}`
    : '0 / 0'

  return (
    <section className="playback-panel" aria-label="Solution playback controls">
      <div className="playback-header">
        <h2>Solution Playback</h2>
        <span className="playback-progress">{progressLabel}</span>
      </div>

      <div className="playback-actions">
        <button type="button" onClick={onPlay} disabled={!canPlay}>
          Play
        </button>
        <button type="button" onClick={onPause} disabled={!canPause}>
          Pause
        </button>
        <button type="button" onClick={onStep} disabled={!canStep}>
          Step
        </button>
      </div>

      <label className="speed-control">
        <span>Move speed ({moveDurationMs}ms)</span>
        <input
          type="range"
          min={150}
          max={2000}
          step={50}
          value={moveDurationMs}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
        />
      </label>
    </section>
  )
}
