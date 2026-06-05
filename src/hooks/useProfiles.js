import { useState, useCallback } from 'react'

const STORAGE_KEY = 'chess_profiles'

const DEFAULT_PROFILES = {
  white: { name: 'White', wins: 0, losses: 0, draws: 0 },
  black: { name: 'Black', wins: 0, losses: 0, draws: 0 },
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_PROFILES, ...JSON.parse(raw) } : DEFAULT_PROFILES
  } catch {
    return DEFAULT_PROFILES
  }
}

function save(profiles) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles)) } catch {}
}

export function useProfiles() {
  const [profiles, setProfiles] = useState(load)

  const setName = useCallback((side, name) => {
    setProfiles(prev => {
      const next = { ...prev, [side]: { ...prev[side], name } }
      save(next)
      return next
    })
  }, [])

  const recordResult = useCallback((status) => {
    // status: 'checkmate' | 'draw' | 'stalemate' | 'repetition' | 'insufficient'
    setProfiles(prev => {
      const next = {
        white: { ...prev.white },
        black: { ...prev.black },
      }
      if (status === 'checkmate') {
        // whoever was checkmated lost — chess.js: the side to move is the loser
        // We track this via the game turn passed in as extra arg
        // Simple: caller passes winner
      }
      if (['draw', 'stalemate', 'repetition', 'insufficient'].includes(status)) {
        next.white.draws++
        next.black.draws++
      }
      save(next)
      return next
    })
  }, [])

  const recordWin = useCallback((winner) => {
    setProfiles(prev => {
      const loser = winner === 'white' ? 'black' : 'white'
      const next = {
        white: { ...prev.white },
        black: { ...prev.black },
      }
      next[winner].wins++
      next[loser].losses++
      save(next)
      return next
    })
  }, [])

  const resetStats = useCallback(() => {
    setProfiles(prev => {
      const next = {
        white: { ...prev.white, wins: 0, losses: 0, draws: 0 },
        black: { ...prev.black, wins: 0, losses: 0, draws: 0 },
      }
      save(next)
      return next
    })
  }, [])

  return { profiles, setName, recordResult, recordWin, resetStats }
}
