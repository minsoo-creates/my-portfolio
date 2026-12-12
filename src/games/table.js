import { createContext, useContext, useEffect, useRef } from "react";

export const TableContext = createContext(null);

export function useGame() {
  return useContext(TableContext);
}

// A round unmounts on replay, dialog dismissal or navigation.
export function useRoundTimer() {
  const timer = useRef();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (callback, delay) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(callback, delay);
  };
}

export function motionDelay(ms) {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
}
