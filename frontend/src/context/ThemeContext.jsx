import { createContext, useContext, useEffect } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {

  const [theme, setTheme] = useLocalStorage("fitplanner:theme", "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function toggleTheme() {

    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  }

  const value = {

    theme,
    toggleTheme

  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );

}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  
  const context = useContext(ThemeContext);

  return context;

}
