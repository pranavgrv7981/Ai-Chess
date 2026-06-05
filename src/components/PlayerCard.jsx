import { useState } from 'react'
import styles from './PlayerCard.module.css'

/**
 * PlayerCard
 *
 * Shows player name (editable inline) + W/L/D stats.
 *
 * Props:
 *  - side     : 'white' | 'black'
 *  - profile  : { name, wins, losses, draws }
 *  - onRename : (name) => void
 *  - active   : boolean — is it this player's turn?
 *  - flipped  : boolean
 */
export default function PlayerCard({ side, profile, onRename, active, isGameOver }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft]     = useState(profile.name)

  function commit() {
    const trimmed = draft.trim() || (side === 'white' ? 'White' : 'Black')
    onRename(trimmed)
    setEditing(false)
  }

  const icon = side === 'white' ? '♔' : '♚'
  const total = profile.wins + profile.losses + profile.draws

  return (
    <div className={`${styles.card} ${active && !isGameOver ? styles.active : ''}`}>
      <span className={styles.icon}>{icon}</span>

      <div className={styles.info}>
        {editing ? (
          <input
            className={styles.input}
            value={draft}
            autoFocus
            onChange={e => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false) }}
            maxLength={20}
          />
        ) : (
          <button className={styles.name} onClick={() => { setDraft(profile.name); setEditing(true) }}>
            {profile.name}
            <span className={styles.editHint}>✎</span>
          </button>
        )}

        {total > 0 && (
          <div className={styles.stats}>
            <span className={styles.win}>{profile.wins}W</span>
            <span className={styles.sep}>/</span>
            <span className={styles.loss}>{profile.losses}L</span>
            <span className={styles.sep}>/</span>
            <span className={styles.draw}>{profile.draws}D</span>
          </div>
        )}
      </div>

      {active && !isGameOver && <span className={styles.dot} />}
    </div>
  )
}
