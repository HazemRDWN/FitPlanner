import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import * as exerciseApi from "../services/exercises";
import * as routineApi from "../services/routines";
import * as historyApi from "../services/history";

const AppDataContext = createContext(null);

const COLLECTIONS = ["exercises", "routines", "history"];

const fetchers = {

  exercises: () => exerciseApi.getExercises(),
  routines: (userId) => routineApi.getRoutines(userId),
  history: (userId) => historyApi.getHistory(userId)

};

const emptyData = { exercises: [], routines: [], history: [] };
const allLoading = { exercises: true, routines: true, history: true };
const notLoading = { exercises: false, routines: false, history: false };
const noErrors = { exercises: null, routines: null, history: null };

export function AppDataProvider({ children }) {

  const { user } = useAuth();
  // Late responses from a previous session must not update the next account.
  return <SessionData key={user?.id ?? "guest"} userId={user?.id}>{children}</SessionData>;
}

function SessionData({ userId, children }) {

  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(userId == null ? notLoading : allLoading);
  const [errors, setErrors] = useState(noErrors);

  const { exercises, routines, history } = data;

  const setCollection = useCallback((name, update) => {
    setData((prev) => ({ ...prev, [name]: update(prev[name]) }));
  }, []);

  const load = useCallback(
    async (name, isCancelled = () => false) => {
      setLoading((prev) => ({ ...prev, [name]: true }));
      setErrors((prev) => ({ ...prev, [name]: null }));

      try {

        const result = await fetchers[name](userId);
        if (!isCancelled()) setCollection(name, () => result);
      } catch (error) {
        if (!isCancelled()) setErrors((prev) => ({ ...prev, [name]: error.message }));
      } finally {
        if (!isCancelled()) setLoading((prev) => ({ ...prev, [name]: false }));
      }
    },

    [userId, setCollection]

  );

  useEffect(() => {

    if (userId == null) return;

    let cancelled = false;
    for (const name of COLLECTIONS) load(name, () => cancelled);

    return () => {

      cancelled = true;

    };
  }, [userId, load]);

  const reload = useCallback((name) => load(name), [load]);

  async function addExercise(exercise) {

    const created = await exerciseApi.createExercise({ ...exercise, id: Date.now(), custom: true });
    setCollection("exercises", (list) => [...list, created]);
    return created;

  }

  async function updateExercise(id, changes) {

    const updated = await exerciseApi.updateExercise(id, changes);
    setCollection("exercises", (list) => list.map((item) => (item.id === id ? updated : item)));
    return updated;

  }

  async function deleteExercise(id) {
 
    const affected = routines.filter((routine) => routine.items.some((item) => item.exerciseId === id));

    const cleaned = await Promise.all(
      affected.map((routine) =>
        routineApi.replaceRoutine({
          ...routine,
          items: routine.items.filter((item) => item.exerciseId !== id),
        }),
      ),
    );

    await exerciseApi.deleteExercise(id);

    setCollection("exercises", (list) => list.filter((item) => item.id !== id));
    setCollection("routines", (list) => list.map((routine) => cleaned.find((c) => c.id === routine.id) ?? routine));

  }

  async function saveRoutine(routine) {

    const record = { ...routine, userId };

    if (record.id) {

      const saved = await routineApi.replaceRoutine(record);
      setCollection("routines", (list) => list.map((item) => (item.id === saved.id ? saved : item)));
      return saved;

    }

    const created = await routineApi.createRoutine({ ...record, id: Date.now() });
    setCollection("routines", (list) => [...list, created]);
    return created;

  }

  async function deleteRoutine(id) {

    await routineApi.deleteRoutine(id);
    setCollection("routines", (list) => list.filter((item) => item.id !== id));

  }

  async function addToRoutine(routineId, item) {

    const routine = routines.find((entry) => entry.id === routineId);
    if (!routine) throw new Error("We couldn't find that routine.");

    const exists = routine.items.some((entry) => entry.exerciseId === item.exerciseId);
    const items = exists
      ? routine.items.map((entry) => (entry.exerciseId === item.exerciseId ? { ...entry, ...item } : entry))
      : [...routine.items, item];

    return saveRoutine({ ...routine, items });

  }


  async function addHistory(entry) {

    const created = await historyApi.createHistory({ ...entry, id: Date.now(), userId });
    setCollection("history", (list) => [created, ...list]);
    return created;

  }

  const value = {

    exercises,
    routines,
    history,
    loading,
    errors,
    reload,
    addExercise,
    updateExercise,
    deleteExercise,
    saveRoutine,
    deleteRoutine,
    addToRoutine,
    addHistory

  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppData() {
  const context = useContext(AppDataContext);

  if (context === null) {
    throw new Error("useAppData must be used inside <AppDataProvider>");
  }

  return context;
}
