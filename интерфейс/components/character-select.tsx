"use client"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const characters = [
  {
    id: "striker",
    name: "ШТУРМОВИК",
    icon: "⚔️",
    color: "from-red-500 to-orange-500",
    stats: { health: 100, damage: 15, speed: 5 },
    description: "Быстрый боец с высоким уроном",
  },
  {
    id: "tank",
    name: "ТАНК",
    icon: "🛡️",
    color: "from-blue-500 to-cyan-500",
    stats: { health: 150, damage: 10, speed: 3 },
    description: "Медленный, но очень живучий",
  },
  {
    id: "sniper",
    name: "СНАЙПЕР",
    icon: "🎯",
    color: "from-purple-500 to-pink-500",
    stats: { health: 80, damage: 25, speed: 4 },
    description: "Низкое здоровье, высокий урон",
  },
]

interface CharacterSelectProps {
  selectedCharacter: string | null
  onSelectCharacter: (id: string) => void
}

export function CharacterSelect({ selectedCharacter, onSelectCharacter }: CharacterSelectProps) {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      {characters.map((char) => (
        <Card
          key={char.id}
          onClick={() => onSelectCharacter(char.id)}
          className={cn(
            "cursor-pointer transition-all duration-300 border-4 overflow-hidden group",
            selectedCharacter === char.id
              ? "border-game-accent scale-105 shadow-game-strong"
              : "border-game-border hover:border-game-primary hover:scale-102 shadow-game-medium",
          )}
        >
          <div className={cn("bg-gradient-to-br p-1", char.color)}>
            <div className="bg-game-card p-6">
              <div className="text-center mb-4">
                <div className="text-6xl mb-2 transform group-hover:scale-110 transition-transform">{char.icon}</div>
                <h3 className="font-black text-2xl text-game-text">{char.name}</h3>
                <p className="text-sm text-game-text-muted font-semibold mt-1">{char.description}</p>
              </div>

              <div className="space-y-2">
                <StatBar label="❤️ Здоровье" value={char.stats.health} max={150} />
                <StatBar label="⚔️ Урон" value={char.stats.damage} max={25} />
                <StatBar label="⚡ Скорость" value={char.stats.speed} max={5} />
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

function StatBar({ label, value, max }: { label: string; value: number; max: number }) {
  const percentage = (value / max) * 100

  return (
    <div>
      <div className="flex justify-between text-xs font-bold text-game-text-muted mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-2 bg-game-bg-start rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-game-primary to-game-accent transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
