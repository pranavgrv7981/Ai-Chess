import styles from './GameSetup.module.css'

/**
 * GameSetup
 *
 * Modal overlay shown before a game starts (and when New Game is clicked).
 * Lets the player choose: mode, difficulty (vs AI), time control.
 *
 * Props:
 *  - config   : { mode, difficulty, timeControl }
 *  - onChange : (key, value) => void
 *  - onStart  : () => void
 */

const TIME_OPTIONS = [
  { label: '1 min',  value: 1 },
  { label: '3 min',  value: 3 },
  { label: '5 min',  value: 5 },
  { label: '10 min', value: 10 },
  { label: '∞',      value: null },
]

const DIFFICULTY_OPTIONS = [
  { label: 'Easy',   value: 'easy',   desc: 'Makes mistakes' },
  { label: 'Medium', value: 'medium', desc: 'Solid play'     },
  { label: 'Hard',   value: 'hard',   desc: 'Near perfect'   },
]

export default function GameSetup({ config, onChange, onStart }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2 className={styles.title}>♟ New Game</h2>

        {/* Mode */}
        <section className={styles.section}>
          <label className={styles.sectionLabel}>Mode</label>
          <div className={styles.pills}>
            {[
              { label: '👥 Two Players', value: 'two-player' },
              { label: '🤖 vs AI',       value: 'vs-ai'      },
            ].map(opt => (
              <button
                key={opt.value}
                className={`${styles.pill} ${config.mode === opt.value ? styles.active : ''}`}
                onClick={() => onChange('mode', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Difficulty — only when vs AI */}
        {config.mode === 'vs-ai' && (
          <section className={styles.section}>
            <label className={styles.sectionLabel}>Difficulty</label>
            <div className={styles.pills}>
              {DIFFICULTY_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  className={`${styles.pill} ${config.difficulty === opt.value ? styles.active : ''}`}
                  onClick={() => onChange('difficulty', opt.value)}
                >
                  <span>{opt.label}</span>
                  <span className={styles.pillSub}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Time control */}
        <section className={styles.section}>
          <label className={styles.sectionLabel}>Time Control</label>
          <div className={styles.pills}>
            {TIME_OPTIONS.map(opt => (
              <button
                key={String(opt.value)}
                className={`${styles.pill} ${config.timeControl === opt.value ? styles.active : ''}`}
                onClick={() => onChange('timeControl', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <button className={styles.startBtn} onClick={onStart}>
          Start Game →
        </button>
      </div>
    </div>
  )
}
