import { useState } from 'react'
import { useAppData } from '../context/AppDataContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }

function estimateMinutes(items) {
    return Math.ceil(items.reduce((sum, i) => sum + i.sets * (30 + i.rest), 0) / 60)
}

export default function Routines(){
    const { routines, deleteRoutine, loading, errors, reload } = useAppData()
    const [deletingId, setDeletingId] = useState(null)
    const [deleteError, setDeleteError] = useState('')

    async function handleDelete(routine) {
        if (!window.confirm(`Delete "${routine.name}"? This can't be undone.`)) return
        setDeleteError('')
        setDeletingId(routine.id)
        try {
            await deleteRoutine(routine.id)
        } catch (error) {
            setDeleteError(`Couldn't delete "${routine.name}". ${error.message}`)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold lg:text-4xl">My Routines</h1>
                    <p className="mt-1 text-muted">Start a workout, or edit your plans.</p>
                </div>
                <Button to="/routines/new" className="min-h-12">+ New routine</Button>
            </div>

            {deleteError && (
                <p role="alert" className="rounded-control border border-error bg-surface-1 p-4 font-semibold text-error">{deleteError}</p>
            )}

            {loading.routines ? (
                <ul aria-busy="true" aria-label="Loading routines" className="grid gap-4 lg:grid-cols-2">
                    {[1, 2].map((n) => (
                        <li key={n} className="flex flex-col gap-4 rounded-card bg-surface-1 p-5">
                            <div className="flex flex-col gap-2">
                                <div className="h-6 w-1/2 animate-pulse rounded-chip bg-surface-2" />
                                <div className="h-4 w-1/3 animate-pulse rounded-chip bg-surface-2" />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {[1, 2, 3].map((m) => (
                                    <div key={m} className="h-16 animate-pulse rounded-control bg-surface-2" />
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <div className="h-12 flex-1 animate-pulse rounded-control bg-surface-2" />
                                <div className="h-12 w-20 animate-pulse rounded-control bg-surface-2" />
                                <div className="h-12 w-20 animate-pulse rounded-control bg-surface-2" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : errors.routines ? (
                <div role="alert" className="flex flex-col items-center gap-3 rounded-card border border-error bg-surface-1 p-8 text-center">
                    <p className="font-semibold text-error">{errors.routines}</p>
                    <button type="button" onClick={() => reload('routines')} className="min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">Retry</button>
                </div>
            ) : routines.length === 0 ? (
                <Card className="flex flex-col items-center gap-4 py-12 text-center">
                    <p className="text-muted">No routines yet.</p>
                    <Button to="/routines/new">Build your first routine</Button>
                </Card>
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {routines.map((r) => {
                        const totalSets = r.items.reduce((sum, i) => sum + i.sets, 0)
                        const days = r.schedule?.length
                        ? r.schedule.map((d) => DAY_LABELS[d] ?? d).join(' · ')
                        : 'No days set'

                        return (
                            <li key={r.id}>
                                <Card className="flex h-full flex-col gap-4">
                                    <div>
                                        <h2 className="font-display text-xl font-bold">{r.name}</h2>
                                        <p className="font-mono text-sm text-accent-soft">{days}</p>
                                    </div>

                                    <dl className="grid grid-cols-3 gap-2">
                                        <div className="rounded-control bg-surface-2 p-3">
                                            <dt className="font-mono text-[11px] text-muted">EXERCISES</dt>
                                            <dd className="font-display text-xl font-bold">{r.items.length}</dd>
                                        </div>
                                        <div className="rounded-control bg-surface-2 p-3">
                                            <dt className="font-mono text-[11px] text-muted">SETS</dt>
                                            <dd className="font-display text-xl font-bold">{totalSets}</dd>
                                        </div>
                                        <div className="rounded-control bg-surface-2 p-3">
                                            <dt className="font-mono text-[11px] text-muted">EST. TIME</dt>
                                            <dd className="font-display text-xl font-bold">~{estimateMinutes(r.items)} min</dd>
                                        </div>
                                    </dl>

                                    <div className="mt-auto flex flex-wrap gap-2">
                                        <Button to={`/workout/${r.id}`} aria-label={`Start ${r.name}`} className="flex-1">
                                            Start workout
                                        </Button>
                                        <Button variant="secondary" to={`/routines/${r.id}/edit`} aria-label={`Edit ${r.name}`}>
                                            Edit
                                        </Button>
                                        <Button variant="ghost" onClick={() => handleDelete(r)} disabled={deletingId === r.id} aria-label={`Delete ${r.name}`} className="text-error">
                                            {deletingId === r.id ? 'Deleting…' : 'Delete'}
                                        </Button>
                                    </div>
                                </Card>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}