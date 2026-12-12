import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CardSpread } from "../../src/effects/card-spread";

const items = [{ title: "Invoice" }, { title: "Receipt" }, { title: "Quote" }];

describe("CardSpread", () => {
  it("renders a list, merges className and forwards the ref", () => {
    const ref = createRef<HTMLUListElement>();
    render(<CardSpread ref={ref} items={items} className="mt-4" />);
    expect(ref.current?.tagName).toBe("UL");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("opens on focus, then picks with the keyboard (a11y)", () => {
    const onSelect = vi.fn();
    const ref = createRef<HTMLUListElement>();
    render(<CardSpread ref={ref} items={items} onSelect={onSelect} />);
    const receipt = screen.getByRole("button", { name: "Receipt" });
    act(() => receipt.focus());
    expect(ref.current).toHaveAttribute("data-state", "open");
    fireEvent.click(receipt);
    expect(onSelect).toHaveBeenCalledWith(items[1], 1);
  });

  it("opens on a first tap instead of selecting", () => {
    const onSelect = vi.fn();
    const ref = createRef<HTMLUListElement>();
    render(<CardSpread ref={ref} items={items} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Invoice" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(ref.current).toHaveAttribute("data-state", "open");
  });

  it("still spreads under reduced motion", () => {
    const ref = createRef<HTMLUListElement>();
    render(
      <MotionConfig reducedMotion="always">
        <CardSpread ref={ref} items={items} open />
      </MotionConfig>,
    );
    expect(ref.current).toHaveAttribute("data-state", "open");
  });

  it("renders on the server", () => {
    expect(renderToString(<CardSpread items={items} />)).toContain('data-state="closed"');
  });
});
