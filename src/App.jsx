import { useState } from 'react'
import LandingPage from './LandingPage'
import ChessGame from './components/ChessGame'
import styles from './App.module.css'

export default function App() {
  const [screen, setScreen] = useState('home')
  // 'home' | 'game' | 'analyse'
  // mode passed into ChessGame: 'two-player' | 'vs-ai'
  const [gameMode, setGameMode] = useState('two-player')

  if (screen === 'home') {
    return (
      <LandingPage
        onPlayLocal={() => { setGameMode('two-player'); setScreen('game') }}
        onPlayAI={() => { setGameMode('vs-ai'); setScreen('game') }}
        onAnalyse={() => { setGameMode('two-player'); setScreen('analyse') }}
      />
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button className={styles.homeBtn} onClick={() => setScreen('home')}>
          ← Home
        </button>
        <h1 className={styles.title}>
          <span className={styles.titleIcon}>♟</span>
          {screen === 'analyse' ? 'Analysis Board' : gameMode === 'vs-ai' ? 'vs AI' : 'Local Game'}
        </h1>
        <p className={styles.subtitle}>
          {screen === 'analyse' ? 'Explore positions freely' : gameMode === 'vs-ai' ? 'You play White' : 'Two players · Local'}
        </p>
      </header>
      <main className={styles.main}>
        <ChessGame initialMode={gameMode} analyseMode={screen === 'analyse'} />
      </main>
    </div>
  )
}
