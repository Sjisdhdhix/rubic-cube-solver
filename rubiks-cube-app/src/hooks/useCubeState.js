import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Cube, { isSolved, parseMoveAnimation, randomMoves } from '@/lib/cube'
import { initSolverWorker, solveFacelets } from '@/lib/solverClient'

const DEFAULT_MOVE_DURATION = 0.32

const IDLE_PLAYBACK = { moves: [], nextIndex: 0, status: 'idle' }

export function useCubeState() {
  const [cube] = useState(() => new Cube())
  const [revision, setRevision] = useState(0)
  const [moveHistory, setMoveHistory] = useState([])
  const [scrambleHistory, setScrambleHistory] = useState([])
  const [solutionMoves, setSolutionMoves] = useState([])
  const [animation, setAnimation] = useState(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [playback, setPlayback] = useState(IDLE_PLAYBACK)
  const [moveDurationMs, setMoveDurationMs] = useState(DEFAULT_MOVE_DURATION * 1000)
  const [solverReady, setSolverReady] = useState(false)
  const [isSolving, setIsSolving] = useState(false)
  const [solverError, setSolverError] = useState(null)

  const moveQueueRef = useRef([])
  const animationRef = useRef(null)
  const playbackRef = useRef(IDLE_PLAYBACK)
  const moveDurationRef = useRef(DEFAULT_MOVE_DURATION)

  useEffect(() => {
    let cancelled = false

    initSolverWorker()
      .then(() => {
        if (!cancelled) {
          setSolverReady(true)
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setSolverError(error.message)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const refresh = useCallback(() => {
    setRevision((n) => n + 1)
  }, [])

  const facelets = useMemo(() => {
    void revision
    return cube.asString()
  }, [cube, revision])

  const cubeIsSolved = useMemo(() => isSolved(facelets), [facelets])

  const syncPlayback = useCallback(() => {
    setPlayback({ ...playbackRef.current })
  }, [])

  const resetPlayback = useCallback(() => {
    playbackRef.current = IDLE_PLAYBACK
    setPlayback(IDLE_PLAYBACK)
  }, [])

  const commitMove = useCallback(
    (notation, options = {}) => {
      cube.move(notation)
      refresh()

      if (options.record !== false) {
        setMoveHistory((moves) => [...moves, notation])
        setSolutionMoves([])
        resetPlayback()
      }
    },
    [cube, refresh, resetPlayback],
  )

  const startAnimation = useCallback((notation, options = {}) => {
    const nextAnimation = {
      ...parseMoveAnimation(notation),
      progress: 0,
      options,
    }

    animationRef.current = nextAnimation
    setAnimation(nextAnimation)
    setIsAnimating(true)
  }, [])

  const dequeueNextMove = useCallback(() => {
    const next = moveQueueRef.current.shift()
    if (!next) {
      animationRef.current = null
      setAnimation(null)
      setIsAnimating(false)
      return
    }

    startAnimation(next.notation, next.options)
  }, [startAnimation])

  const continuePlayback = useCallback(() => {
    const currentPlayback = playbackRef.current

    if (
      currentPlayback.status !== 'playing' ||
      currentPlayback.nextIndex >= currentPlayback.moves.length
    ) {
      if (currentPlayback.nextIndex >= currentPlayback.moves.length && currentPlayback.moves.length > 0) {
        playbackRef.current = { ...currentPlayback, status: 'idle' }
        syncPlayback()
      }

      if (moveQueueRef.current.length > 0) {
        dequeueNextMove()
      } else {
        animationRef.current = null
        setAnimation(null)
        setIsAnimating(false)
      }
      return
    }

    startAnimation(currentPlayback.moves[currentPlayback.nextIndex], {
      record: false,
      playback: true,
    })
  }, [dequeueNextMove, startAnimation, syncPlayback])

  const completeAnimation = useCallback(
    (current) => {
      commitMove(current.notation, current.options)

      if (current.options.playback) {
        playbackRef.current = {
          ...playbackRef.current,
          nextIndex: playbackRef.current.nextIndex + 1,
        }
        syncPlayback()
        continuePlayback()
        return
      }

      dequeueNextMove()
    },
    [commitMove, continuePlayback, dequeueNextMove],
  )

  const enqueueMoves = useCallback(
    (moves, options = {}) => {
      for (const notation of moves) {
        moveQueueRef.current.push({ notation, options })
      }

      if (!animationRef.current) {
        dequeueNextMove()
      }
    },
    [dequeueNextMove],
  )

  const clearAnimation = useCallback(() => {
    moveQueueRef.current = []
    animationRef.current = null
    setAnimation(null)
    setIsAnimating(false)
  }, [])

  const advanceAnimation = useCallback(
    (delta) => {
      const current = animationRef.current
      if (!current) return

      const nextProgress = current.progress + delta / moveDurationRef.current

      if (nextProgress < 1) {
        const updated = { ...current, progress: nextProgress }
        animationRef.current = updated
        setAnimation(updated)
        return
      }

      completeAnimation(current)
    },
    [completeAnimation],
  )

  const applyMove = useCallback(
    (move, options = {}) => {
      if (animationRef.current) {
        moveQueueRef.current.push({ notation: move, options })
        return
      }

      startAnimation(move, options)
    },
    [startAnimation],
  )

  const scramble = useCallback(() => {
    const moves = randomMoves(20)
    clearAnimation()
    resetPlayback()
    setSolverError(null)
    cube.identity()
    setScrambleHistory(moves)
    setMoveHistory([])
    setSolutionMoves([])
    refresh()
    enqueueMoves(moves, { record: true })
  }, [clearAnimation, cube, enqueueMoves, refresh, resetPlayback])

  const reset = useCallback(() => {
    clearAnimation()
    resetPlayback()
    setSolverError(null)
    cube.identity()
    setMoveHistory([])
    setScrambleHistory([])
    setSolutionMoves([])
    refresh()
  }, [clearAnimation, cube, refresh, resetPlayback])

  const solve = useCallback(async () => {
    if (cubeIsSolved || isSolving || isAnimating || !solverReady) return

    const currentFacelets = cube.asString()
    setIsSolving(true)
    setSolverError(null)

    try {
      const moves = await solveFacelets(currentFacelets)
      clearAnimation()
      playbackRef.current = { moves, nextIndex: 0, status: 'idle' }
      setPlayback({ moves, nextIndex: 0, status: 'idle' })
      setSolutionMoves(moves)
      setMoveHistory([])
    } catch (error) {
      setSolverError(error instanceof Error ? error.message : 'Solver failed.')
      resetPlayback()
      setSolutionMoves([])
    } finally {
      setIsSolving(false)
    }
  }, [clearAnimation, cube, cubeIsSolved, isAnimating, isSolving, solverReady])

  const playSolution = useCallback(() => {
    const currentPlayback = playbackRef.current
    if (currentPlayback.moves.length === 0) return
    if (currentPlayback.nextIndex >= currentPlayback.moves.length) return
    if (animationRef.current) return

    playbackRef.current = { ...currentPlayback, status: 'playing' }
    syncPlayback()
    continuePlayback()
  }, [continuePlayback, syncPlayback])

  const pauseSolution = useCallback(() => {
    if (playbackRef.current.status !== 'playing') return

    playbackRef.current = { ...playbackRef.current, status: 'paused' }
    syncPlayback()
  }, [syncPlayback])

  const stepSolution = useCallback(() => {
    const currentPlayback = playbackRef.current
    if (currentPlayback.moves.length === 0) return
    if (currentPlayback.nextIndex >= currentPlayback.moves.length) return
    if (animationRef.current) return

    playbackRef.current = { ...currentPlayback, status: 'paused' }
    syncPlayback()
    startAnimation(currentPlayback.moves[currentPlayback.nextIndex], {
      record: false,
      playback: true,
    })
  }, [startAnimation, syncPlayback])

  const setMoveSpeed = useCallback((durationMs) => {
    moveDurationRef.current = durationMs / 1000
    setMoveDurationMs(durationMs)
  }, [])

  const hasPlayback = playback.moves.length > 0
  const playbackComplete = playback.nextIndex >= playback.moves.length
  const canPlaySolution = hasPlayback && !playbackComplete && !isAnimating
  const canPauseSolution = playback.status === 'playing'
  const canStepSolution = hasPlayback && !playbackComplete && !isAnimating
  const canSolve = !cubeIsSolved && solverReady && !isAnimating && !isSolving

  return {
    cube,
    facelets,
    moveHistory,
    scrambleHistory,
    solutionMoves,
    animation,
    isAnimating,
    playback,
    moveDurationMs,
    solverReady,
    isSolving,
    solverError,
    canSolve,
    canPlaySolution,
    canPauseSolution,
    canStepSolution,
    applyMove,
    advanceAnimation,
    scramble,
    reset,
    solve,
    playSolution,
    pauseSolution,
    stepSolution,
    setMoveSpeed,
  }
}
