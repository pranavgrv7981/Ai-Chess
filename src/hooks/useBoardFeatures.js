import { useState, useCallback, useMemo } from 'react'

/**
 * useBoardFeatures
 *
 * Manages visual board overlays:
 *  - Last move highlight (theme color)
 *  - Selected square (green)
 *  - Legal move dots/rings (green)
 */
export function useBoardFeatures(game, lastMove, theme) {
  const [selectedSquare, setSelectedSquare]     = useState(null)
  const [legalMoveSquares, setLegalMoveSquares] = useState([])

  const onSquareClick = useCallback((square) => {
    const piece = game.get(square)

    // Clicking own piece: select it
    if (piece && piece.color === game.turn()) {
      const moves = game.moves({ square, verbose: true })
      setSelectedSquare(square)
      setLegalMoveSquares(moves.map(m => m.to))
      return
    }

    // If a piece is selected and we click a legal target, let onDrop handle it
    // Just deselect here
    setSelectedSquare(null)
    setLegalMoveSquares([])
  }, [game])

  const clearSelection = useCallback(() => {
    setSelectedSquare(null)
    setLegalMoveSquares([])
  }, [])

  const customSquareStyles = useMemo(() => {
    const styles = {}
    const highlight = theme?.highlight ?? 'rgba(255, 214, 10, 0.35)'
    const dotColor  = theme?.dot      ?? 'rgba(0,0,0,0.25)'

    // Last move highlight
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: highlight }
      styles[lastMove.to]   = { backgroundColor: highlight }
    }

    // Selected square
    if (selectedSquare) {
      styles[selectedSquare] = { backgroundColor: 'rgba(100, 200, 120, 0.5)' }
    }

    // Legal move indicators
    legalMoveSquares.forEach(sq => {
      const hasEnemy = game.get(sq)
      styles[sq] = hasEnemy
        ? {
            background: `radial-gradient(circle, transparent 55%, ${dotColor.replace(')', ', 0.6)').replace('rgba', 'rgba')} 55%)`,
            borderRadius: 0,
          }
        : {
            background: `radial-gradient(circle, ${dotColor} 28%, transparent 28%)`,
          }
    })

    return styles
  }, [lastMove, selectedSquare, legalMoveSquares, game, theme])

  return { customSquareStyles, onSquareClick, clearSelection }
}
