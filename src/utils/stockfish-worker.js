let stockfish = null

async function init() {
  importScripts('/stockfish-nnue-16-single.js')
  stockfish = Stockfish()
  stockfish.addMessageListener((msg) => {
    postMessage(msg)
  })
}

self.onmessage = async (e) => {
  if (!stockfish) await init()
  stockfish.postMessage(e.data)
}