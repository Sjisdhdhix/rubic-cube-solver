const FACES = 'URFDLB'

/** Read one sticker from a 54-char URFDLB facelet string. */
export function getSticker(facelets, face, row, col) {
  const faceIndex = FACES.indexOf(face)
  return facelets[faceIndex * 9 + row * 3 + col]
}

/**
 * Sticker indices for the cubie at (x, y, z), each in {-1, 0, 1}.
 * Matches the app's cube layout (U on top, F toward viewer when solved).
 */
export function getCubieFaceColors(facelets, x, y, z) {
  const colors = {}

  if (y === 1) colors.U = getSticker(facelets, 'U', z + 1, x + 1)
  if (y === -1) colors.D = getSticker(facelets, 'D', 1 - z, x + 1)
  if (z === 1) colors.F = getSticker(facelets, 'F', 1 - y, x + 1)
  if (z === -1) colors.B = getSticker(facelets, 'B', 1 - y, 1 - x)
  if (x === 1) colors.R = getSticker(facelets, 'R', 1 - y, 1 - z)
  if (x === -1) colors.L = getSticker(facelets, 'L', 1 - y, z + 1)

  return colors
}
