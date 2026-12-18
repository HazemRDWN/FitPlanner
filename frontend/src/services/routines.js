import { request } from "./api";

const withBody = (method, body) => ({ method, body: JSON.stringify(body) });

export const getRoutines = (userId) => request(`/routines?userId=${userId}`);
export const createRoutine = (routine) => request("/routines", withBody("POST", routine));

export const replaceRoutine = (routine) => request(`/routines/${routine.id}`, withBody("PUT", routine));
export const deleteRoutine = (id) => request(`/routines/${id}`, { method: "DELETE" });