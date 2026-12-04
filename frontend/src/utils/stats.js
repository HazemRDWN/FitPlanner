export function getStreak(history) {
  if (!history.length) return 0

  const days = new Set(history.map((w) => w.date))
  const latest = [...days].sort().at(-1)

  let streak = 0
  const day = new Date(latest)
  while (days.has(day.toISOString().slice(0, 10))) {
    streak++
    day.setDate(day.getDate() - 1)
  }
  return streak
}