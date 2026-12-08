import { useEffect, useState, useCallback } from "react";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("local-store", { detail: { key } }));
  } catch {}
}

export function useLocalList(key: string, max = 50) {
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    setItems(read<string[]>(key, []));
    const onChange = (e: Event) => {
      const ce = e as CustomEvent<{ key: string }>;
      if (ce.detail?.key === key) setItems(read<string[]>(key, []));
    };
    window.addEventListener("local-store", onChange);
    return () => window.removeEventListener("local-store", onChange);
  }, [key]);

  const add = useCallback((id: string) => {
    const next = [id, ...read<string[]>(key, []).filter((x) => x !== id)].slice(0, max);
    write(key, next);
  }, [key, max]);

  const remove = useCallback((id: string) => {
    const next = read<string[]>(key, []).filter((x) => x !== id);
    write(key, next);
  }, [key]);

  const toggle = useCallback((id: string) => {
    const list = read<string[]>(key, []);
    if (list.includes(id)) write(key, list.filter((x) => x !== id));
    else write(key, [id, ...list].slice(0, max));
  }, [key, max]);

  const has = useCallback((id: string) => items.includes(id), [items]);

  return { items, add, remove, toggle, has };
}

export function useTheme() {
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  useEffect(() => {
    const stored = (typeof window !== "undefined" && localStorage.getItem("theme")) as "light" | "dark" | null;
    const initial = stored ?? "light";
    setThemeState(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);
  const setTheme = (t: "light" | "dark") => {
    setThemeState(t);
    localStorage.setItem("theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
  };
  return { theme, setTheme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
}
