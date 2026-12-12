import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ClayButton } from "../../src/components/clay-button";
describe("ClayButton", () => {
  it("renders a button with defaults, merges className and forwards the ref", () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <ClayButton ref={ref} className="mt-4" onClick={onClick}>
        Go
      </ClayButton>,
    );
    const btn = screen.getByRole("button", { name: "Go" });
    expect(ref.current).toBe(btn);
    expect(btn).toHaveAttribute("type", "button");
    expect(btn).toHaveAttribute("data-tone", "primary");
    expect(btn.className).toContain("mt-4");
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it("blocks clicks and announces while loading (a11y)", () => {
    const onClick = vi.fn();
    render(
      <ClayButton loading loadingLabel="Saving" onClick={onClick}>
        Save
      </ClayButton>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Saving");
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<ClayButton>Server</ClayButton>)).toContain("Server");
  });
});
