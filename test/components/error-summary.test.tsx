import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ErrorSummary } from "../../src/components/error-summary";

const errors = [
  { id: "email", message: "Enter an email address" },
  { id: "plan", message: "Choose a plan" },
];

describe("ErrorSummary", () => {
  it("counts problems, forwards the ref and jumps to fields", () => {
    const ref = createRef<HTMLDivElement>();
    const onJump = vi.fn();
    render(<ErrorSummary ref={ref} className="mt-4" errors={errors} onJump={onJump} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("heading", { name: "There are 2 problems" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /Choose a plan/ }));
    expect(onJump).toHaveBeenCalledWith("plan");
  });

  it("is an alert that takes focus when focusKey changes (a11y)", () => {
    const { rerender } = render(<ErrorSummary errors={errors} focusKey={0} />);
    rerender(<ErrorSummary errors={errors} focusKey={1} />);
    expect(screen.getByRole("alert")).toHaveFocus();
  });

  it("renders on the server and renders nothing without errors", () => {
    expect(renderToString(<ErrorSummary errors={errors.slice(0, 1)} />)).toContain("There is a problem");
    expect(renderToString(<ErrorSummary errors={[]} />)).not.toContain("problem");
  });
});
