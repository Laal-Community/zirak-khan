/**
 * Tap feedback for every button: it sinks a little while pressed and springs back when let go.
 * One listener on the document, so new buttons need nothing extra.
 */
export function installPressFeedback(doc: Document = document) {
  const reduce = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");

  const press = (e: PointerEvent) => {
    if (reduce?.matches) return;
    const b = (e.target as Element | null)?.closest?.("button");
    if (!b || b.disabled) return;
    b.classList.remove("tap-bounce");
    b.classList.add("pressing");
  };

  const release = () => {
    doc.querySelectorAll<HTMLButtonElement>("button.pressing").forEach((b) => {
      b.classList.remove("pressing");
      void b.offsetWidth; // restart the bounce if it is tapped again quickly
      b.classList.add("tap-bounce");
    });
  };

  const settle = (e: AnimationEvent) => {
    if (e.animationName === "tap-bounce") (e.target as Element).classList.remove("tap-bounce");
  };

  doc.addEventListener("pointerdown", press, { passive: true });
  doc.addEventListener("pointerup", release, { passive: true });
  doc.addEventListener("pointercancel", release, { passive: true });
  doc.addEventListener("animationend", settle);

  return () => {
    doc.removeEventListener("pointerdown", press);
    doc.removeEventListener("pointerup", release);
    doc.removeEventListener("pointercancel", release);
    doc.removeEventListener("animationend", settle);
  };
}
