import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StickyCta } from "../../src/components/sticky-cta";
/** Places an element at a viewport position (window root: the view is 0..innerHeight). */
function place(el: Element, top: number, height = 40) {
  el.getBoundingClientRect = () => ({ top, bottom: top + height, left: 0, right: 100, width: 100, height, x: 0, y: top, toJSON: () => ({}) });
}
let frames: FrameRequestCallback[] = [];
/** Scrolls, then runs the queued per-frame measurement (the mount measure runs on the first call). */
function scroll() {
  act(() => {
    fireEvent.scroll(window);
    const queued = frames;
    frames = [];
    for (const cb of queued) cb(0);
  });
}
beforeEach(() => {
  frames = [];
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
  vi.stubGlobal("cancelAnimationFrame", () => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
});
function Page({ onVisibleChange }: { onVisibleChange?: (v: boolean) => void }) {
  const hero = useRef<HTMLButtonElement>(null);
  const pricing = useRef<HTMLElement>(null);
  return (
    <div>
      <button ref={hero} type="button">
        Start free
      </button>
      <section ref={pricing} aria-label="Pricing" />
      <StickyCta watch={[hero]} hideWhen={[pricing]} onVisibleChange={onVisibleChange}>
        <button type="button">Start free trial</button>
      </StickyCta>
    </div>
  );
}
const state = () => document.querySelector("[data-side]")?.getAttribute("data-state");
describe("StickyCta", () => {
  it("shows once the watched CTA is above the view and hides while a hideWhen section overlaps it (a11y)", () => {
    const onVisibleChange = vi.fn();
    render(<Page onVisibleChange={onVisibleChange} />);
    const hero = screen.getByRole("button", { name: "Start free" });
    const pricing = screen.getByRole("region", { name: "Pricing" });
    place(hero, 300);
    place(pricing, 2000, 500);
    scroll();
    expect(screen.queryByRole("region", { name: "Quick actions" })).toBeNull();
    // A jump (End key, anchor link) straight past the hero still counts.
    place(hero, -900);
    place(pricing, 1200, 500);
    scroll();
    expect(screen.getByRole("region", { name: "Quick actions" })).toBeInTheDocument();
    expect(onVisibleChange).toHaveBeenLastCalledWith(true);
    place(pricing, 400, 500);
    scroll();
    expect(state()).toBe("hidden");
    expect(onVisibleChange).toHaveBeenLastCalledWith(false);
    place(pricing, -600, 500);
    scroll();
    expect(state()).toBe("visible");
  });
  it("does not show for a CTA still below the view, and stays closed once dismissed", () => {
    const onDismiss = vi.fn();
    function Below() {
      const cta = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={cta} type="button">
            Buy
          </button>
          <StickyCta watch={[cta]} dismissible onDismiss={onDismiss}>
            Buy now
          </StickyCta>
        </>
      );
    }
    render(<Below />);
    const cta = screen.getByRole("button", { name: "Buy" });
    place(cta, 1400);
    scroll();
    expect(screen.queryByText("Buy now")).toBeNull();
    place(cta, -80);
    scroll();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    place(cta, -200);
    scroll();
    expect(state()).toBe("hidden");
  });
  it("uses the scroll threshold when nothing is watched", () => {
    render(<StickyCta threshold={200}>Subscribe</StickyCta>);
    expect(state()).toBe("hidden");
    act(() => {
      window.scrollY = 260;
    });
    scroll();
    expect(state()).toBe("visible");
    act(() => {
      window.scrollY = 0;
    });
  });
  it("forwards the ref, merges className, can be forced open and renders on the server", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <StickyCta ref={ref} open className="z-50" side="top" variant="floating">
        Upgrade
      </StickyCta>,
    );
    expect(ref.current).toHaveAttribute("data-side", "top");
    expect(ref.current?.className).toContain("z-50");
    expect(screen.getByRole("region", { name: "Quick actions" })).toHaveTextContent("Upgrade");
    expect(renderToString(<StickyCta>Server</StickyCta>)).toContain('data-state="hidden"');
  });
});
