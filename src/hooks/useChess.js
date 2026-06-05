import { useState, useCallback, useEffect, useRef } from 'react'
import { Chess } from 'chess.js'
import { playSound } from '../utils/sounds'

const GAME_OVER_STATUSES = new Set([
  'checkmate', 'draw', 'stalemate', 'repetition', 'insufficient',
])

// ── Pure JS minimax AI (no Stockfish file needed) ────────────────────────────
const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }

const PST = {
  p:  [ 0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0 ],
  n:  [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50 ],
  b:  [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20 ],
  r:  [ 0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0 ],
  q:  [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20 ],
  k:  [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20 ],
}

function sqIdx(square) {
  const f = square.charCodeAt(0) - 97
  const r = parseInt(square[1]) - 1
  return (7 - r) * 8 + f
}

function evalBoard(chess) {
  if (chess.isCheckmate()) return chess.turn() === 'w' ? -99999 : 99999
  if (chess.isDraw() || chess.isStalemate()) return 0
  let score = 0
  const board = chess.board()
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f]
      if (!sq) continue
      const file = 'abcdefgh'[f]
      const square = `${file}${8 - r}`
      const idx = sqIdx(square)
      const pv = PIECE_VALUES[sq.type] ?? 0
      const pst = PST[sq.type]
      const tv = pv + (pst ? (sq.color === 'w' ? pst[idx] : pst[63 - idx]) : 0)
      score += sq.color === 'w' ? tv : -tv
    }
  }
  return score
}

function minimax(chess, depth, alpha, beta, maximizing) {
  if (depth === 0 || chess.isGameOver()) return evalBoard(chess)
  const moves = chess.moves({ verbose: true })
  if (maximizing) {
    let best = -Infinity
    for (const m of moves) {
      chess.move(m); best = Math.max(best, minimax(chess, depth-1, alpha, beta, false)); chess.undo()
      alpha = Math.max(alpha, best); if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const m of moves) {
      chess.move(m); best = Math.min(best, minimax(chess, depth-1, alpha, beta, true)); chess.undo()
      beta = Math.min(beta, best); if (beta <= alpha) break
    }
    return best
  }
}

function getBestMove(chess, depth = 3) {
  const moves = chess.moves({ verbose: true })
  if (!moves.length) return null
  // Shuffle for variety at equal scores
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [moves[i], moves[j]] = [moves[j], moves[i]]
  }
  let bestMove = null, bestScore = -Infinity
  for (const m of moves) {
    chess.move(m)
    const score = minimax(chess, depth - 1, -Infinity, Infinity, false)
    chess.undo()
    if (score > bestScore) { bestScore = score; bestMove = m }
  }
  return bestMove
}

const DIFFICULTY_DEPTH = { easy: 1, medium: 2, hard: 3 }

function isPromotionMove(game, from, to) {
  const piece = game.get(from)
  if (!piece || piece.type !== 'p') return false
  const toRank = to[1]
  return (piece.color === 'w' && toRank === '8') || (piece.color === 'b' && toRank === '1')
}

// ── Hook ─────────────────────────────────────────────────────────────────────
export function useChess({ mode = 'two-player', difficulty = 'medium', timeControl = null } = {}) {
  // FIX: use ref + version counter so history() is always accurate
  const gameRef = useRef(new Chess())
  const [version, setVersion] = useState(0)
  const bump = () => setVersion(v => v + 1)

  const [thinking, setThinking]           = useState(false)
  const [whiteTime, setWhiteTime]         = useState(timeControl ? timeControl * 60 : null)
  const [blackTime, setBlackTime]         = useState(timeControl ? timeControl * 60 : null)
  const [clockActive, setClockActive]     = useState(false)
  const [pendingPromotion, setPendingPromotion] = useState(null)
  const [lastMove, setLastMove]           = useState(null)
  const timerRef = useRef(null)
  const aiTimerRef = useRef(null)

  const game = gameRef.current

  const getStatus = useCallback((g) => {
    if (g.isCheckmate())            return 'checkmate'
    if (g.isDraw())                 return 'draw'
    if (g.isStalemate())            return 'stalemate'
    if (g.isThreefoldRepetition())  return 'repetition'
    if (g.isInsufficientMaterial()) return 'insufficient'
    if (g.inCheck())                return 'check'
    return g.turn() === 'w' ? 'white' : 'black'
  }, [])

  const position    = game.fen()
  const moveHistory = game.history({ verbose: true })
  const status      = getStatus(game)
  const isGameOver  = GAME_OVER_STATUSES.has(status)
  const isPlayerTurn = mode === 'two-player' || game.turn() === 'w'

  // ── AI move trigger ─────────────────────────────────────────────────────
  useEffect(() => {
    if (mode !== 'vs-ai') return
    if (isGameOver) return
    if (game.turn() !== 'b') return  // AI always plays black

    setThinking(true)
    clearTimeout(aiTimerRef.current)
    const depth = DIFFICULTY_DEPTH[difficulty] ?? 2

    aiTimerRef.current = setTimeout(() => {
      const best = getBestMove(game, depth)
      if (best) {
        const result = game.move(best)
        if (result) {
          setLastMove(result)
          playSoundForMove(result, game)
          bump()
        }
      }
      setThinking(false)
    }, 150)

    return () => clearTimeout(aiTimerRef.current)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, mode, difficulty])

  // ── Clock reset when timeControl changes ────────────────────────────────
  useEffect(() => {
    setWhiteTime(timeControl ? timeControl * 60 : null)
    setBlackTime(timeControl ? timeControl * 60 : null)
    setClockActive(false)
    clearInterval(timerRef.current)
  }, [timeControl])

  // ── Clock tick ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!timeControl || !clockActive || isGameOver) return
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      if (game.turn() === 'w') {
        setWhiteTime(t => { if (t <= 1) { clearInterval(timerRef.current); return 0 } return t - 1 })
      } else {
        setBlackTime(t => { if (t <= 1) { clearInterval(timerRef.current); return 0 } return t - 1 })
      }
    }, 1000)
    return () => clearInterval(timerRef.current)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.turn(), clockActive, isGameOver, timeControl])

  // ── Sound helper ────────────────────────────────────────────────────────
  function playSoundForMove(result, g) {
    if (g.isCheckmate())  { playSound('end');     return }
    if (g.isDraw())       { playSound('end');     return }
    if (g.inCheck())      { playSound('check');   return }
    if (result.captured)  { playSound('capture'); return }
    playSound('move')
  }

  // ── applyMove ───────────────────────────────────────────────────────────
  function applyMove(from, to, promotion = 'q') {
    try {
      const result = game.move({ from, to, promotion })
      if (!result) return false
      setLastMove(result)
      playSoundForMove(result, game)
      if (timeControl && !clockActive) setClockActive(true)
      bump()
      return true
    } catch {
      return false
    }
  }

  // ── onDrop ──────────────────────────────────────────────────────────────
  const onDrop = useCallback((sourceSquare, targetSquare) => {
    if (!isPlayerTurn || thinking || isGameOver) return false
    if (isPromotionMove(game, sourceSquare, targetSquare)) {
      setPendingPromotion({ from: sourceSquare, to: targetSquare })
      return false
    }
    return applyMove(sourceSquare, targetSquare)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, isPlayerTurn, thinking, isGameOver])

  const confirmPromotion = useCallback((piece) => {
    if (!pendingPromotion) return
    applyMove(pendingPromotion.from, pendingPromotion.to, piece)
    setPendingPromotion(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPromotion, version])

  const cancelPromotion = useCallback(() => setPendingPromotion(null), [])

  // ── undoMove ────────────────────────────────────────────────────────────
  const undoMove = useCallback(() => {
    if (game.history().length === 0) return
    game.undo()
    if (mode === 'vs-ai' && game.history().length > 0) game.undo()
    const hist = game.history({ verbose: true })
    setLastMove(hist[hist.length - 1] ?? null)
    playSound('move')
    bump()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, mode])

  // ── resetGame ───────────────────────────────────────────────────────────
  const resetGame = useCallback((newTimeControl) => {
    clearTimeout(aiTimerRef.current)
    clearInterval(timerRef.current)
    gameRef.current = new Chess()
    setThinking(false)
    setClockActive(false)
    setLastMove(null)
    setPendingPromotion(null)
    const tc = newTimeControl ?? timeControl
    setWhiteTime(tc ? tc * 60 : null)
    setBlackTime(tc ? tc * 60 : null)
    bump()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeControl])

  return {
    game, position, moveHistory, status, isGameOver, lastMove,
    thinking, whiteTime, blackTime,
    pendingPromotion, confirmPromotion, cancelPromotion,
    onDrop, undoMove, resetGame,
  }
}
