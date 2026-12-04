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
      id: crypto.randomUUID(),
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
    
  }

  const value = {

    exercises,
    addExercise,
    updateExercise,
    deleteExercise,
    routines,
    history
    
  };

  return (

    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>

  );
}

export function useAppData() {

  const context = useContext(AppDataContext);

  return context;

}