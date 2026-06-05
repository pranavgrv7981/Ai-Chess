import { useState, useEffect, useRef } from 'react'
import { Chess } from 'chess.js'

/**
 * useEval — pure JS position evaluation (no Stockfish file needed).
 * Returns { eval: number | null, mate: number | null }
 * eval = centipawns from White's perspective
 */

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }
const PST = {
  p:  [ 0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0 ],
  n:  [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50 ],
  b:  [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20 ],
  r:  [ 0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0 ],
  q:  [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20 ],
  k:  [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20 ],
}
function sqIdx(sq) { return (7-(parseInt(sq[1])-1))*8+(sq.charCodeAt(0)-97) }
function evalBoard(chess) {
  if (chess.isCheckmate()) return chess.turn()==='w' ? -99999 : 99999
  if (chess.isDraw()||chess.isStalemate()) return 0
  let score=0
  chess.board().forEach((row,r)=>row.forEach((sq,f)=>{
    if(!sq) return
    const square=`${'abcdefgh'[f]}${8-r}`
    const idx=sqIdx(square)
    const pv=PIECE_VALUES[sq.type]??0
    const pst=PST[sq.type]
    const tv=pv+(pst?(sq.color==='w'?pst[idx]:pst[63-idx]):0)
    score+=sq.color==='w'?tv:-tv
  }))
  return score
}
function minimax(chess,depth,alpha,beta,max){
  if(depth===0||chess.isGameOver()) return evalBoard(chess)
  const moves=chess.moves({verbose:true})
  if(max){
    let best=-Infinity
    for(const m of moves){chess.move(m);best=Math.max(best,minimax(chess,depth-1,alpha,beta,false));chess.undo();alpha=Math.max(alpha,best);if(beta<=alpha)break}
    return best
  } else {
    let best=Infinity
    for(const m of moves){chess.move(m);best=Math.min(best,minimax(chess,depth-1,alpha,beta,true));chess.undo();beta=Math.min(beta,best);if(beta<=alpha)break}
    return best
  }
}

export function useEval(position, isGameOver) {
  const [evaluation, setEvaluation] = useState({ eval: 0, mate: null })
  const timerRef = useRef(null)

  useEffect(() => {
    if (isGameOver) return
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      try {
        const chess = new Chess(position)
        // Quick depth-2 eval for the bar
        const moves = chess.moves({ verbose: true })
        if (!moves.length) return
        let best = -Infinity
        for (const m of moves) {
          chess.move(m)
          const score = minimax(chess, 1, -Infinity, Infinity, false)
          chess.undo()
          if (score > best) best = score
        }
        // Flip for black's turn so it's always from white's POV
        const turn = position.split(' ')[1]
        const cp = turn === 'b' ? -best : best
        setEvaluation({ eval: cp, mate: null })
      } catch {}
    }, 200)
    return () => clearTimeout(timerRef.current)
  }, [position, isGameOver])

  return evaluation
}
