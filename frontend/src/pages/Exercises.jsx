import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import useDebounce from "../hooks/useDebounce";
import ExerciseCard from "../components/exercises/ExerciseCard";
import ExerciseFormModal from "../components/exercises/ExerciseFormModal";
import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 9;

const DIFFICULTY_ORDER = { Beginner: 0, Intermediate: 1, Advanced: 2 };

const SORT_OPTIONS = [

  { value: "name-asc", label: "Name A-Z" },
  { value: "name-desc", label: "Name Z-A" },
  { value: "difficulty-asc", label: "Easiest first" },
  { value: "difficulty-desc", label: "Hardest first" }

];

const DEFAULT_SET = { sets: 3, reps: 10, rest: 90 };

function compareExercises(a, b, sort) {

  const byName = a.name.localeCompare(b.name);
  const levelA = DIFFICULTY_ORDER[a.difficulty];
  const levelB = DIFFICULTY_ORDER[b.difficulty];

  switch (sort) {

    case "name-desc":
      return b.name.localeCompare(a.name);

    case "difficulty-asc":
      return levelA - levelB || byName;

    case "difficulty-desc":
      return levelB - levelA || byName;

    default:
      return byName;

  }

}

function uniqueValues(exercises, field) {

  return [...new Set(exercises.map((exercise) => exercise[field]))].sort();

}

export default function Exercises() {

  const { exercises, routines, loading, errors, reload, addExercise, updateExercise, deleteExercise, addToRoutine } =
    useAppData();

  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("all");
  const [equipment, setEquipment] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [sort, setSort] = useState("name-asc");
  const [currentPage, setCurrentPage] = useState(1);

  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, muscle, equipment, difficulty, sort]);

  const query = debouncedSearch.trim().toLowerCase();

  const filtered = useMemo(() => [...exercises]
    .filter((exercise) => query === "" || exercise.name.toLowerCase().includes(query))
    .filter((exercise) => muscle === "all" || exercise.muscle === muscle)
    .filter((exercise) => equipment === "all" || exercise.equipment === equipment)
    .filter((exercise) => difficulty === "all" || exercise.difficulty === difficulty)
    .sort((a, b) => compareExercises(a, b, sort)), [exercises, query, muscle, equipment, difficulty, sort]);

  const totalPages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);

  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const activeRoutine = routines[0];

  function isInRoutine(exercise) {
    return activeRoutine
      ? activeRoutine.items.some((item) => item.exerciseId === exercise.id)
      : false;
  }

  const handleQuickAdd = useCallback(async (exercise) => {
    if (!activeRoutine || isInRoutine(exercise)) return;
    try {
      await addToRoutine(activeRoutine.id, { exerciseId: exercise.id, ...DEFAULT_SET });
    } catch (error) {
      window.alert(error.message);
    }
  }, [activeRoutine, routines, addToRoutine]);

  async function handleSave(data) {
    setBusy(true);
    try {
      if (modal.mode === "edit") {
        await updateExercise(modal.exercise.id, data);
      } else {
        await addExercise(data);
      }
      setModal(null);
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(exercise) {
    if (!window.confirm(`Delete "${exercise.name}"? It will also be removed from your routines.`)) return;
    setBusy(true);
    try {
      await deleteExercise(exercise.id);
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusy(false);
    }
  }

  function resetFilters() {
    setSearch("");
    setMuscle("all");
    setEquipment("all");
    setDifficulty("all");
    setSort("name-asc");
  }

  return (
    <div className="flex flex-col">

      <div className="flex flex-row items-start justify-between gap-4">

        <div className="flex flex-col">

          <h1 className="font-display text-[30px] font-bold leading-[1.04] lg:text-[36px]">
            Exercise Library
          </h1>

          <p className="hidden font-mono text-muted text-[12px] leading-[2] lg:block">
            Browse, filter and quick-add exercises to your routines.
          </p>

        </div>

        <div className="flex flex-row items-center gap-3">

          {activeRoutine && (
            <Link
              to={`/routines/${activeRoutine.id}/edit`}
              className="hidden min-h-12 items-center gap-3 rounded-control bg-surface-1 px-4 text-sm font-semibold lg:flex"
            >
              <span className="flex size-6 items-center justify-center rounded-lg bg-surface-2 font-mono text-[12px]">
                {activeRoutine.items.length}
              </span>
              Exercises in {activeRoutine.name}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setModal({ mode: "add" })}
            className="flex min-h-12 items-center justify-center rounded-control border-2 border-accent bg-surface-1 px-4 text-sm font-semibold shadow-glow"
          >
            + New exercise
          </button>

        </div>

      </div>

      <div className="mt-5 flex flex-col gap-3 lg:rounded-control lg:bg-surface-1 lg:p-5">

        <div className="flex h-14 items-center gap-3 rounded-control border-2 border-accent bg-surface-1 px-4 shadow-glow lg:h-12 lg:bg-surface-2">

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search exercises"
            aria-label="Search exercises"
            className="w-full bg-transparent text-sm text-fg outline-none placeholder:text-muted"
          />
          
          {search && (

            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm text-muted lg:bg-surface-1"
            >
              X
            </button>

          )}
          
        </div>

        <p className="font-mono text-muted text-[12px] leading-[1.5]">
          {filtered.length} {filtered.length === 1 ? "result" : "results"}
          {query && ` for “${debouncedSearch.trim()}”`}
        </p>

        <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-5">

          <FilterSelect
            label="MUSCLE GROUP"
            value={muscle}
            onChange={setMuscle}
            allLabel="All muscles"
            options={uniqueValues(exercises, "muscle")}
          />

          <FilterSelect
            label="EQUIPMENT"
            value={equipment}
            onChange={setEquipment}
            allLabel="All equipment"
            options={uniqueValues(exercises, "equipment")}
          />

          <FilterSelect
            label="DIFFICULTY"
            value={difficulty}
            onChange={setDifficulty}
            allLabel="All levels"
            options={["Beginner", "Intermediate", "Advanced"]}
          />

          <FilterSelect
            label="SORT BY"
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
          />

          <button
            type="button"
            onClick={resetFilters}
            className="flex h-11 items-center justify-center rounded-control border-2 border-transparent bg-surface-2 px-4 text-sm font-semibold text-accent-soft"
          >
            Reset filters
          </button>

        </div>

      </div>

      {loading.exercises ? (
        <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-3 lg:gap-5" aria-label="Loading exercises">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-control bg-surface-2 lg:h-64" />
          ))}
        </div>
      ) : errors.exercises ? (
        <div role="alert" className="mt-5 flex flex-col items-center gap-3 rounded-card border border-error bg-surface-1 p-8 text-center">
          <p className="font-semibold text-error">{errors.exercises}</p>
          <button type="button" onClick={() => reload("exercises")} className="min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">
            Retry
          </button>
        </div>
      ) : pageItems.length === 0 ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-card border border-line bg-surface-1 p-10 text-center">
          <h2 className="font-display text-xl font-bold">No exercises found</h2>
          <p className="text-sm text-muted">Try clearing your search or filters.</p>
          <button type="button" onClick={resetFilters} className="mt-2 min-h-11 rounded-control border-2 border-accent px-5 text-sm font-semibold">
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:gap-5">
          {pageItems.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              isAdded={isInRoutine(exercise)}
              onAdd={handleQuickAdd}
              onEdit={(item) => setModal({ mode: "edit", exercise: item })}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <div className="mt-5 lg:mt-6">

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
        />

      </div>

      {modal && (
        <ExerciseFormModal
          mode={modal.mode}
          exercise={modal.exercise}
          onSave={handleSave}
          onClose={() => setModal(null)}
          busy={busy}
        />
      )}
    </div>
  );

}

function FilterSelect({ label, value, onChange, options, allLabel }) {

  return (

    <label className="flex flex-col gap-1">
      
      <span className="font-mono text-muted text-[10px] tracking-[2px]">{label}</span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-control bg-surface-2 px-3 text-sm text-fg outline-none"
      >
        {allLabel && <option value="all">{allLabel}</option>}
        {options.map((option) => {
          const optionValue = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? option : option.label;
          return (
            <option key={optionValue} value={optionValue}>
              {optionLabel}
            </option>
          );
        })}
      </select>

    </label>

  );

}