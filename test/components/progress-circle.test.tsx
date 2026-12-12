import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProgressCircle } from "../../src/components/progress-circle";

describe("ProgressCircle", () => {
  it("is a progressbar with value text and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ProgressCircle ref={ref} value={42} ariaLabel="Upload" className="mt-4" />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(ref.current).toBe(bar);
    expect(bar.className).toContain("mt-4");
    expect(bar).toHaveAttribute("aria-valuenow", "42");
    expect(bar).toHaveAttribute("aria-valuetext", "42%");
  });

  it("handles indeterminate and complete", () => {
    render(
      <>
        <ProgressCircle value={null} ariaLabel="Loading" />
        <ProgressCircle value={100} ariaLabel="Done" shape="half" />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "Loading" })).not.toHaveAttribute("aria-valuenow");
    expect(screen.getByRole("progressbar", { name: "Done" })).toHaveAttribute("data-state", "complete");
  });

  it("renders on the server", () => {
    expect(renderToString(<ProgressCircle value={7} />)).toContain("progressbar");
  });
});
