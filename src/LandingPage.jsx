import { useState } from 'react'
import styles from './LandingPage.module.css'

/**
 * LandingPage
 *
 * Chess.com-style home screen with:
 *  - Animated chess background
 *  - New Game / Analyse Game cards
 *  - Sub-menu: Play Locally / Play with AI (on New Game click)
 *
 * Props:
 *  - onPlayLocal  : () => void
 *  - onPlayAI     : () => void
 *  - onAnalyse    : () => void
 */
export default function LandingPage({ onPlayLocal, onPlayAI, onAnalyse }) {
  const [showModes, setShowModes] = useState(false)

  return (
    <div className={styles.root}>
      {/* ── Animated chess board background ─────────────────────── */}
      <ChessBackground />

      {/* ── Dark overlay ─────────────────────────────────────────── */}
      <div className={styles.overlay} />

      {/* ── Content ──────────────────────────────────────────────── */}
      <div className={styles.content}>
        {/* Logo / title */}
        <div className={styles.logoRow}>
          <span className={styles.logoIcon}>♔</span>
          <h1 className={styles.title}>KnightMoves</h1>
        </div>
        <p className={styles.subtitle}>Play. Learn. Master.</p>

        {!showModes ? (
          /* ── Main menu ────────────────────────────────────────── */
          <div className={styles.cards}>
            <button
              className={`${styles.card} ${styles.cardPrimary}`}
              onClick={() => setShowModes(true)}
            >
              <span className={styles.cardIcon}>♙</span>
              <span className={styles.cardTitle}>New Game</span>
              <span className={styles.cardDesc}>Start a fresh match</span>
            </button>

            <button
              className={`${styles.card} ${styles.cardSecondary}`}
              onClick={onAnalyse}
            >
              <span className={styles.cardIcon}>♗</span>
              <span className={styles.cardTitle}>Analyse Game</span>
              <span className={styles.cardDesc}>Review & explore positions</span>
            </button>
          </div>
        ) : (
          /* ── Mode picker ──────────────────────────────────────── */
          <div className={styles.modeWrapper}>
            <p className={styles.modeHeading}>Choose your game mode</p>
            <div className={styles.cards}>
              <button
                className={`${styles.card} ${styles.cardLocal}`}
                onClick={onPlayLocal}
              >
                <span className={styles.cardIcon}>♟</span>
                <span className={styles.cardTitle}>Play Locally</span>
                <span className={styles.cardDesc}>Two players, one board</span>
              </button>

              <button
                className={`${styles.card} ${styles.cardAI}`}
                onClick={onPlayAI}
              >
                <span className={styles.cardIcon}>♜</span>
                <span className={styles.cardTitle}>Play with AI</span>
                <span className={styles.cardDesc}>Challenge the computer</span>
              </button>
            </div>

            <button
              className={styles.backBtn}
              onClick={() => setShowModes(false)}
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── SVG chess board background ─────────────────────────────────────────── */
function ChessBackground() {
  const COLS = 10
  const ROWS = 8
  const SIZE = 120 // px per square

  const pieces = ['♔', '♕', '♖', '♗', '♘', '♙', '♚', '♛', '♜', '♝', '♞', '♟']

  // Scatter a handful of pieces at fixed positions for visual interest
  const scattered = [
    { piece: '♔', col: 1, row: 1 },
    { piece: '♛', col: 4, row: 3 },
    { piece: '♞', col: 7, row: 1 },
    { piece: '♜', col: 2, row: 5 },
    { piece: '♝', col: 6, row: 6 },
    { piece: '♟', col: 9, row: 4 },
    { piece: '♙', col: 0, row: 6 },
    { piece: '♕', col: 5, row: 0 },
    { piece: '♖', col: 3, row: 7 },
    { piece: '♘', col: 8, row: 2 },
  ]

  return (
    <div className={styles.bgBoard}>
      {Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => {
          const isLight = (r + c) % 2 === 0
          const sp = scattered.find(s => s.col === c && s.row === r)
          return (
            <div
              key={`${r}-${c}`}
              className={`${styles.bgSquare} ${isLight ? styles.bgLight : styles.bgDark}`}
              style={{ width: SIZE, height: SIZE }}
            >
              {sp && (
                <span className={styles.bgPiece}>{sp.piece}</span>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
