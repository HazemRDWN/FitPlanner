import { useState, useEffect } from "react";

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {

    try {

        const savedValue = localStorage.getItem(key);

        if (savedValue === null) {

            return initialValue;

        }

        return JSON.parse(savedValue);

    } catch (error) {

        return initialValue;

    }

  });

  useEffect(() => {

    try {

        localStorage.setItem(key, JSON.stringify(value));

    } catch (error) {

        console.warn("Failed to save to localStorage:", error);

    }
}, [key, value]);

    return [value, setValue];

}