import { useEffect } from "react";

/** A short note that drops from the top and leaves by itself. */
export function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 2600);
    return () => window.clearTimeout(t);
  }, [text, onDone]);
  return <div className="app-toast" role="status">{text}</div>;
}
