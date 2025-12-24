"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, RotateCcw } from "lucide-react"

interface GameCanvasProps {
  character: string
  onGameOver: () => void
}

interface Position {
  x: number
  y: number
}

interface Entity extends Position {
  vx: number
  vy: number
  health: number
  maxHealth: number
}

interface Player extends Entity {
  character: string
  damage: number
  speed: number
}

interface Enemy extends Entity {
  id: number
  lastShot: number
}

interface Bullet extends Position {
  vx: number
  vy: number
  fromPlayer: boolean
  damage: number
}

const CHARACTER_STATS: Record<string, { health: number; damage: number; speed: number; color: string; icon: string }> =
  {
    striker: { health: 100, damage: 15, speed: 5, color: "#ef4444", icon: "⚔️" },
    tank: { health: 150, damage: 10, speed: 3, color: "#3b82f6", icon: "🛡️" },
    sniper: { health: 80, damage: 25, speed: 4, color: "#a855f7", icon: "🎯" },
  }

export function GameCanvas({ character, onGameOver }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [gameState, setGameState] = useState<"playing" | "paused" | "dead">("playing")
  const [score, setScore] = useState(0)
  const [wave, setWave] = useState(1)

  const gameRef = useRef({
    player: null as Player | null,
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    keys: {} as Record<string, boolean>,
    mousePos: { x: 0, y: 0 } as Position,
    lastEnemySpawn: 0,
    enemySpawnInterval: 2000,
    lastShot: 0,
    shootInterval: 300,
  })

  const initGame = useCallback(() => {
    const stats = CHARACTER_STATS[character]
    gameRef.current.player = {
      x: 400,
      y: 300,
      vx: 0,
      vy: 0,
      health: stats.health,
      maxHealth: stats.health,
      character,
      damage: stats.damage,
      speed: stats.speed,
    }
    gameRef.current.enemies = []
    gameRef.current.bullets = []
    gameRef.current.lastEnemySpawn = Date.now()
    setScore(0)
    setWave(1)
    setGameState("playing")
  }, [character])

  useEffect(() => {
    initGame()
  }, [initGame])

  const spawnEnemy = useCallback(() => {
    const side = Math.floor(Math.random() * 4)
    let x = 0,
      y = 0

    switch (side) {
      case 0:
        x = Math.random() * 800
        y = -20
        break
      case 1:
        x = 820
        y = Math.random() * 600
        break
      case 2:
        x = Math.random() * 800
        y = 620
        break
      case 3:
        x = -20
        y = Math.random() * 600
        break
    }

    const enemyHealth = 30 + wave * 5

    gameRef.current.enemies.push({
      id: Date.now() + Math.random(),
      x,
      y,
      vx: 0,
      vy: 0,
      health: enemyHealth,
      maxHealth: enemyHealth,
      lastShot: 0,
    })
  }, [wave])

  const gameLoop = useCallback(() => {
    const game = gameRef.current
    if (!game.player || gameState !== "playing") return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = "#1a1a2e"
    ctx.fillRect(0, 0, 800, 600)

    // Draw grid
    ctx.strokeStyle = "#ffffff08"
    ctx.lineWidth = 1
    for (let i = 0; i < 800; i += 40) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 600)
      ctx.stroke()
    }
    for (let i = 0; i < 600; i += 40) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(800, i)
      ctx.stroke()
    }

    // Player movement
    const player = game.player
    const stats = CHARACTER_STATS[player.character]

    player.vx = 0
    player.vy = 0

    if (game.keys["w"] || game.keys["ArrowUp"]) player.vy = -player.speed
    if (game.keys["s"] || game.keys["ArrowDown"]) player.vy = player.speed
    if (game.keys["a"] || game.keys["ArrowLeft"]) player.vx = -player.speed
    if (game.keys["d"] || game.keys["ArrowRight"]) player.vx = player.speed

    player.x += player.vx
    player.y += player.vy

    // Keep player in bounds
    player.x = Math.max(20, Math.min(780, player.x))
    player.y = Math.max(20, Math.min(580, player.y))

    // Auto shoot towards mouse
    const now = Date.now()
    if (now - game.lastShot > game.shootInterval) {
      const dx = game.mousePos.x - player.x
      const dy = game.mousePos.y - player.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist > 0) {
        const speed = 8
        game.bullets.push({
          x: player.x,
          y: player.y,
          vx: (dx / dist) * speed,
          vy: (dy / dist) * speed,
          fromPlayer: true,
          damage: player.damage,
        })
        game.lastShot = now
      }
    }

    // Spawn enemies
    if (now - game.lastEnemySpawn > game.enemySpawnInterval) {
      spawnEnemy()
      game.lastEnemySpawn = now
    }

    // Update enemies
    game.enemies.forEach((enemy) => {
      const dx = player.x - enemy.x
      const dy = player.y - enemy.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist > 0) {
        const speed = 1.5
        enemy.vx = (dx / dist) * speed
        enemy.vy = (dy / dist) * speed
      }

      enemy.x += enemy.vx
      enemy.y += enemy.vy

      // Enemy shooting
      if (now - enemy.lastShot > 1500 && dist < 300) {
        const speed = 5
        game.bullets.push({
          x: enemy.x,
          y: enemy.y,
          vx: (dx / dist) * speed,
          vy: (dy / dist) * speed,
          fromPlayer: false,
          damage: 10,
        })
        enemy.lastShot = now
      }
    })

    // Update bullets
    game.bullets = game.bullets.filter((bullet) => {
      bullet.x += bullet.vx
      bullet.y += bullet.vy

      // Remove out of bounds
      if (bullet.x < 0 || bullet.x > 800 || bullet.y < 0 || bullet.y > 600) {
        return false
      }

      // Check player collision
      if (!bullet.fromPlayer) {
        const dx = bullet.x - player.x
        const dy = bullet.y - player.y
        if (Math.sqrt(dx * dx + dy * dy) < 25) {
          player.health -= bullet.damage
          if (player.health <= 0) {
            setGameState("dead")
          }
          return false
        }
      }

      // Check enemy collision
      if (bullet.fromPlayer) {
        for (let i = game.enemies.length - 1; i >= 0; i--) {
          const enemy = game.enemies[i]
          const dx = bullet.x - enemy.x
          const dy = bullet.y - enemy.y
          if (Math.sqrt(dx * dx + dy * dy) < 20) {
            enemy.health -= bullet.damage
            if (enemy.health <= 0) {
              game.enemies.splice(i, 1)
              setScore((s) => {
                const newScore = s + 1
                if (newScore % 10 === 0) {
                  setWave((w) => w + 1)
                }
                return newScore
              })
            }
            return false
          }
        }
      }

      return true
    })

    // Draw bullets
    game.bullets.forEach((bullet) => {
      ctx.beginPath()
      ctx.arc(bullet.x, bullet.y, 4, 0, Math.PI * 2)
      ctx.fillStyle = bullet.fromPlayer ? "#fbbf24" : "#ef4444"
      ctx.fill()

      // Glow effect
      ctx.shadowBlur = 10
      ctx.shadowColor = bullet.fromPlayer ? "#fbbf24" : "#ef4444"
      ctx.fill()
      ctx.shadowBlur = 0
    })

    // Draw enemies
    game.enemies.forEach((enemy) => {
      // Enemy body
      ctx.beginPath()
      ctx.arc(enemy.x, enemy.y, 18, 0, Math.PI * 2)
      ctx.fillStyle = "#dc2626"
      ctx.fill()
      ctx.strokeStyle = "#991b1b"
      ctx.lineWidth = 3
      ctx.stroke()

      // Enemy icon
      ctx.font = "bold 20px Arial"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "#fff"
      ctx.fillText("👾", enemy.x, enemy.y)

      // Health bar
      const healthPercent = enemy.health / enemy.maxHealth
      ctx.fillStyle = "#222"
      ctx.fillRect(enemy.x - 20, enemy.y - 30, 40, 6)
      ctx.fillStyle = healthPercent > 0.5 ? "#22c55e" : healthPercent > 0.25 ? "#eab308" : "#ef4444"
      ctx.fillRect(enemy.x - 20, enemy.y - 30, 40 * healthPercent, 6)
    })

    // Draw player
    ctx.beginPath()
    ctx.arc(player.x, player.y, 22, 0, Math.PI * 2)
    ctx.fillStyle = stats.color
    ctx.fill()
    ctx.strokeStyle = "#fff"
    ctx.lineWidth = 3
    ctx.stroke()

    // Player icon
    ctx.font = "bold 24px Arial"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "#fff"
    ctx.fillText(stats.icon, player.x, player.y)

    // Aim line
    ctx.beginPath()
    ctx.moveTo(player.x, player.y)
    ctx.lineTo(game.mousePos.x, game.mousePos.y)
    ctx.strokeStyle = `${stats.color}40`
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.stroke()
    ctx.setLineDash([])

    // Player health bar
    const healthPercent = player.health / player.maxHealth
    ctx.fillStyle = "#222"
    ctx.fillRect(player.x - 25, player.y - 40, 50, 8)
    ctx.fillStyle = healthPercent > 0.5 ? "#22c55e" : healthPercent > 0.25 ? "#eab308" : "#ef4444"
    ctx.fillRect(player.x - 25, player.y - 40, 50 * healthPercent, 8)
    ctx.strokeStyle = "#fff"
    ctx.lineWidth = 2
    ctx.strokeRect(player.x - 25, player.y - 40, 50, 8)
  }, [gameState, spawnEnemy])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleKeyDown = (e: KeyboardEvent) => {
      gameRef.current.keys[e.key] = true
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      gameRef.current.keys[e.key] = false
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      gameRef.current.mousePos = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)
    canvas.addEventListener("mousemove", handleMouseMove)

    const interval = setInterval(gameLoop, 1000 / 60)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
      canvas.removeEventListener("mousemove", handleMouseMove)
      clearInterval(interval)
    }
  }, [gameLoop])

  const player = gameRef.current.player
  const healthPercent = player ? (player.health / player.maxHealth) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-game-bg-start via-game-bg-mid to-game-bg-end flex items-center justify-center p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Card className="bg-game-card/90 backdrop-blur-sm border-4 border-game-border px-6 py-3">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm font-bold text-game-text-muted">УБИЙСТВ</p>
                <p className="text-3xl font-black text-game-accent">{score}</p>
              </div>
              <div className="w-px h-12 bg-game-border" />
              <div>
                <p className="text-sm font-bold text-game-text-muted">ВОЛНА</p>
                <p className="text-3xl font-black text-game-primary">{wave}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-game-card/90 backdrop-blur-sm border-4 border-game-border px-6 py-3 min-w-[200px]">
            <p className="text-sm font-bold text-game-text-muted mb-2">ЗДОРОВЬЕ</p>
            <div className="h-6 bg-game-bg-start rounded-full overflow-hidden border-2 border-game-border">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-yellow-500 to-green-500 transition-all duration-300"
                style={{ width: `${healthPercent}%` }}
              />
            </div>
          </Card>

          <Button onClick={onGameOver} variant="destructive" size="lg" className="font-black">
            <X className="w-5 h-5 mr-2" />
            ВЫХОД
          </Button>
        </div>

        <Card className="bg-game-card/90 backdrop-blur-sm border-4 border-game-border overflow-hidden">
          <canvas ref={canvasRef} width={800} height={600} className="block" />
        </Card>

        {gameState === "dead" && (
          <Card className="absolute inset-0 m-auto w-[400px] h-fit bg-game-card/95 backdrop-blur-md border-4 border-game-accent p-8 text-center">
            <h2 className="text-4xl font-black text-destructive mb-4">ВЫ ПОГИБЛИ!</h2>
            <p className="text-2xl font-bold text-game-text mb-2">Убийств: {score}</p>
            <p className="text-xl font-bold text-game-text-muted mb-6">Волна: {wave}</p>
            <div className="flex gap-4">
              <Button
                onClick={initGame}
                size="lg"
                className="flex-1 font-black bg-game-primary hover:bg-game-primary-hover"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                ЗАНОВО
              </Button>
              <Button onClick={onGameOver} size="lg" variant="outline" className="flex-1 font-black bg-transparent">
                МЕНЮ
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
