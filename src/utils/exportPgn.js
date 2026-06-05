/**
 * exportPgn.js
 *
 * Generates and downloads a PGN file from the current game.
 */

export function exportPgn(game, profiles, config) {
  const now = new Date()
  const dateStr = now.toISOString().split('T')[0].replace(/-/g, '.')

  const whiteName = profiles?.white?.name ?? 'White'
  const blackName = profiles?.black?.name ?? 'Black'

  const headers = [
    `[Event "Casual Game"]`,
    `[Site "Chess App"]`,
    `[Date "${dateStr}"]`,
    `[White "${whiteName}"]`,
    `[Black "${blackName}"]`,
    `[Result "*"]`,
  ]

  const pgn = game.pgn()

  const fullPgn = headers.join('\n') + '\n\n' + pgn

  const blob = new Blob([fullPgn], { type: 'text/plain' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `chess_${dateStr}.pgn`
  a.click()
  URL.revokeObjectURL(url)
}
