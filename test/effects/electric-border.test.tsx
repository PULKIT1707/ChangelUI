import { render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ElectricBorder, electricLoopSeconds } from "../../src/effects/electric-border";

describe("ElectricBorder", () => {
  it("renders a div, merges className, forwards the ref and wires the filter", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ElectricBorder ref={ref} className="rounded-xl">
        Pro
      </ElectricBorder>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-state", "animated");
    expect(root.className).toContain("rounded-xl");
    const filter = root.querySelector("filter");
    const arc = root.querySelector<HTMLElement>("[data-pui-electric-arc]");
    expect(filter?.id).toMatch(/^pui-electric-[\w-]+$/);
    expect(arc?.style.filter).toContain(`#${filter?.id}`);
    expect(root.querySelectorAll("animate")).toHaveLength(2);
  });
  it("keeps content reachable and decoration hidden (a11y)", () => {
    const { container } = render(
      <ElectricBorder>
        <button type="button">Upgrade</button>
      </ElectricBorder>,
    );
    expect(screen.getByRole("button", { name: "Upgrade" })).toBeVisible();
    container.querySelectorAll("svg, [data-pui-electric-arc], [data-pui-electric-glow]").forEach((el) => expect(el).toHaveAttribute("aria-hidden", "true"));
  });
  it("turns off cleanly and freezes under reduced motion", () => {
    const { container, rerender } = render(<ElectricBorder active={false}>Off</ElectricBorder>);
    expect(container.firstElementChild).toHaveAttribute("data-state", "off");
    expect(container.querySelector("svg")).toBeNull();
    rerender(
      <MotionConfig reducedMotion="always">
        <ElectricBorder>Calm</ElectricBorder>
      </MotionConfig>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-state", "static");
    expect(container.querySelectorAll("animate")).toHaveLength(0);
  });
  it("scales the loop length with speed", () => {
    expect(electricLoopSeconds(1)).toBe(6);
    expect(electricLoopSeconds(2)).toBe(3);
    expect(electricLoopSeconds(0)).toBe(6);
  });
  it("renders on the server", () => {
    expect(renderToString(<ElectricBorder>Server</ElectricBorder>)).toContain("feDisplacementMap");
  });
});
