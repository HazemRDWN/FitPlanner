import { useState } from "react"
import { useAppData } from '../context/AppDataContext'

export default function History() {
  const { history, routines } = useAppData()
  const [range, setRange] = useState('30')      // '7' | '30' | 'all'
  const [routine, setRoutine] = useState('all') // 'all' or a routine name
  const [format, setFormat] = useState('csv')   // 'csv' | 'json'
  const today = new Date()


  const filtered = history.filter((w) => {
    const daysAgo = (today - new Date(w.Date)) / (1000 * 60 * 60 * 24)
    const inRange = range === 'all' || daysAgo <= Number(range)
    const matchesRoutine = routine === 'all' || w.routineName === routine
    return inRange && matchesRoutine
  }).sort((a, b) => b.date.localCompare(a.date))

  const totalWorkouts = filtered.length
  const totalMinutes = filtered.reduce((sum, w) => sum + w.minutes, 0)
  const totalKcal = filtered.reduce((sum, w) => sum + w.kcal, 0)
  const hours = Math.floor(totalMinutes/60)
  const mins = totalMinutes % 10  

  return <div>History</div>
}
