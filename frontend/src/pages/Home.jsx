import { Link } from 'react-router-dom'

const feats = [
  {
    h:'Progress dashboard', 
    pL:'Total workouts, active streak and calories at a glance, plus weekly and muscle-group charts.', 
    pS:'Workouts, streak, calories and weekly charts.', 
    icon:'home/chart-bars-accent-soft'
  },
  {
    h:'Exercise library', 
    pL:'Search instantly and filter by muscle, equipment and difficulty. Every move has steps, safety tips and a demo.', 
    pS:'Instant search with muscle, equipment and difficulty filters.', 
    icon:'home/search-accent-soft'
  },
  {
    h:'Routine builder', 
    pL:'Drag to order exercises, set sets, reps and rest, and save routines for every split.', 
    pS:'Order exercises and set sets, reps and rest.', 
    icon:'home/list-accent-soft'
  },
  {
    h:'Live workout log', 
    pL:'Tick off sets with big gym-friendly checkboxes and let the rest timer pace you. Export history as CSV or JSON.', 
    pS:'Big set checkboxes, rest timer and CSV/JSON export.', 
    icon:'home/timer-accent-soft'
  }
]

const hows = [
  {
    n:'01',
    h:'Pick exercises',
    pL:'Browse the library and quick-add moves to a routine.',
    pS:'Quick-add moves from the library.'
  }, 
  {
    n:'02',
    h:'Train & log',
    pL:'Start a session on your phone and check off each set.',
    pS:'Check off each set at the gym.'
  }, 
  {
    n:'03',
    h:'Review progress',
    pL:'Your dashboard updates with streaks, volume and calories.',
    pS:'Streaks, volume and calories update.'
  }
]

export default function Home() {
  return (
    <main className="p-5 lg:px-20">
      <section aria-labelledby="hero-title" className="mx-auto flex max-w-[1200px] flex-col gap-8 lg:flex-row lg:items-center lg:gap-14 lg:px-6 lg:pt-24 lg:pb-20">
        <div>
          <div className="flex flex-col gap-5 mb-5 lg:flex-1 lg:gap-6">
            <p className="font-mono text-sm text-accent-soft">FITNESS & WORKOUT PLANNER</p>
            <h1 id="hero-title" className="font-display text-[42px] font-bold leading-[1.04] lg:text-[64px] lg:max-w-[450px]">Plan it. Log it. See it add up.</h1>
            <p className="max-w-[520px] text-lg text-muted lg:text-xl">
              Build custom routines from a full exercise library, log every set with a built-in rest timer, and watch your streak, volume and calories grow on one dashboard.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:gap-4">
            <Link to={"/register"} className="flex min-h-16 items-center justify-center rounded-control bg-surface-1 px-7 text-xl font-semibold border-accent border-2 shadow-glow">Create free account</Link>
            <Link to={"/exercises"} className="flex min-h-14 items-center justify-center rounded-control bg-surface-2 px-7 text-lg font-semibold">Browse exercises</Link>
          </div>
        </div>
        <div aria-hidden="true" className="flex flex-col gap-3 mb-7 rounded-card border border-accent bg-surface-1 p-4 shadow-glow lg:flex-1 lg:gap-4 lg:p-6">
          <div className="grid grid-cols-3 gap-2 lg:gap-3">
            <div className="rounded-control bg-surface-2 p-3">
              <p className="font-mono text-[11px] text-muted lg:text-xs">WORKOUTS</p>
              <p className="font-display text-2xl font-bold lg:text-3xl">48</p>
            </div>
            <div className="rounded-control bg-surface-2 p-3">
              <p className="font-mono text-[11px] text-muted lg:text-xs">STREAK</p>
              <p className="font-display text-2xl font-bold lg:text-3xl">12 d</p>
            </div>
            <div className="rounded-control bg-surface-2 p-3">
              <p className="font-mono text-[11px] text-muted lg:text-xs">KCAL</p>
              <p className="font-display text-2xl font-bold lg:text-3xl">18.4k</p>
            </div>
          </div>

          <div className="flex h-32 items-end gap-2.5 rounded-control bg-surface-2 p-3.5 lg:h-44 lg:gap-3.5 lg:p-4">
            <div className="h-[45%] flex-1 rounded-t-lg bg-line"></div>
            <div className="h-[70%] flex-1 rounded-t-lg bg-line"></div>
            <div className="h-[30%] flex-1 rounded-t-lg bg-line"></div>
            <div className="h-[88%] flex-1 rounded-t-lg bg-accent shadow-glow"></div>
            <div className="h-[55%] flex-1 rounded-t-lg bg-line"></div>
            <div className="h-[20%] flex-1 rounded-t-lg bg-line"></div>
            <div className="h-[62%] flex-1 rounded-t-lg bg-line"></div>
          </div>

          <div className="hidden items-center justify-between rounded-control bg-surface-2 px-4 py-3.5 lg:flex">
            <div>
              <p className="font-display text-lg font-bold">Push Day A</p>
              <p className="text-sm text-muted">Set 3 of 4 · Bench Press</p>
            </div>
            <p className="font-mono text-2xl text-accent-soft">01:30</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="features-title" id="features" className="mx-auto flex max-w-[1200px] flex-col">
        <h2 id="features-title" className="font-display text-[30px] font-bold leading-[1.04] mb-5 lg:text-[40px]">Everything for your training, in one place</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {feats.map((feat) => (
            <div key={feat.h} className="flex flex-row justify-start rounded-control bg-surface-1 p-5 gap-3 lg:flex-col">
                <div>
                  <img src={`/assets/${feat.icon}.svg`} alt="" className="size-8" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold lg:text-2xl">{feat.h}</p>
                  <p className="flex font-body text-[16px] max-w-[250px] text-muted lg:hidden lg:text-sm">{feat.pS}</p>
                  <p className="hidden font-body text-[16px] max-w-[200px] text-muted lg:flex lg:text-sm">{feat.pL}</p>
                </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="how-title" id="how" className="mx-auto flex max-w-[1200px] flex-col lg:mt-15">
        <h2 id="how-title" className="font-display text-[30px] font-bold leading-[1.04] my-5 lg:text-[40px]">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {hows.map((how) => (
            <div key={how.n} className="flex flex-row justify-start rounded-control border-1 border-line p-5 gap-3 lg:flex-col">
                <div>
                  <p className="font-mono text-[16px] text-accent-soft">{how.n}</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold lg:text-2xl">{how.h}</p>
                  <p className="flex font-body text-[16px] max-w-[250px] text-muted lg:hidden lg:text-sm">{how.pS}</p>
                  <p className="hidden font-body text-[16px] max-w-[300px] text-muted lg:flex lg:text-sm">{how.pL}</p>
                </div>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="started-title" className="flex flex-col mx-auto w-full max-w-[1200px] items-center rounded-control bg-surface-1 border-2 border-accent shadow-glow p-4 my-10 lg:flex-row lg:justify-between lg:p-8">
        <div className="w-full">
          <h2 id="started-title" className="font-display font-bold text-2xl lg:w-full">Ready for your next session?</h2>
          <p className="font-body text-sm text-muted mt-2 lg:mt-0">Free. Your data stays on your device.</p>
        </div>
        <div className="flex flex-col justify-center items-end w-full mt-3 lg:mt-0">
          <Link to={"/register"} className="flex flex-row items-center justify-center font-bold text-lg rounded-control bg-surface-2 border-2 border-accent min-h-14 w-full lg:max-w-[200px]">Get Started</Link>
        </div>
      </section>
    </main>
  )
}
