// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { installPressFeedback } from "./press";

const tap = (el: Element, type: string) => el.dispatchEvent(new Event(type, { bubbles: true }));

describe("press feedback", () => {
  it("sinks a button while pressed and bounces it on release", () => {
    document.body.innerHTML = `<button id="b"><span id="s">x</span></button>`;
    const off = installPressFeedback(document);
    const b = document.getElementById("b")!;
    tap(document.getElementById("s")!, "pointerdown");
    expect(b.classList.contains("pressing")).toBe(true);
    tap(b, "pointerup");
    expect(b.classList.contains("pressing")).toBe(false);
    expect(b.classList.contains("tap-bounce")).toBe(true);
    off();
  });

  it("leaves disabled buttons alone", () => {
    document.body.innerHTML = `<button id="b" disabled>x</button>`;
    const off = installPressFeedback(document);
    tap(document.getElementById("b")!, "pointerdown");
    expect(document.getElementById("b")!.classList.contains("pressing")).toBe(false);
    off();
  });
});
