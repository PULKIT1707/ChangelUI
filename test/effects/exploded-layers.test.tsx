import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ExplodedLayers } from "../../src/effects/exploded-layers";

const L = [
  { id: "bg", label: "Background", content: <div>bg</div> },
  { id: "card", label: "Card", content: <div>card</div> },
  { id: "text", label: "Text", content: <div>text</div> },
];

describe("ExplodedLayers", () => {
  it("renders a div, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<ExplodedLayers ref={ref} layers={L} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(container.firstElementChild?.className).toContain("mt-4");
    expect(container.firstElementChild).toHaveAttribute("data-state", "flat");
  });
  it("toggles with a pressed button and lists layers top first (a11y)", () => {
    const onChange = vi.fn();
    const { container } = render(<ExplodedLayers layers={L} onExplodedChange={onChange} />);
    const btn = screen.getByRole("button", { name: "Explode layers" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Collapse layers" })).toHaveAttribute("aria-pressed", "true");
    expect(container.firstElementChild).toHaveAttribute("data-state", "exploded");
    const items = screen.getByRole("list", { name: "Layers, top first" }).querySelectorAll("button");
    expect([...items].map((b) => b.textContent)).toEqual(["Text", "Card", "Background"]);
    expect(screen.getByRole("group", { name: "Card" })).toBeInTheDocument();
  });
  it("focusing a layer name explodes and highlights it", () => {
    render(<ExplodedLayers layers={L} />);
    const card = screen.getByRole("button", { name: "Card" });
    fireEvent.focus(card);
    expect(card).toHaveAttribute("aria-pressed", "true");
  });
  it("still toggles under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <ExplodedLayers layers={L} defaultExploded />
      </MotionConfig>,
    );
    expect(screen.getByRole("button", { name: "Collapse layers" })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<ExplodedLayers layers={L} />)).toContain("Explode layers");
  });
});
