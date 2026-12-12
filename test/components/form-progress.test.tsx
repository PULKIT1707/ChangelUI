import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FormProgress } from "../../src/components/form-progress";

const fields = [
  { id: "name", label: "Name", complete: true },
  { id: "email", label: "Email", complete: false },
  { id: "plan", label: "Plan", complete: false },
  { id: "notes", label: "Notes", complete: false, required: false },
];

describe("FormProgress", () => {
  it("counts required fields, forwards the ref and cycles through missing ones", () => {
    const ref = createRef<HTMLDivElement>();
    const onJump = vi.fn();
    render(<FormProgress ref={ref} className="mt-4" fields={fields} onJump={onJump} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText(/1 of 3 done · 1 optional left/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next: Email/ }));
    expect(onJump).toHaveBeenLastCalledWith("email");
    fireEvent.click(screen.getByRole("button", { name: /Next: Plan/ }));
    expect(onJump).toHaveBeenLastCalledWith("plan");
  });

  it("exposes a progressbar and labelled field buttons (a11y)", () => {
    render(<FormProgress fields={fields} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "33");
    expect(screen.getByRole("button", { name: "Email, missing" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Required fields" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<FormProgress fields={fields.map((f) => ({ ...f, complete: true }))} />)).toContain("Ready to submit");
  });
});
