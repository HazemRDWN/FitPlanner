import { useState } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import { useAuth } from "../context/AuthContext";
import { getStreak } from "../utils/stats";
import StatCard from "../components/ui/StatCard";
import BarChart from "../components/charts/BarChart";
import DonutChart from "../components/charts/DonutChart";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const WEEK_LABELS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const MUSCLE_COLORS = [

  { key: "chest", label: "Chest", color: "#b24bff" },
  { key: "back", label: "Back", color: "#3aaedb" },
  { key: "legs", label: "Legs", color: "#4cd637" },
  { key: "cardio", label: "Cardio", color: "#f5a33a" },
  { key: "core", label: "Core", color: "#ecebf5" }

];

function toDateKey(date) {

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;

}

function parseDateKey(key) {

  return new Date(`${key}T00:00:00`);

}

function getWeekDays(today) {

  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return day;
  });

}

function formatShortDate(dateKey) {
  const date = parseDateKey(dateKey);
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  return `${weekday} ${date.getDate()}`;
}

function buildWeekData(history, today, metric) {

  const todayKey = toDateKey(today);

  return getWeekDays(today).map((day, index) => {
    const key = toDateKey(day);
    const value = history
      .filter((entry) => entry.date === key)
      .reduce((sum, entry) => sum + (entry[metric] ?? 0), 0);
    return {
      label: WEEK_LABELS[index],
      shortLabel: WEEK_LABELS[index][0],
      value,
      highlight: key === todayKey,
    };
  });

}

function buildDonutData(history) {

  return MUSCLE_COLORS.map(({ key, label, color }) => ({
    label,
    color,
    value: history.reduce((sum, entry) => sum + (entry.muscles?.[key] ?? 0), 0),
  }));

}

function getUpNext(routines, today) {

  for (let offset = 0; offset < 7; offset++) {

    const day = new Date(today);
    day.setDate(today.getDate() + offset);
    const dayKey = DAY_KEYS[day.getDay()];
    const match = routines.find((routine) => routine.schedule?.includes(dayKey));
    if (match) 
      return match;

  }
  
  return routines[0];

}

export default function Dashboard() {

  const { exercises, routines, history, loading, errors, reload } = useAppData();
  const { user } = useAuth();

  const [metric, setMetric] = useState("kcal");

  const today = new Date();

  const totalWorkouts = history.length;
  const totalKcal = history.reduce((sum, entry) => sum + (entry.kcal ?? 0), 0);
  const streak = getStreak(history);

  const weekKeys = getWeekDays(today).map(toDateKey);
  const workoutsThisWeek = history.filter((entry) => weekKeys.includes(entry.date)).length;

  const weekData = buildWeekData(history, today, metric);
  const weekTotal = weekData.reduce((sum, item) => sum + item.value, 0);
  const metricUnit = metric === "kcal" ? "kcal" : "min";

  const donutData = buildDonutData(history);

  const upNext = getUpNext(routines, today);

  let upNextMinutes = null;
  let upNextMuscles = "";
  if (upNext) {

    const runs = history.filter((entry) => entry.routineId === upNext.id);

    if (runs.length > 0) {

      upNextMinutes = Math.round(runs.reduce((sum, entry) => sum + entry.minutes, 0) / runs.length);

    }

    upNextMuscles = [
      ...new Set(
        upNext.items
          .map((item) => exercises.find((exercise) => exercise.id === item.exerciseId)?.muscle)
          .filter(Boolean)
      ),
    ].join(", ");
  }

  const recent = [...history]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 3);

  const weekday = today.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  const month = today.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (

    <div className="flex flex-col">

      <div className="flex flex-row items-end justify-between">

        <div className="flex flex-col">
          <p className="font-mono text-muted text-[12px] leading-[3] tracking-[2px]">
            {weekday} · {today.getDate()} {month}
          </p>
          <h1 className="font-display text-[30px] font-bold leading-[1.04] lg:text-[36px]">
            Welcome back, {firstName}
          </h1>
        </div>

        {upNext && (
          <Link
            to={`/workout/${upNext.id}`}
            className="hidden h-12 items-center gap-2 rounded-control border-2 border-accent bg-surface-1 px-5 text-sm font-semibold shadow-glow lg:flex"
          >
            Start workout
          </Link>
        )}

      </div>

      {loading.history ? (
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-12" aria-label="Loading dashboard">
          <div className="h-28 animate-pulse rounded-control bg-surface-2 lg:col-span-4" />
          <div className="h-28 animate-pulse rounded-control bg-surface-2 lg:col-span-4" />
          <div className="col-span-2 h-28 animate-pulse rounded-control bg-surface-2 lg:col-span-4" />
          <div className="col-span-2 h-64 animate-pulse rounded-control bg-surface-2 lg:col-span-7" />
          <div className="col-span-2 h-64 animate-pulse rounded-control bg-surface-2 lg:col-span-5" />
        </div>
      ) : errors.history ? (
        <div role="alert" className="mt-5 flex flex-col items-center gap-3 rounded-card border border-error bg-surface-1 p-8 text-center">
          <p className="font-semibold text-error">{errors.history}</p>
          <button type="button" onClick={() => reload("history")} className="min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">
            Retry
          </button>
        </div>
      ) : (
      <div className="mt-5 grid grid-cols-2 gap-3 gap-y-5 lg:grid-cols-12 lg:gap-5">

        <StatCard
          className="lg:col-span-4"
          label="TOTAL WORKOUTS"
          shortLabel="WORKOUTS"
          value={totalWorkouts}
          highlight={`+${workoutsThisWeek}`}
          note="this week"
        />
        <StatCard
          className="lg:col-span-4"
          label="ACTIVE STREAK"
          shortLabel="STREAK"
          value={streak}
          unit="days"
        />
        <StatCard
          className="col-span-2 lg:col-span-4"
          label="CALORIES BURNED"
          value={totalKcal.toLocaleString()}
          unit="kcal"
          note="Estimated, all time"
        />

        <div className="col-span-2 flex flex-col gap-3 rounded-card border border-accent bg-surface-1 p-6 shadow-glow lg:order-last lg:col-span-5 lg:gap-4">
          <p className="font-mono text-accent-soft text-[12px] leading-[1]">UP NEXT</p>

          {upNext ? (
            <>
              <h2 className="font-display text-[20px] font-bold leading-[1.2] lg:text-[24px]">
                {upNext.name}
              </h2>
              <p className="font-semibold text-muted text-[12px] leading-[1.2]">
                {upNext.items.length} exercises
                {upNextMinutes && ` · ~${upNextMinutes} min`}
                <span className="hidden lg:inline">{upNextMuscles && ` · ${upNextMuscles}`}</span>
              </p>

              <Link
                to={`/workout/${upNext.id}`}
                className="flex min-h-16 items-center justify-center gap-2 rounded-control border-2 border-accent bg-surface-2 px-7 text-xl font-semibold shadow-glow lg:hidden"
              >
                Start workout
              </Link>

              <div className="hidden flex-row gap-3 lg:mt-auto lg:flex">
                <Link
                  to={`/workout/${upNext.id}`}
                  className="flex min-h-12 flex-1 items-center justify-center rounded-control border-2 border-accent bg-surface-2 px-5 text-sm font-semibold shadow-glow"
                >
                  Start now
                </Link>
                <Link
                  to={`/routines/${upNext.id}/edit`}
                  className="flex min-h-12 flex-1 items-center justify-center rounded-control border-2 border-transparent bg-surface-2 px-5 text-sm font-semibold"
                >
                  Edit routine
                </Link>
              </div>
            </>
          ) : (
            <Link to="/routines/new" className="text-sm font-semibold text-accent-soft underline">
              Create your first routine
            </Link>
          )}
        </div>

        <div className="col-span-2 flex flex-col rounded-control bg-surface-1 p-3 lg:col-span-7 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h2 className="font-display text-[18px] leading-[2] lg:text-[20px] lg:leading-[1.5]">This week</h2>
              <p className="hidden font-mono text-muted text-[12px] lg:block">
                {metric === "kcal" ? "Calories burned per day" : "Minutes trained per day"} ·{" "}
                {weekTotal.toLocaleString()} {metricUnit} total
              </p>
            </div>

            <div className="flex items-center gap-0 rounded-xl bg-surface-2 p-1">
              <button
                type="button"
                aria-pressed={metric === "minutes"}
                onClick={() => setMetric("minutes")}
                className={`flex h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold ${
                  metric === "minutes" ? "border-2 border-accent bg-surface-1" : "text-muted"
                }`}
              >
                <span className="lg:hidden">Min</span>
                <span className="hidden lg:inline">Duration</span>
              </button>
              <button
                type="button"
                aria-pressed={metric === "kcal"}
                onClick={() => setMetric("kcal")}
                className={`flex h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold ${
                  metric === "kcal" ? "border-2 border-accent bg-surface-1" : "text-muted"
                }`}
              >
                <span className="lg:hidden">kcal</span>
                <span className="hidden lg:inline">Calories</span>
              </button>
            </div>
          </div>

          <div className="mt-5">
            <BarChart
              data={weekData}
              ariaLabel={`${metric === "kcal" ? "Calories burned" : "Minutes trained"} per day this week`}
            />
          </div>

          <p className="font-semibold text-muted text-[12px] leading-[2] lg:hidden">
            {weekTotal.toLocaleString()} {metricUnit} this week
          </p>
        </div>

        <div className="col-span-2 rounded-control bg-surface-1 p-5 lg:col-span-5 lg:p-6">
          <h2 className="font-display text-xl font-bold">Muscle groups</h2>
          <p className="hidden font-mono text-muted text-[12px] lg:block">Share of sets, all time</p>
          <div className="mt-5">
            <DonutChart data={donutData} ariaLabel="Share of sets by muscle group" />
          </div>
        </div>

        <div className="col-span-2 flex flex-col gap-3 lg:order-last lg:col-span-7 lg:gap-4 lg:rounded-control lg:bg-surface-1 lg:p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[18px] lg:text-[20px]">Recent workouts</h2>
            <Link to="/history" className="text-sm font-semibold text-accent-soft underline">
              View all
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="text-sm text-muted">No workouts yet. Finish one and it will show up here.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {recent.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-control bg-surface-2 p-4 lg:py-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:gap-4">
                    <p className="hidden w-14 font-mono text-muted text-[12px] lg:block">
                      {formatShortDate(entry.date)}
                    </p>
                    <p className="font-semibold text-[16px] leading-[1.5]">{entry.routineName}</p>
                    <p className="font-mono text-muted text-[14px] leading-[1.5] lg:hidden">
                      {formatShortDate(entry.date)} · {entry.minutes} min
                    </p>
                  </div>

                  <div className="flex flex-row items-center gap-6">
                    <p className="hidden font-mono text-muted text-[14px] lg:block">{entry.minutes} min</p>
                    <p className="font-semibold text-muted text-[14px] lg:w-20 lg:text-right">
                      {entry.kcal} kcal
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
      )}
      
    </div>
  );
}