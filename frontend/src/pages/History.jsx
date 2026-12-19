import { useState } from 'react'
import SelectField from '../components/ui/SelectField'
import { useAppData } from '../context/AppDataContext'
import { Link } from 'react-router-dom'
import Pagination from '../components/ui/Pagination'

const routineColors = { 'Push Day A': 'bg-accent', 'Pull Day A': 'bg-info', 'Leg Day B': 'bg-success' }

export default function History() {
  const { routines, history, loading, errors, reload } = useAppData()
  const [range, setRange] = useState('30')      // '7' | '30' | 'all'
  const [routine, setRoutine] = useState('all') // 'all' or a routine name
  const [format, setFormat] = useState('csv')   // 'csv' | 'json'
  const [page, setPage] = useState(1)
  const [newestFirst, setNewestFirst] = useState(true)
  const today = new Date()

  const filtered = history.filter((w) => {
    const daysAgo = (today - new Date(w.date)) / (1000 * 60 * 60 * 24)
    const inRange = range === 'all' || daysAgo <= Number(range)
    const matchesRoutine = routine === 'all' || w.routineName === routine
    return inRange && matchesRoutine
  }).sort((a, b) => newestFirst ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))
  
  const totalWorkouts = filtered.length
  const totalMinutes = filtered.reduce((sum, w) => sum + w.minutes, 0)
  const totalKcal = filtered.reduce((sum, w) => sum + w.kcal, 0)
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  
  function handleDownload(){
    const header = 'date,routine,minutes,sets,volumeKg,kcal'
    const rows = filtered.map((w) => [w.date, w.routineName, w.minutes, w.sets, w.volumeKg, w.kcal].join(','))
    const csv = [header, ...rows].join('\n')
    
    const text = format === 'json' ? JSON.stringify(filtered, null, 2) : csv
    const type = format === 'json' ? 'application/json' : 'text/csv'
    
    const blob = new Blob([text], { type })
    
    const url = URL.createObjectURL(blob)   // a temporary address for the Blob
    const a = document.createElement('a')
    a.href = url
    a.download = `fitplanner-history.${format}`   // the filename; makes it download instead of opening
    a.click()
    URL.revokeObjectURL(url)
  }
  
  function formatDate(dateString, upper = true) {
    const text = new Date(dateString).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    return upper ? text.toUpperCase() : text
  }
  
  const PER_PAGE = 8
  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">

        <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:justify-between lg:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold lg:text-4xl">Workout History</h1>
            <p className="hidden font-body text-lg text-muted mt-1 lg:flex">Every completed session.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:flex lg:flex-row">
            <div className="flex flex-col gap-1.5">
              <SelectField label="RANGE" role="button" value={range} onChange={(e) => {setRange(e.target.value); setPage(1)}} options={[
                {value: '7', label: 'Last 7 days'},
                {value: '30', label: 'Last 30 days'},
                {value: 'all', label: 'All time'}
              ]} />
            </div>
            <div className="flex flex-col gap-1.5">
              <SelectField label="ROUTINE" role="button" value={routine} onChange={(e) => {setRoutine(e.target.value); setPage(1)}}>
                <option value="all">All routines</option>
                {routines.map((r) => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </SelectField>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
          <section aria-label="Totals" className="grid grid-cols-3 gap-2 lg:flex-[2] lg:gap-4">
            <div className="flex flex-col rounded-control bg-surface-2 p-3 lg:rounded-card lg:p-5">
              <p className="font-mono text-[11px] text-muted lg:text-sm">WORKOUTS</p>
              <p className="font-display text-xl font-bold lg:text-4xl lg:mt-1">{loading.history ? '—' : totalWorkouts}</p>
            </div>
            <div className="flex flex-col rounded-control bg-surface-2 p-3 lg:rounded-card lg:p-5">
              <p className="font-mono text-[11px] text-muted lg:text-sm">TIME</p>
              <p className="font-display text-xl font-bold lg:text-4xl lg:mt-1">{loading.history ? '—' : `${hours}h ${mins}m`}</p>
            </div>
            <div className="flex flex-col rounded-control bg-surface-2 p-3 lg:rounded-card lg:p-5">
              <p className="font-mono text-[11px] text-muted lg:text-sm">KCAL</p>
              <p className="font-display text-xl font-bold lg:text-4xl lg:mt-1">{loading.history ? '—' : totalKcal}</p>
            </div>
          </section>

          <section aria-labelledby="export-title" className="flex flex-col gap-3 rounded-card border-2 border-accent bg-surface-1 p-4 shadow-glow lg:flex-1 lg:p-5">
            <h2 id="export-title" className="font-display text-xl font-bold">Export history</h2>
            <fieldset className="grid grid-cols-2 gap-2.5">
              <legend className="sr-only">File format</legend>
              <label role="button" className="flex h-12 items-center justify-center gap-2 rounded-control border-2 border-line bg-surface-2 font-bold has-checked:border-accent">
                <input type="radio" role="button" name="format" value="csv" checked={format === 'csv'} onChange={() => setFormat('csv')} className="size-4 accent-accent" />
                CSV
              </label>
              <label role="button" className="flex h-12 items-center justify-center gap-2 rounded-control border-2 border-line bg-surface-2 font-bold has-checked:border-accent">
                <input type="radio" role="button" name="format" value="json" checked={format === 'json'} onChange={() => setFormat('json')} className="size-4 accent-accent" />
                JSON
              </label>
            </fieldset>
            <button type='button' onClick={handleDownload} disabled={totalWorkouts === 0} className="flex min-h-13 items-center justify-center gap-2.5 rounded-control border-2 border-accent bg-surface-2 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed">
              <img src="/assets/history/download-accent-soft.svg" alt="" className="size-5" />
              Download {totalWorkouts} workouts
            </button>
          </section>
        </div>

        {loading.history ? (
          <div aria-busy="true" aria-label="Loading workouts">
            <div className="hidden flex-col rounded-card bg-surface-1 px-5 py-4 lg:flex">
              <div className="mb-2 flex gap-6 border-b border-surface-2 pb-4">
                {[16, 24, 14, 10, 14, 10].map((w, i) => (
                  <div key={i} className="h-3 animate-pulse rounded-chip bg-surface-2" style={{ width: `${w}%` }} />
                ))}
              </div>
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="flex items-center gap-6 border-b border-surface-2 py-4">
                  <div className="h-4 w-[16%] animate-pulse rounded-chip bg-surface-2" />
                  <div className="flex w-[24%] items-center gap-2.5">
                    <div className="size-2.5 shrink-0 animate-pulse rounded-full bg-surface-2" />
                    <div className="h-4 flex-1 animate-pulse rounded-chip bg-surface-2" />
                  </div>
                  <div className="h-4 w-[14%] animate-pulse rounded-chip bg-surface-2" />
                  <div className="h-4 w-[10%] animate-pulse rounded-chip bg-surface-2" />
                  <div className="h-4 w-[14%] animate-pulse rounded-chip bg-surface-2" />
                  <div className="h-4 w-[10%] animate-pulse rounded-chip bg-surface-2" />
                </div>
              ))}
            </div>

            <ul className="flex flex-col gap-2.5 lg:hidden">
              {[1, 2, 3, 4].map((n) => (
                <li key={n} className="flex items-center gap-3.5 rounded-control bg-surface-2 px-4 py-3.5">
                  <div className="size-3 shrink-0 animate-pulse rounded-full bg-surface-1" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="h-5 w-1/2 animate-pulse rounded-chip bg-surface-1" />
                    <div className="h-3 w-3/4 animate-pulse rounded-chip bg-surface-1" />
                  </div>
                  <div className="h-3 w-12 animate-pulse rounded-chip bg-surface-1" />
                </li>
              ))}
            </ul>
          </div>
        ) : errors.history ? (
          <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-error bg-surface-1 p-8 text-center">
            <p className="font-semibold text-error">{errors.history}</p>
            <button type="button" onClick={() => reload('history')} className="min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">Retry</button>
          </div>
        ) : (
          <>
            
            {filtered.length === 0 && (
              <p className="rounded-card bg-surface-1 p-6 text-center text-muted">No workouts in this range yet.</p>
            )}
            <section aria-labelledby="table-title" className="hidden rounded-card bg-surface-1 px-5 pt-2 pb-5 lg:block">
              <h2 id="table-title" className="sr-only">Completed workouts</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead>
                    <tr className="border-b border-surface-2 font-mono text-sm text-muted">
                      <th scope="col" aria-sort={newestFirst ? 'descending' : 'ascending'} className="px-3 py-4 font-normal">
                        <button type="button" onClick={() => { setNewestFirst(!newestFirst); setPage(1) }}
                                className="inline-flex items-center gap-1.5 text-accent-soft">
                          DATE {newestFirst ? '▾' : '▴'}
                        </button>
                      </th>
                      <th scope="col" className="px-3 py-4 font-normal">ROUTINE</th>
                      <th scope="col" className="px-3 py-4 font-normal">DURATION</th>
                      <th scope="col" className="px-3 py-4 font-normal">SETS</th>
                      <th scope="col" className="px-3 py-4 font-normal">VOLUME</th>
                      <th scope="col" className="px-3 py-4 font-normal">KCAL</th>
                      <th scope="col" className="px-3 py-4">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((r) => (
                      <tr key={r.id} className="border-b border-surface-2">
                        <td className="px-3 py-3.5 font-mono text-muted">{formatDate(r.date)}</td>
                        <th scope="row" className="px-3 py-3.5 font-semibold">
                          <span className="flex items-center gap-2.5">
                            <span className={`size-2.5 rounded-full ${routineColors[r.routineName] ?? 'bg-muted'}`}></span>
                            {r.routineName}
                          </span>
                        </th>
                        <td className="px-3 py-3.5">{r.minutes ? r.minutes : "—"} min</td>
                        <td className="px-3 py-3.5">{r.sets ? r.sets : "—" }</td>
                        <td className="px-3 py-3.5">{r.volumeKg ? r.volumeKg.toLocaleString() : "—" } kg</td>
                        <td className="px-3 py-3.5">{r.kcal ? r.kcal : "—" }</td>
                        <td className="px-3 py-3.5 text-right">
                          <Link to={`/routines/${r.routineId}/edit`} aria-label={`Edit ${r.routineName}`} className="inline-flex h-11 items-center rounded-chip bg-surface-2 px-3.5">
                            Edit routine
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
    
            <ul aria-label="Completed workouts" className="flex flex-col gap-2.5 lg:hidden">
              {pageItems.map((r) => (
                <li key={r.id}>
                  <Link to={`/routines/${r.routineId}/edit`} aria-label={`Edit ${r.routineName}`} className="flex flex-row items-center gap-3.5 rounded-control bg-surface-2 px-4 py-3.5">
                    <span className={`size-3 shrink-0 rounded-full ${routineColors[r.routineName] ?? 'bg-muted'}`}></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-semibold">{r.routineName}</p>
                      <p className="text-sm text-muted">{formatDate(r.date, false)} · {r.minutes ? r.minutes : "—"} min · {r.sets ? r.sets : "—" } sets</p>
                    </div>
                    <p className="text-sm text-muted">{r.kcal ? r.kcal : "—" } kcal</p>
                    <img src="/assets/history/chevron-right-muted.svg" alt="" className="size-5" />
                  </Link>
                </li>
              ))}
            </ul>
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={PER_PAGE} />
          </>
        )}
      </div>
    </div>
  )
}
