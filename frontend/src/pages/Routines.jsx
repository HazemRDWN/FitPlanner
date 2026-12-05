import { useAppData } from '../context/AppDataContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const DAY_LABELS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' }

function estimateMinutes(items) {
    return Math.ceil(items.reduce((sum, i) => sum + i.sets * (30 + i.rest), 0) / 60)
}

export default function Routines(){
    const { routines, deleteRoutine } = useAppData()

    function handleDelete(routine) {
        if (window.confirm(`Delete "${routine.name}"? This can't be undone.`)) {
        deleteRoutine(routine.id)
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

            {routines.length === 0 ? (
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
                                        <Button variant="ghost" onClick={() => handleDelete(r)} aria-label={`Delete ${r.name}`} className="text-error">
                                            Delete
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