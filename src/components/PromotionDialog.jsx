import styles from './PromotionDialog.module.css'

/**
 * PromotionDialog
 *
 * Shown when a pawn reaches the last rank.
 * The player clicks a piece to promote to.
 *
 * Props:
 *  - color    : 'w' | 'b'  — whose pawn is promoting
 *  - onSelect : (piece: 'q'|'r'|'b'|'n') => void
 *  - onCancel : () => void
 */

const PIECES = [
  { type: 'q', label: 'Queen'  },
  { type: 'r', label: 'Rook'   },
  { type: 'b', label: 'Bishop' },
  { type: 'n', label: 'Knight' },
]

const GLYPHS = {
  w: { q: '♕', r: '♖', b: '♗', n: '♘' },
  b: { q: '♛', r: '♜', b: '♝', n: '♞' },
}

export default function PromotionDialog({ color, onSelect, onCancel }) {
  const glyphs = GLYPHS[color] ?? GLYPHS.w

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.dialog} onClick={e => e.stopPropagation()}>
        <p className={styles.title}>Promote pawn to…</p>
        <div className={styles.grid}>
          {PIECES.map(p => (
            <button key={p.type} className={styles.piece} onClick={() => onSelect(p.type)}>
              <span className={styles.glyph}>{glyphs[p.type]}</span>
              <span className={styles.pieceLabel}>{p.label}</span>
            </button>
          ))}
        </div>
        <button className={styles.cancel} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}
