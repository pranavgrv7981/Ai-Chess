import { getStatusConfig } from '../utils/statusConfig'
import styles from './StatusBanner.module.css'

/**
 * StatusBanner
 *
 * Displays the current game state in a styled banner.
 * Receives the raw `status` string from useChess and maps it
 * to a human-readable label via statusConfig.
 */
export default function StatusBanner({ status }) {
  const { label, detail, variant, icon } = getStatusConfig(status)

  return (
    <div className={`${styles.banner} ${styles[variant]}`}>
      <span className={styles.icon}>{icon}</span>
      <div className={styles.text}>
        <span className={styles.label}>{label}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </div>
    </div>
  )
}
