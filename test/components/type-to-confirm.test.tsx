import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { matchProgress, TypeToConfirm } from "../../src/components/type-to-confirm";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);

describe("TypeToConfirm", () => {
  it("renders a named form, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<TypeToConfirm ref={ref} resourceName="prod" className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("form", { name: "Delete prod" })).toBeInTheDocument();
  });
  it("only confirms on an exact match (a11y)", async () => {
    const onConfirm = vi.fn();
    wrap(<TypeToConfirm resourceName="prod" onConfirm={onConfirm} />);
    const input = screen.getByLabelText(/Type prod to confirm/);
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    fireEvent.change(input, { target: { value: "pro" } });
    fireEvent.click(button);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Type 1 more characters.");
    fireEvent.change(input, { target: { value: "prod" } });
    fireEvent.click(button);
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });
  it("tracks per-character progress", () => {
    expect(matchProgress("pX", "prod")).toEqual(["match", "miss", "todo", "todo"]);
    expect(matchProgress("PR", "prod", false)).toEqual(["match", "match", "todo", "todo"]);
  });
  it("renders on the server", () => {
    expect(renderToString(<TypeToConfirm resourceName="server-db" />)).toContain("server-db");
  });
});
