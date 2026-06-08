const SOLVED_FACELETS = 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB'

let worker = null
let requestId = 0
const pendingRequests = new Map()

let initPromise = null

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('../workers/solver.worker.js', import.meta.url), {
      type: 'module',
    })

    worker.onmessage = (event) => {
      const { id, type, moves, message } = event.data
      const pending = pendingRequests.get(id)
      if (!pending) return

      pendingRequests.delete(id)

      if (type === 'error') {
        pending.reject(new Error(message ?? 'Solver failed.'))
        return
      }

      pending.resolve(moves ?? [])
    }

    worker.onerror = (event) => {
      for (const [, pending] of pendingRequests) {
        pending.reject(new Error(event.message || 'Solver worker crashed.'))
      }
      pendingRequests.clear()
    }
  }

  return worker
}

function sendRequest(type, payload = {}) {
  const id = ++requestId

  return new Promise((resolve, reject) => {
    pendingRequests.set(id, { resolve, reject })
    getWorker().postMessage({ id, type, ...payload })
  })
}

export function isSolvedFacelets(facelets) {
  return facelets === SOLVED_FACELETS
}

export function initSolverWorker() {
  if (!initPromise) {
    initPromise = sendRequest('init')
  }

  return initPromise
}

export async function solveFacelets(facelets) {
  await initSolverWorker()
  return sendRequest('solve', { facelets })
}
