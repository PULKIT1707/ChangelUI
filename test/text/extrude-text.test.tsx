import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExtrudeText, extrudeShadow } from "../../src/text/extrude-text";

describe("ExtrudeText", () => {
  it("renders the requested tag, merges className, forwards the ref and enters in view", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <ExtrudeText ref={ref} as="h2" className="mt-4">
        Hello
      </ExtrudeText>,
    );
    const root = screen.getByText("Hello");
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
    expect(root.style.textShadow).not.toBe("");
    await waitFor(() => expect(root).toHaveAttribute("data-state", "visible"));
  });
  it("keeps the text as one plain string (a11y)", () => {
    render(<ExtrudeText trigger="mount">Readable</ExtrudeText>);
    const text = screen.getByText("Readable");
    expect(text.closest("[aria-hidden='true']")).toBeNull();
    expect(text.textContent).toBe("Readable");
  });
  it("builds one layer per px plus a contact shadow, clamped to 1-24", () => {
    const solid = (s: string) => s.match(/px 0 red/g)?.length ?? 0;
    const right = extrudeShadow(3, 0, "red");
    expect(solid(right)).toBe(3);
    expect(right.startsWith("1px 0px 0 red, 2px 0px 0 red, 3px 0px 0 red, 7px 0px 9px")).toBe(true);
    expect(extrudeShadow(1, 90, "red").startsWith("0px 1px 0 red")).toBe(true);
    expect(solid(extrudeShadow(99, 0, "red"))).toBe(24);
    expect(solid(extrudeShadow(0, 0, "red"))).toBe(1);
  });
  it("shows the final state at once under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <ExtrudeText>Calm</ExtrudeText>
      </MotionConfig>,
    );
    const text = screen.getByText("Calm");
    expect(text).toHaveAttribute("data-state", "visible");
    expect(text.style.opacity).toBe("1");
  });
  it("renders the hidden pre-trigger state with its shadow on the server", () => {
    const html = renderToString(<ExtrudeText>Server</ExtrudeText>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="hidden"');
    expect(html).toContain("text-shadow");
  });
});
