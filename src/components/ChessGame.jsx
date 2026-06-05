import { useState, useEffect } from 'react'
import { Chessboard } from 'react-chessboard'
import { useChess } from '../hooks/useChess'
import { useBoardFeatures } from '../hooks/useBoardFeatures'
import { useEval } from '../hooks/useEval'
import { useProfiles } from '../hooks/useProfiles'
import { getTheme, DEFAULT_THEME_ID } from '../utils/boardThemes'
import { exportPgn } from '../utils/exportPgn'
import StatusBanner from './StatusBanner'
import MoveHistory from './MoveHistory'
import GameControls from './GameControls'
import GameSetup from './GameSetup'
import Clock from './Clock'
import CapturedPieces from './CapturedPieces'
import PromotionDialog from './PromotionDialog'
import EvalBar from './EvalBar'
import PlayerCard from './PlayerCard'
import ThemePicker from './ThemePicker'
import styles from './ChessGame.module.css'

export default function ChessGame({ initialMode = 'two-player', analyseMode = false }) {
  const DEFAULT_CONFIG = { mode: initialMode, difficulty: 'medium', timeControl: null }

  const [showSetup, setShowSetup]   = useState(true)
  const [config, setConfig]         = useState(DEFAULT_CONFIG)
  const [liveConfig, setLiveConfig] = useState(DEFAULT_CONFIG)
  const [flipped, setFlipped]       = useState(false)
  const [themeId, setThemeId]       = useState(DEFAULT_THEME_ID)

  // When parent changes initialMode (e.g. switching home→game), reset
  useEffect(() => {
    setConfig({ mode: initialMode, difficulty: 'medium', timeControl: null })
    setLiveConfig({ mode: initialMode, difficulty: 'medium', timeControl: null })
    setShowSetup(true)
  }, [initialMode])

  const theme = getTheme(themeId)

  const {
    game, position, moveHistory, status, isGameOver, lastMove,
    thinking, whiteTime, blackTime,
    pendingPromotion, confirmPromotion, cancelPromotion,
    onDrop, undoMove, resetGame,
  } = useChess(analyseMode ? { mode: 'two-player', timeControl: null } : liveConfig)

  const { profiles, setName, recordWin, recordResult, resetStats } = useProfiles()
  const evaluation = useEval(position, isGameOver)

  const { customSquareStyles, onSquareClick, clearSelection } = useBoardFeatures(game, lastMove, theme)

  const [resultRecorded, setResultRecorded] = useState(false)
  useEffect(() => {
    if (!isGameOver || resultRecorded) return
    setResultRecorded(true)
    if (status === 'checkmate') {
      recordWin(game.turn() === 'w' ? 'black' : 'white')
    } else {
      recordResult(status)
    }
  }, [isGameOver, status])

  useEffect(() => {
    function handleKey(e) {
      if (showSetup) return
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (moveHistory.length > 0 && !isGameOver) undoMove() }
      if (e.key === 'f' || e.key === 'F') setFlipped(f => !f)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [showSetup, moveHistory.length, isGameOver, undoMove])

  function handleConfigChange(key, value) { setConfig(prev => ({ ...prev, [key]: value })) }

  function handleStart() {
    setLiveConfig(config)
    resetGame(config.timeControl)
    setShowSetup(false)
    setFlipped(false)
    setResultRecorded(false)
  }

  function handleNewGame() { setConfig(liveConfig); setShowSetup(true) }
  function handleDrop(from, to) { clearSelection(); return onDrop(from, to) }
  function handleExport() { exportPgn(game, profiles, liveConfig) }

  const currentTurn = position.split(' ')[1]

  return (
    <>
      {showSetup && !analyseMode && (
        <GameSetup config={config} onChange={handleConfigChange} onStart={handleStart} />
      )}
      {showSetup && analyseMode && (
        // Auto-start analysis board with no setup
        <AutoStart onStart={handleStart} />
      )}

      <div className={styles.layout}>
        <div className={styles.evalWrapper}>
          <EvalBar eval={evaluation.eval} mate={evaluation.mate} isGameOver={isGameOver} />
        </div>

        <div className={styles.boardColumn}>
          <PlayerCard
            side={flipped ? 'white' : 'black'}
            profile={profiles[flipped ? 'white' : 'black']}
            onRename={(name) => setName(flipped ? 'white' : 'black', name)}
            active={currentTurn === (flipped ? 'w' : 'b')}
            isGameOver={isGameOver}
          />

          <div className={styles.boardWrapper}>
            <Chessboard
              position={position}
              onPieceDrop={handleDrop}
              onSquareClick={onSquareClick}
              boardOrientation={flipped ? 'black' : 'white'}
              customBoardStyle={{ borderRadius: '4px', boxShadow: '0 8px 40px rgba(0,0,0,0.6)' }}
              customLightSquareStyle={{ backgroundColor: theme.light }}
              customDarkSquareStyle={{ backgroundColor: theme.dark }}
              customSquareStyles={customSquareStyles}
              animationDuration={180}
              arePiecesDraggable={!isGameOver && !thinking}
            />

            {thinking && (
              <div className={styles.thinkingOverlay}>
                <span className={styles.thinkingDot} />
                AI thinking…
              </div>
            )}

            {pendingPromotion && (
              <PromotionDialog color={game.turn()} onSelect={confirmPromotion} onCancel={cancelPromotion} />
            )}
          </div>

          <PlayerCard
            side={flipped ? 'black' : 'white'}
            profile={profiles[flipped ? 'black' : 'white']}
            onRename={(name) => setName(flipped ? 'black' : 'white', name)}
            active={currentTurn === (flipped ? 'b' : 'w')}
            isGameOver={isGameOver}
          />
        </div>

        <aside className={styles.panel}>
          <StatusBanner status={status} />

          <Clock
            whiteTime={whiteTime}
            blackTime={blackTime}
            activeSide={currentTurn}
            isGameOver={isGameOver}
          />

          <CapturedPieces moves={moveHistory} />
          <MoveHistory moves={moveHistory} />
          <ThemePicker themeId={themeId} onChange={setThemeId} />

          <GameControls
            onUndo={undoMove}
            onNewGame={handleNewGame}
            onFlip={() => setFlipped(f => !f)}
            onExport={handleExport}
            onResetStats={resetStats}
            canUndo={moveHistory.length > 0 && !isGameOver}
            isGameOver={isGameOver}
            flipped={flipped}
            canExport={moveHistory.length > 0}
          />
        </aside>
      </div>
    </>
  )
}

// Silently auto-starts the analysis board without showing setup modal
function AutoStart({ onStart }) {
  useEffect(() => { onStart() }, [])
  return null
}
