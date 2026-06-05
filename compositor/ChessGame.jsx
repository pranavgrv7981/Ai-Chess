import { useState } from 'react'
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
 * Supports 'local' (two-player) and 'ai' modes.
 */
export default function ChessGame({ mode = 'local', playerColor = 'w' }) {
  const {
    position,
    moveHistory,
    status,
    isThinking,
    onDrop,
    undoMove,
    resetGame,
  } = useChess({ mode, playerColor })

  const isGameOver = GAME_OVER_STATUSES.has(status)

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
        {/* "AI is thinking" overlay — only shown when AI is actually calculating */}
        {isThinking && (
          <div style={{
            position: 'absolute',
            top: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.75)',
            color: '#fff',
            padding: '6px 14px',
            borderRadius: 6,
            fontSize: 13,
            zIndex: 10,
            pointerEvents: 'none',
          }}>
            ♟ AI is thinking…
          </div>
        )}
        <div style={{ position: 'relative' }}>
          <Chessboard
            position={position}
            onPieceDrop={onDrop}
            boardOrientation={playerColor === 'b' ? 'black' : 'white'}
            customBoardStyle={boardStyle}
            customLightSquareStyle={lightSquareStyle}
            customDarkSquareStyle={darkSquareStyle}
            animationDuration={180}
            arePiecesDraggable={!isGameOver && !isThinking}
          />
        </div>
      </div>

      {/* ── Side panel ────────────────────────────────────────────── */}
      <aside className={styles.panel}>
        <StatusBanner status={isThinking ? 'thinking' : status} />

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
