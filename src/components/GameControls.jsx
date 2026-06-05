import styles from './GameControls.module.css'

/**
 * GameControls
 *
 * Undo, Flip, New Game, Export PGN, Reset Stats
 */
export default function GameControls({
  onUndo, onNewGame, onFlip, onExport, onResetStats,
  canUndo, canExport, isGameOver, flipped
}) {
  return (
    <div className={styles.controls}>
      <div className={styles.row}>
        <button
          className={`${styles.btn} ${styles.secondary}`}
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo last move (Ctrl+Z)"
        >
          <span className={styles.btnIcon}>↩</span>
          Undo
          <span className={styles.kbd}>⌃Z</span>
        </button>

        <button
          className={`${styles.btn} ${styles.secondary}`}
          onClick={onFlip}
          title="Flip board (F)"
        >
          <span className={styles.btnIcon}>{flipped ? '⬆' : '⬇'}</span>
          Flip
          <span className={styles.kbd}>F</span>
        </button>

        <button
          className={`${styles.btn} ${styles.primary}`}
          onClick={onNewGame}
          title="Start a new game"
        >
          <span className={styles.btnIcon}>⊕</span>
          New
        </button>
      </div>

      <div className={styles.row}>
        <button
          className={`${styles.btn} ${styles.secondary}`}
          onClick={onExport}
          disabled={!canExport}
          title="Download game as PGN"
        >
          <span className={styles.btnIcon}>↓</span>
          PGN
        </button>

        <button
          className={`${styles.btn} ${styles.ghost}`}
          onClick={() => {
            if (window.confirm('Reset all win/loss/draw stats?')) onResetStats()
          }}
          title="Reset player stats"
        >
          <span className={styles.btnIcon}>⟳</span>
          Stats
        </button>
      </div>
    </div>
  )
}
