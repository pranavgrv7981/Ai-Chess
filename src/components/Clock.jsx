import styles from './Clock.module.css'

/**
 * Clock
 *
 * Displays a two-sided chess clock.
 * The active player's clock is highlighted.
 *
 * Props:
 *  - whiteTime  : seconds remaining for white (null = no clock)
 *  - blackTime  : seconds remaining for black
 *  - activeSide : 'w' | 'b'
 *  - isGameOver : boolean
 */
export default function Clock({ whiteTime, blackTime, activeSide, isGameOver }) {
  if (whiteTime === null) return null

  return (
    <div className={styles.clocks}>
      <ClockFace
        label="Black"
        icon="♚"
        seconds={blackTime}
        active={activeSide === 'b' && !isGameOver}
        side="black"
      />
      <ClockFace
        label="White"
        icon="♔"
        seconds={whiteTime}
        active={activeSide === 'w' && !isGameOver}
        side="white"
      />
    </div>
  )
}

function ClockFace({ label, icon, seconds, active, side }) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  const low  = seconds <= 10

  return (
    <div className={`${styles.face} ${active ? styles.active : ''} ${low && active ? styles.low : ''}`}>
      <span className={styles.playerLabel}>{icon} {label}</span>
      <span className={styles.time}>{mins}:{secs}</span>
    </div>
  )
}
