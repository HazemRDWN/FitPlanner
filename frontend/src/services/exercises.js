import { request } from "./api";

const withBody = (method, body) => ({ method, body: JSON.stringify(body) });

export const getExercises = () => request("/exercises");
export const createExercise = (exercise) => request("/exercises", withBody("POST", exercise));
export const updateExercise = (id, changes) => request(`/exercises/${id}`, withBody("PATCH", changes));
export const deleteExercise = (id) => request(`/exercises/${id}`, { method: "DELETE" });