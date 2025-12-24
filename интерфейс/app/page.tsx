"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { GameCanvas } from "@/components/game-canvas"
import { CharacterSelect } from "@/components/character-select"
import { Gamepad2, Trophy } from "lucide-react"

export default function HomePage() {
  const [gameStarted, setGameStarted] = useState(false)
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null)

  const handleStartGame = () => {
    if (selectedCharacter) {
      setGameStarted(true)
    }
  }

  const handleGameOver = () => {
    setGameStarted(false)
    setSelectedCharacter(null)
  }

  if (gameStarted && selectedCharacter) {
    return <GameCanvas character={selectedCharacter} onGameOver={handleGameOver} />
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-game-bg-start via-game-bg-mid to-game-bg-end flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Gamepad2 className="w-12 h-12 text-game-primary animate-pulse" />
            <h1 className="font-black text-6xl md:text-7xl text-game-text tracking-tight">BRAWL ARENA</h1>
            <Trophy className="w-12 h-12 text-game-accent animate-bounce" />
          </div>
          <p className="text-xl md:text-2xl text-game-text-muted font-bold">Выберите бойца и сражайтесь!</p>
        </div>

        <CharacterSelect selectedCharacter={selectedCharacter} onSelectCharacter={setSelectedCharacter} />

        <div className="flex justify-center mt-8">
          <Button
            size="lg"
            onClick={handleStartGame}
            disabled={!selectedCharacter}
            className="text-2xl font-black px-12 py-8 bg-game-primary hover:bg-game-primary-hover text-white shadow-game-strong transform hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
          >
            НАЧАТЬ БОЙ
          </Button>
        </div>

        <div className="mt-12 bg-game-card/80 backdrop-blur-sm rounded-2xl p-6 border-4 border-game-border">
          <h2 className="text-2xl font-black text-game-text mb-4">📖 УПРАВЛЕНИЕ</h2>
          <div className="grid md:grid-cols-2 gap-4 text-game-text-muted font-bold">
            <div>
              <p>🎮 WASD / Стрелки - движение</p>
              <p>🖱️ Мышь - прицел и стрельба</p>
            </div>
            <div>
              <p>💥 Убивайте врагов</p>
              <p>❤️ Не дайте себя убить</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
