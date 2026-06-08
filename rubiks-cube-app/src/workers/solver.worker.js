import { Cube, initSolver, solve } from 'rubik-solver'

let initialized = false

function ensureSolverReady() {
  if (!initialized) {
    initSolver()
    initialized = true
  }
}

function parseSolution(solution) {
  if (!solution) return []
  return solution.trim().split(/\s+/).filter(Boolean)
}

self.onmessage = (event) => {
  const { id, type, facelets } = event.data

  try {
    if (type === 'init') {
      ensureSolverReady()
      self.postMessage({ id, type: 'ready' })
      return
    }

    if (type === 'solve') {
      ensureSolverReady()

      const cube = Cube.fromString(facelets)
      const verification = cube.verify()
      if (verification !== true) {
        self.postMessage({ id, type: 'error', message: String(verification) })
        return
      }

      if (cube.isSolved()) {
        self.postMessage({ id, type: 'solution', moves: [] })
        return
      }

      const solution = solve(cube)
      if (!solution) {
        self.postMessage({ id, type: 'error', message: 'No solution found within move limit.' })
        return
      }

      self.postMessage({ id, type: 'solution', moves: parseSolution(solution) })
    }
  } catch (error) {
    self.postMessage({
      id,
      type: 'error',
      message: error instanceof Error ? error.message : 'Solver failed.',
    })
  }
}
