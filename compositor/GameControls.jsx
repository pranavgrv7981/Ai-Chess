import styles from './GameControls.module.css'

/**
 * GameControls
 *
 * Renders action buttons for the game panel.
 *
 * Props:
 *  - onUndo       : () => void  — undo the last half-move
 *  - onReset      : () => void  — start a new game
 *  - canUndo      : boolean     — false when no moves have been made
 *  - isGameOver   : boolean     — disable undo after game ends
 */
export default function GameControls({ onUndo, onReset, canUndo, isGameOver }) {
  return (
    <div className={styles.controls}>
      <button
        className={`${styles.btn} ${styles.secondary}`}
        onClick={onUndo}
        disabled={!canUndo || isGameOver}
        title="Undo last move"
      >
        <span className={styles.btnIcon}>↩</span>
        Undo
      </button>

      <button
        className={`${styles.btn} ${styles.primary}`}
        onClick={onReset}
        title="Start a new game"
      >
        <span className={styles.btnIcon}>⊕</span>
        New Game
      </button>
    </div>
  )
}
