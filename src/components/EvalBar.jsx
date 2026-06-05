import styles from './EvalBar.module.css'

/**
 * EvalBar
 *
 * Vertical bar showing Stockfish's position evaluation.
 * White = top, Black = bottom.
 * Clamped to ±800cp (±8 pawns) for display.
 *
 * Props:
 *  - eval : number | null  (centipawns, white-positive)
 *  - mate : number | null  (moves to mate, white-positive)
 *  - isGameOver: boolean
 */

const CLAMP = 800 // centipawns

export default function EvalBar({ eval: cp, mate, isGameOver }) {
  let whitePercent = 50

  if (mate !== null && mate !== undefined) {
    whitePercent = mate > 0 ? 97 : 3
  } else if (cp !== null && cp !== undefined) {
    const clamped = Math.max(-CLAMP, Math.min(CLAMP, cp))
    // Map -800..800 → 5..95
    whitePercent = 50 + (clamped / CLAMP) * 45
  }

  const blackPercent = 100 - whitePercent

  // Label
  let label = ''
  if (mate !== null && mate !== undefined) {
    label = mate === 0 ? 'M' : `M${Math.abs(mate)}`
  } else if (cp !== null && cp !== undefined) {
    const abs = Math.abs(cp)
    label = (abs / 100).toFixed(abs < 100 ? 1 : 0)
    if (cp > 0) label = '+' + label
    if (cp < 0) label = '−' + (abs / 100).toFixed(abs < 100 ? 1 : 0)
  }

  const whiteAhead = (mate !== null ? mate > 0 : cp > 0)

  return (
    <div className={styles.bar} title={`Evaluation: ${label}`}>
      <div
        className={styles.black}
        style={{ height: `${blackPercent}%` }}
      />
      <div
        className={styles.white}
        style={{ height: `${whitePercent}%` }}
      />
      <span
        className={`${styles.label} ${whiteAhead ? styles.labelBottom : styles.labelTop}`}
      >
        {label}
      </span>
    </div>
  )
}
