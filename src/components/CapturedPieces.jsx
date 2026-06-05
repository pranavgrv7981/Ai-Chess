/**
 * getCapturedPieces
 *
 * Given the verbose move history from chess.js, returns:
 *  {
 *    white: { p:0, n:0, b:0, r:0, q:0 },  ← pieces white captured (black pieces)
 *    black: { p:0, n:0, b:0, r:0, q:0 },  ← pieces black captured (white pieces)
 *    advantage: number,                     ← positive = white ahead, negative = black
 *  }
 */

const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 }

export function getCapturedPieces(moveHistory) {
  const white = { p: 0, n: 0, b: 0, r: 0, q: 0 }
  const black = { p: 0, n: 0, b: 0, r: 0, q: 0 }

  for (const move of moveHistory) {
    if (!move.captured) continue
    const type = move.captured // 'p','n','b','r','q'
    if (move.color === 'w') white[type] = (white[type] || 0) + 1
    else                     black[type] = (black[type] || 0) + 1
  }

  const score = (obj) =>
    Object.entries(obj).reduce((sum, [t, c]) => sum + (PIECE_VALUE[t] || 0) * c, 0)

  const advantage = score(white) - score(black)

  return { white, black, advantage }
}

// Unicode piece glyphs: white captures show black pieces (♟♞♝♜♛)
export const PIECE_GLYPHS = {
  white: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛' },
  black: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕' },
}

export const PIECE_ORDER = ['q', 'r', 'b', 'n', 'p']

export default function CapturedPieces({ moves }) {
  const { white, black, advantage } = getCapturedPieces(moves)

  function renderRow(side, captured) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', minHeight: '1.4rem' }}>
        {PIECE_ORDER.map(type =>
          Array.from({ length: captured[type] || 0 }).map((_, i) => (
            <span key={type + i} style={{ fontSize: '1.1rem', lineHeight: 1 }}>
              {PIECE_GLYPHS[side][type]}
            </span>
          ))
        )}
        {advantage !== 0 && side === (advantage > 0 ? 'white' : 'black') && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
            +{Math.abs(advantage)}
          </span>
        )}
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', padding: '0.25rem 0' }}>
      {renderRow('white', white)}
      {renderRow('black', black)}
    </div>
  )
}
