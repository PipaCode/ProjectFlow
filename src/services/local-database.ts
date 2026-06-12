import { seedDatabase } from "@/constants/mock-data";
import type { AppDatabase } from "@/types";

const STORAGE_KEY = "projectflow-db";
const EVENT_NAME = "projectflow:data-changed";

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export const readDatabase = (): AppDatabase => {
  if (typeof window === "undefined") {
    return clone(seedDatabase);
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const initial = clone(seedDatabase);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    return JSON.parse(raw) as AppDatabase;
  } catch {
    const fallback = clone(seedDatabase);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
};

export const writeDatabase = (database: AppDatabase) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
};

export const subscribeToDatabase = (listener: () => void) => {
  const handler = () => listener();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);

  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
};
