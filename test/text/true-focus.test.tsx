import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TrueFocus } from "../../src/text/true-focus";

describe("TrueFocus", () => {
  it("renders the requested tag, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <TrueFocus ref={ref} as="h2" className="mt-4">
        Plan Build Ship
      </TrueFocus>,
    );
    expect(ref.current?.tagName).toBe("H2");
    expect(ref.current?.className).toContain("mt-4");
  });

  it("exposes the phrase once (a11y)", () => {
    render(<TrueFocus>Plan Build Ship</TrueFocus>);
    expect(screen.getByText("Plan Build Ship").closest("[aria-hidden='true']")).toBeNull();
  });

  it("walks the words on a timer and follows the pointer", () => {
    vi.useFakeTimers();
    const { container } = render(<TrueFocus interval={1}>Plan Build Ship</TrueFocus>);
    const focused = () => container.querySelector("[data-focused]")?.textContent;
    expect(focused()).toBe("Plan");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(focused()).toBe("Build");
    fireEvent.pointerEnter(screen.getAllByText("Ship")[0]!);
    expect(focused()).toBe("Ship");
    vi.useRealTimers();
  });

  it("keeps every word sharp under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <TrueFocus>Plan Build Ship</TrueFocus>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(container.querySelector("[data-true-focus-frame]")).toBeNull();
  });

  it("renders the text on the server", () => {
    expect(renderToString(<TrueFocus>Server side</TrueFocus>)).toContain("Server side");
  });
});
