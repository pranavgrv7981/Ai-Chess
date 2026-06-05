import { Chessboard } from 'react-chessboard'
import { useChess } from '../hooks/useChess'
import StatusBanner from './StatusBanner'
import MoveHistory from './MoveHistory'
import GameControls from './GameControls'
import styles from './ChessGame.module.css'

const GAME_OVER_STATUSES = new Set([
  'checkmate', 'draw', 'stalemate', 'repetition', 'insufficient',
])

/**
 * ChessGame
 *
 * Top-level composed component. Wires useChess to the board and sidebar.
 * Layout: board on the left, panel (status + history + controls) on the right.
 */
export default function ChessGame() {
  const { position, moveHistory, status, onDrop, undoMove, resetGame } = useChess()

  const isGameOver = GAME_OVER_STATUSES.has(status)

  // Custom board colors to match dark theme
  const boardStyle = {
    borderRadius: '4px',
    boxShadow: '0 8px 40px rgba(0,0,0,0.55)',
  }

  const lightSquareStyle = { backgroundColor: '#e8d5b7' }
  const darkSquareStyle  = { backgroundColor: '#8b6343' }

  return (
    <div className={styles.layout}>
      {/* ── Board ─────────────────────────────────────────────────── */}
      <div className={styles.boardWrapper}>
        <Chessboard
          position={position}
          onPieceDrop={onDrop}
          boardOrientation="white"
          customBoardStyle={boardStyle}
          customLightSquareStyle={lightSquareStyle}
          customDarkSquareStyle={darkSquareStyle}
          animationDuration={180}
          arePiecesDraggable={!isGameOver}
        />
      </div>

      {/* ── Side panel ────────────────────────────────────────────── */}
      <aside className={styles.panel}>
        <StatusBanner status={status} />

        <MoveHistory moves={moveHistory} />

        <GameControls
          onUndo={undoMove}
          onReset={resetGame}
          canUndo={moveHistory.length > 0}
          isGameOver={isGameOver}
        />
      </aside>
    </div>
  )
}
