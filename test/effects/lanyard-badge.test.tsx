import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LanyardBadge } from "../../src/effects/lanyard-badge";

describe("LanyardBadge", () => {
  it("renders a focusable, labelled badge and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <LanyardBadge ref={ref} label="Ada, speaker" strapText="Conf" className="mt-4">
        Ada
      </LanyardBadge>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    const card = screen.getByRole("group", { name: "Ada, speaker" });
    expect(card).toHaveAttribute("tabindex", "0");
    expect(card).toHaveTextContent("Ada");
    expect(ref.current).toHaveAttribute("data-state", "resting");
  });

  it("is held while dragged and rests on release", () => {
    const { container } = render(<LanyardBadge>Drag</LanyardBadge>);
    const card = screen.getByRole("group");
    fireEvent.pointerDown(card, { clientX: 40, clientY: 200, pointerId: 1 });
    expect(container.firstElementChild).toHaveAttribute("data-state", "held");
    fireEvent.pointerUp(card, { pointerId: 1 });
    expect(container.firstElementChild).toHaveAttribute("data-state", "resting");
  });

  it("hangs still under reduced motion", () => {
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <LanyardBadge>Still</LanyardBadge>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
  });

  it("renders on the server", () => {
    expect(renderToString(<LanyardBadge>Server</LanyardBadge>)).toContain("Server");
  });
});
