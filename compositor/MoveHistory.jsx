import { useEffect, useRef } from 'react'
import styles from './MoveHistory.module.css'

/**
 * MoveHistory
 *
 * Renders the full move list as pairs (1. e4  e5, 2. Nf3  Nc6 …).
 * Auto-scrolls to the bottom when new moves are added.
 *
 * Props:
 *  - moves: verbose move array from chess.js ( game.history({ verbose: true }) )
 */
export default function MoveHistory({ moves }) {
  const bottomRef = useRef(null)

  // Auto-scroll to latest move
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [moves.length])

  // Build pairs: [ { number, white, black? }, … ]
  const pairs = moves.reduce((acc, move, idx) => {
    if (idx % 2 === 0) {
      acc.push({ number: Math.floor(idx / 2) + 1, white: move.san })
    } else {
      acc[acc.length - 1].black = move.san
    }
    return acc
  }, [])

  return (
    <div className={styles.wrapper}>
      <h3 className={styles.heading}>
        <span className={styles.headingIcon}>≡</span> Move History
      </h3>

      <div className={styles.list}>
        {pairs.length === 0 && (
          <p className={styles.empty}>No moves yet.</p>
        )}

        {pairs.map(({ number, white, black }) => (
          <div key={number} className={styles.pair}>
            <span className={styles.number}>{number}.</span>
            <span className={`${styles.move} ${styles.white}`}>{white}</span>
            <span className={`${styles.move} ${styles.black}`}>{black ?? ''}</span>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
