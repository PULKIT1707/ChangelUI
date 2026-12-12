import { render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NeonText, neonShadow } from "../../src/text/neon-text";
describe("NeonText", () => {
  it("renders the requested tag, merges className, forwards the ref and lights up in view", async () => {
    const ref = createRef<HTMLElement>();
    render(
      <NeonText ref={ref} as="h2" className="mt-4">
        Open late
      </NeonText>,
    );
    const root = screen.getByText("Open late");
    expect(ref.current).toBe(root);
    expect(root.tagName).toBe("H2");
    expect(root.className).toContain("mt-4");
    await waitFor(() => expect(root.getAttribute("data-state")).not.toBe("off"));
    expect(root.style.textShadow).toContain("var(--pui-chart-1)");
  });
  it("keeps the text in the accessibility tree (a11y)", () => {
    render(<NeonText trigger="mount">Readable</NeonText>);
    expect(screen.getByText("Readable").closest("[aria-hidden='true']")).toBeNull();
  });
  it("is lit and steady under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <NeonText>Calm</NeonText>
      </MotionConfig>,
    );
    const text = screen.getByText("Calm");
    expect(text).toHaveAttribute("data-state", "lit");
    expect(text.style.opacity).toBe("1");
  });
  it("scales the glow with intensity", () => {
    expect(neonShadow("red", "bright")).toContain("57.6px");
  });
  it("renders unlit on the server", () => {
    const html = renderToString(<NeonText>Server</NeonText>);
    expect(html).toContain("Server");
    expect(html).toContain('data-state="off"');
  });
});
