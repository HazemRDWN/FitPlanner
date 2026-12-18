import { request } from "./api";

const withBody = (method, body) => ({ method, body: JSON.stringify(body) });

export const getHistory = (userId) => request(`/history?userId=${userId}`);
export const createHistory = (entry) => request("/history", withBody("POST", entry));