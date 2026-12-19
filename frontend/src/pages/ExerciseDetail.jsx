import { Link, useParams } from "react-router-dom"
import { useAppData } from '../context/AppDataContext'
import { useState } from "react"
import useLocalStorage from '../hooks/useLocalStorage'
import AddToRoutineModal from '../components/AddToRoutineModal'

export default function ExerciseDetail() {
  const { id } = useParams()
  const { exercises, routines, history, loading, errors, reload } = useAppData()
  const exercise = exercises.find((entry) => String(entry.id) === id)
  const [favorites, setFavorites] = useLocalStorage('fitplanner:favorites', [])
  const [showModal, setShowModal] = useState(false)
  const plan = routines.flatMap((r) => r.items).find((item) => item.exerciseId === exercise?.id)

  if (loading.exercises) return (
    <section aria-busy="true" aria-label="Loading exercise" className="flex flex-col gap-6 py-6 mx-auto w-full max-w-[1200px]">
      <div className="h-4 w-32 animate-pulse rounded-chip bg-surface-2" />
      <div className="h-10 w-2/3 animate-pulse rounded-control bg-surface-2 lg:w-1/3" />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="aspect-video w-full animate-pulse rounded-control bg-surface-2 lg:max-w-[660px]" />

        <div className="grid flex-1 grid-cols-3 gap-3 lg:grid-cols-1">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-control bg-surface-2" />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-5 animate-pulse rounded-chip bg-surface-2" style={{ width: `${90 - n * 12}%` }} />
        ))}
      </div>
    </section>
  )

  if (errors.exercises) return (
    <div role="alert" className="mt-5 flex flex-col items-center gap-3 rounded-card border border-error bg-surface-1 p-8 text-center">
      <p className="font-semibold text-error">{errors.exercises}</p>
      <button type="button" onClick={() => reload('exercises')} className="min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">Retry</button>
    </div>
  )
  
  if(!exercise){
    return(
      <section className="flex py-24 flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="font-mono text-sm text-accent-soft">ERROR 404</p>
        <h1 className="font-display text-5xl font-bold">Exercise not found</h1>
        <p className="max-w-md text-muted">The Exercise you're looking for doesn't exist.</p>
        <Link to={"/exercises"} className="mt-2 flex min-h-14 items-center rounded-control border-2 border-accent bg-surface-1 px-7 font-bold shadow-glow">
          Back to library
        </Link>
      </section>
    )
  }
  
  const videoSrc = exercise.video || '/assets/videos/placeholder.mp4'
  const isCompound = exercise.targets.length > 1
  const isFavorite = favorites.includes(exercise.id)
  const best = history.reduce((highest, entry) => Math.max(highest, entry.bests?.[exercise.id] ?? 0), 0)
  const bestLabel = best > 0 ? `${best} kg` : '—'


  function toggleFavorite() {
    setFavorites(isFavorite ? favorites.filter((fid) => fid !== exercise.id):[...favorites, exercise.id])
  }

  return (
    <div>
      <section aria-labelledby="exercise-title" className="flex flex-col mx-auto w-full max-w-[1200px]">
        <div className="hidden flex-col justify-center items-start w-full mt-4 lg:flex">
          <div className="flex flex-row">
            <Link to={"/exercises"} className="font-body text-sm text-accent underline">Exercises</Link>
            <p className="font-body text-sm text-muted">&nbsp;/ {exercise.name}</p>
          </div>
          <div className="flex flex-row flex-wrap justify-between items-center gap-4 w-full">
            <div className="flex flex-col justify-center items-start py-3">
              <h1 id="exercise-title" className="font-display text-4xl text-fg font-bold">{exercise.name}</h1>
              <div className="flex flex-row flex-wrap items-start gap-1.5 mt-2">
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto p-1 px-2 gap-2 items-center justify-center">
                  <div className="min-h-2.5 min-w-2.5 rounded-control bg-accent"></div>
                  <p className="font-body text-sm">{exercise.muscle}</p>
                </div>
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto gap-2 p-1 px-2 items-center justify-center">
                  <p className="font-body text-sm">{exercise.equipment}</p>
                </div>
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto gap-2 p-1 px-2 items-center justify-center">
                  <div className="min-h-2.5 min-w-2.5 rounded-control bg-success"></div>
                  <p className="font-body text-sm">{exercise.difficulty}</p>
                </div>
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto gap-2 p-1 px-2 items-center justify-center">
                  <p className="font-body text-sm">{isCompound ? 'Compound' : 'Isolation'}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-row gap-2 justify-between items-center">
              <button type="button" onClick={toggleFavorite} aria-pressed={isFavorite} aria-label={isFavorite ? 'Remove from favourites' : 'Add to favourites'} className={`flex justify-center items-center bg-surface-2 border-2 rounded-control p-3 ${isFavorite ? 'border-accent shadow-glow' : 'border-transparent'}`}>
                <img src={isFavorite ? `/assets/exercise-detail/heart-accent-filled.svg` : `/assets/exercise-detail/heart-accent-soft.svg`} alt="" className={`size-6 transition-transform ${isFavorite ? 'scale-110' : 'scale-100'}`} />
              </button>
              <button type="button" onClick={() => setShowModal(true)} className="flex min-h-14 items-center gap-2 rounded-control border-2 border-accent bg-surface-1 px-6 text-lg font-bold text-fg shadow-glow">
                <img src="/assets/exercise-detail/plus-accent-soft.svg" alt="" />
                Add to Custom Routine
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col lg:flex-row lg:justify-between lg:gap-3">
          <div>
            <video aria-label={`${exercise.name} demonstration (no sound)`} aria-describedby="instructions" className="w-full rounded-control lg:max-w-[660px] lg:max-h-auto" controls preload="metadata">
              <source src={videoSrc} type="video/mp4" />
              Your browser doesn't support this format
            </video>
            <div className="lg:hidden">
              <h1 className="font-display text-2xl">{exercise.name}</h1>
              <div className="flex flex-row flex-wrap justify-start gap-3 items-center mt-2">
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto p-1 px-2 gap-2 items-center justify-center">
                  <div className="min-h-2.5 min-w-2.5 rounded-control bg-accent"></div>
                  <p className="font-body text-sm">{exercise.muscle}</p>
                </div>
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto gap-2 p-1 px-2 items-center justify-center">
                  <p className="font-body text-sm">{exercise.equipment}</p>
                </div>
                <div className="flex flex-row rounded-chip bg-surface-2 min-w-auto gap-2 p-1 px-2 items-center justify-center">
                  <div className="min-h-2.5 min-w-2.5 rounded-control bg-success"></div>
                  <p className="font-body text-sm">{exercise.difficulty}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 my-4 gap-2 lg:hidden">
              <div className="flex flex-col rounded-control justify-center items-start bg-surface-2 p-3">
                <p className="font-mono text-xs text-muted">SETS x REPS</p>
                <p className="font-body font-bold text-lg">{plan ? `${plan.sets} x ${plan.reps}` : '—'}</p>
              </div>
              <div className="flex flex-col rounded-control justify-center items-start bg-surface-2 p-3">
                <p className="font-mono text-xs text-muted">REST</p>
                <p className="font-body font-bold text-lg">{plan ? `${plan.rest} s` : '—'}</p>
              </div>
              <div className="flex flex-col rounded-control justify-center items-start bg-surface-2 p-3">
                <p className="font-mono text-xs text-muted">BEST</p>
                <p className="font-body font-bold text-lg">{bestLabel ? bestLabel : '—'}</p>
              </div>
            </div>
            <article id="instructions" className="flex flex-col items-start justify-center p-4 rounded-card bg-surface-1 min-h-auto gap-3 lg:mt-4 lg:max-w-[660px] lg:mb-10">
              <h2 className="font-display font-bold text-xl">Instructions</h2>
              <ol className="flex flex-col gap-3">
                {exercise.steps.map((step, i) => (
                  <li key={i} className="flex flex-row items-center justify-start gap-3">
                    <div className="flex flex-col items-center justify-center rounded-chip bg-surface-2 border-accent border-1 min-h-10 min-w-10 lg:min-h-9 lg:min-w-9">
                      <p className="font-mono text-accent-soft">{i+1}</p>
                    </div>
                    <p className="flex font-body text-sm text-fg">{step}</p>
                  </li>
                ))}
              </ol>
            </article>
          </div>
          <div className="lg:flex-1">
            <section aria-labelledby="target-title" className="flex flex-col mt-4 lg:justify-start lg:mt-0">
              <article className="flex flex-col items-start justify-center p-4 rounded-card bg-surface-1 gap-3">
                <h2 id="target-title" className="font-display font-bold text-xl">Target muscles</h2>
                {exercise.targets.map((t) => {
                  const isPrimary = t.level === 'primary'
                  return(
                    <div key={t.name} className="flex flex-col justify-center items-start w-full">
                      <div className="flex flex-row justify-between items-center w-full">
                        <p className="font-body text-fg">{t.name}</p>
                        <p className={`font-mono text-sm ${isPrimary ? 'text-accent' : 'text-muted'}`}>{t.level.toUpperCase()}</p>
                      </div>
                      <div className="w-full min-h-2 rounded-control bg-surface-2">
                        <div className={`min-h-2 rounded-control ${isPrimary ? 'bg-accent' : 'bg-accent-soft'}`} style={{width: `${t.percent}%`}}></div>
                      </div>
                    </div>
                  )
                })}
              </article>

              <section aria-labelledby="safety-title" className="rounded-card border-l-4 border-warning bg-surface-2 p-5 mt-4">
                <h2 id="safety-title" className="mb-3 flex items-center gap-3 font-display text-xl font-bold">
                  <img src="/assets/exercise-detail/warning-warning.svg" alt="" className="size-6" />
                  Safety tips
                </h2>

                <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed">
                  {exercise.safetyTips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </section>

              <article className="hidden flex-col items-start justify-center p-4 rounded-card bg-surface-1 gap-3 mt-4 lg:flex">
                <h2 className="font-display font-bold text-xl">Quick facts</h2>
                <div className="grid grid-cols-2">
                  <div className="flex flex-col justify-center items-start mb-4">
                    <p className="font-mono text-xs text-muted">SUGGESTED</p>
                    <p className="font-body text-lg">{plan ? `${plan.sets} x ${plan.reps}` : '—'}</p>
                  </div>
                  <div className="flex flex-col justify-center items-start mb-4 ml-15">
                    <p className="font-mono text-xs text-muted">REST</p>
                    <p className="font-body text-lg">{plan ? `${plan.rest} seconds` : '—'}</p>
                  </div>
                  <div className="flex flex-col justify-center items-start">
                    <p className="font-mono text-xs text-muted">EST. BURN</p>
                    <p className="font-body text-lg">{exercise.kcalPerMin ? `≈ ${exercise.kcalPerMin} kcal / min` : '—'}</p>
                  </div>
                  <div className="flex flex-col justify-center items-start ml-15">
                    <p className="font-mono text-xs text-muted">YOUR BEST</p>
                    <p className="font-body text-lg">{bestLabel ? bestLabel : '—'}</p>
                  </div>
                </div>
              </article>
            </section>
          </div>
        </div>
      </section>
      <button type="button" onClick={() => setShowModal(true)} className="my-8 flex w-full items-center justify-center gap-2 rounded-control border-2 border-accent bg-surface-1 p-4 text-xl font-bold shadow-glow lg:hidden">
        <img src="/assets/exercise-detail/plus-accent-soft.svg" alt="" />
        Add to Custom Routine
      </button>
      <AddToRoutineModal exercise={exercise} open={showModal} onClose={() => setShowModal(false)} />
    </div>
  )
}
