import { useEffect, useRef } from 'react'
import styles from './MoveHistory.module.css'

export default function MoveHistory({ moves }) {
  const bottomRef = useRef(null)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [moves.length])
  const pairs = moves.reduce((acc, move, idx) => {
    if (idx % 2 === 0) acc.push({ number: Math.floor(idx / 2) + 1, white: move.san })
    else acc[acc.length - 1].black = move.san
    return acc
  }, [])
  return (
    <div className={styles.wrapper}>
      <h3 className={styles.heading}><span className={styles.headingIcon}>≡</span> Move History</h3>
      <div className={styles.list}>
        {pairs.length === 0 && <p className={styles.empty}>No moves yet.</p>}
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
