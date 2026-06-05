import { useState, useCallback } from 'react'
import { Chess } from 'chess.js'

/**
 * useChess — central game-logic hook.
 *
 * Owns a Chess instance and exposes only what the UI needs:
 *  - game         : the live Chess instance (read-only for the UI)
 *  - position     : FEN string — passed directly to <Chessboard>
 *  - moveHistory  : array of { san, color } objects for the move list
 *  - status       : human-readable game-state string
 *  - onDrop       : handler for react-chessboard's onPieceDrop
 *  - undoMove     : remove the last move (undoes two half-moves in vs-CPU mode,
 *                   one in two-player mode — here we do one half-move)
 *  - resetGame    : start a fresh game
 */
export function useChess() {
  // Keep Chess instance in state so every mutation triggers a re-render.
  const [game, setGame] = useState(() => new Chess())

  // Derive everything from `game` so they are always in sync.
  const position = game.fen()
  const moveHistory = game.history({ verbose: true })

  // ─── status ──────────────────────────────────────────────────────────────
  const getStatus = useCallback((g) => {
    if (g.isCheckmate())       return 'checkmate'
    if (g.isDraw())            return 'draw'
    if (g.isStalemate())       return 'stalemate'
    if (g.isThreefoldRepetition()) return 'repetition'
    if (g.isInsufficientMaterial()) return 'insufficient'
    if (g.inCheck())           return 'check'
    return g.turn() === 'w' ? 'white' : 'black'
  }, [])

  const status = getStatus(game)

  // ─── handlers ─────────────────────────────────────────────────────────────
  /**
   * Called by react-chessboard when the user drops a piece.
   * Returns `true` to accept the move, `false` to snap it back.
   */
  const onDrop = useCallback((sourceSquare, targetSquare, piece) => {
    // Build the move object; include promotion if needed.
    const moveConfig = {
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q', // auto-promote to queen for simplicity
    }

    try {
      // chess.js throws on illegal moves when { strict: true } is the default.
      const updated = new Chess(game.fen())
      const result = updated.move(moveConfig)
      if (!result) return false
      setGame(updated)
      return true
    } catch {
      return false
    }
  }, [game])

  /** Undo the last half-move. */
  const undoMove = useCallback(() => {
    const updated = new Chess(game.fen())
    updated.undo()
    setGame(updated)
  }, [game])

  /** Reset to starting position. */
  const resetGame = useCallback(() => {
    setGame(new Chess())
  }, [])

  return {
    game,
    position,
    moveHistory,
    status,
    onDrop,
    undoMove,
    resetGame,
  }
}
