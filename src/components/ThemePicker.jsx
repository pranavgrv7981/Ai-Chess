import { BOARD_THEMES } from '../utils/boardThemes'
import styles from './ThemePicker.module.css'

/**
 * ThemePicker
 *
 * Shows small color swatches to pick a board theme.
 *
 * Props:
 *  - themeId  : string
 *  - onChange : (id) => void
 */
export default function ThemePicker({ themeId, onChange }) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>Board</span>
      <div className={styles.swatches}>
        {BOARD_THEMES.map(t => (
          <button
            key={t.id}
            className={`${styles.swatch} ${t.id === themeId ? styles.active : ''}`}
            title={t.label}
            onClick={() => onChange(t.id)}
            style={{ '--light': t.light, '--dark': t.dark }}
          >
            <span className={styles.half} style={{ background: t.light }} />
            <span className={styles.half} style={{ background: t.dark }} />
          </button>
        ))}
      </div>
    </div>
  )
}
