import { getCapturedPieces, PIECE_GLYPHS, PIECE_ORDER } from '../utils/capturedPieces'
import styles from './CapturedPieces.module.css'

/**
 * CapturedPieces
 *
 * Shows which pieces each side has captured, plus a material advantage score.
 *
 * Props:
 *  - moves : verbose move history from chess.js
 */
export default function CapturedPieces({ moves }) {
  const { white, black, advantage } = getCapturedPieces(moves)

  return (
    <div className={styles.wrapper}>
      <Row label="♚" captured={black} side="black" />
      <Row label="♔" captured={white} side="white" />
      {advantage !== 0 && (
        <div className={styles.advantage}>
          {advantage > 0 ? `+${advantage} White` : `+${Math.abs(advantage)} Black`}
        </div>
      )}
    </div>
  )
}

function Row({ label, captured, side }) {
  const glyphs = PIECE_GLYPHS[side]
  const pieces = PIECE_ORDER.flatMap(type =>
    Array(captured[type] || 0).fill(glyphs[type])
  )

  if (pieces.length === 0) return null

  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <span className={styles.pieces}>{pieces.join('')}</span>
    </div>
  )
}
