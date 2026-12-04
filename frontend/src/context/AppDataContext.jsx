import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";
import exercisesData from "../data/exercises.json";
import routinesData from "../data/routines.json";
import historyData from "../data/history.json";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {

  const [exercises, setExercises] = useLocalStorage("fitplanner:exercises", exercisesData);

  const [routines, setRoutines] = useLocalStorage("fitplanner:routines", routinesData);

  const [history, setHistory] = useLocalStorage("fitplanner:history", historyData);

  function addExercise(exercise) {

    const newExercise = {

      ...exercise,
      id: Date.now(),
      custom: true

    };

    setExercises((prev) => [...prev, newExercise]);

  }

  function updateExercise(id, changes) {

    setExercises((prev) =>
      prev.map((exercise) =>
        exercise.id === id ? { ...exercise, ...changes } : exercise
      )
    );

  }

  function deleteExercise(id) {

    setExercises((prev) =>
      prev.filter((exercise) => exercise.id !== id)

    );

    setRoutines((prev) =>
      prev.map((routine) => ({
        ...routine,
        items: routine.items.filter(
          (item) => item.exerciseId !== id
        ),
      }))
    );

  }

  function saveRoutine(routine) {

    if (routine.id) {
      setRoutines((prev) =>
        prev.map((existing) =>
          existing.id === routine.id ? routine : existing
        )
      );
      return;

    }

    const newRoutine = {

      ...routine,
      id: Date.now(),
      
    };

    setRoutines((prev) => [...prev, newRoutine]);

  }

  function deleteRoutine(id) {

    setRoutines((prev) =>
      prev.filter((routine) => routine.id !== id)
    );

  }

  function addToRoutine(routineId, item) {

    setRoutines((prev) =>
      prev.map((routine) => {
        if (routine.id !== routineId) {
          return routine;
        }

        const alreadyExists = routine.items.some((existing) => existing.exerciseId === item.exerciseId);

        if (alreadyExists) {

          return {
            ...routine,
            items: routine.items.map((existing) =>
              existing.exerciseId === item.exerciseId ? { ...existing, ...item } : existing)
          };

        }

        return {
          
          ...routine,
          items: [...routine.items, item]

        };
      })
    );

  }

  function addHistory(entry) {

    const newEntry = {
      ...entry,
      id: Date.now()
    };

    setHistory((prev) => [newEntry, ...prev]);

  }

  const value = {

    exercises,
    addExercise,
    updateExercise,
    deleteExercise,
    routines,
    saveRoutine,
    deleteRoutine,
    addToRoutine,
    history,
    addHistory
    
  };

  return (

    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>

  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppData() {

  const context = useContext(AppDataContext);

  return context;

}