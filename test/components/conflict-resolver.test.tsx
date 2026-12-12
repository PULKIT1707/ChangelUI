import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ConflictResolver } from "../../src/components/conflict-resolver";

const fields = [
  { key: "title", label: "Title", mine: "Q3 plan", theirs: "Q3 roadmap" },
  { key: "owner", label: "Owner", mine: "Ana", theirs: "Ana" },
  { key: "due", label: "Due", mine: "Sep 30", theirs: "Oct 4" },
];

describe("ConflictResolver", () => {
  it("asks only about differing fields and merges the choices", () => {
    const ref = createRef<HTMLDivElement>();
    const onResolve = vi.fn();
    render(<ConflictResolver ref={ref} className="mt-4" fields={fields} onResolve={onResolve} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("radiogroup")).toHaveLength(2);
    const save = screen.getByRole("button", { name: "Save merged" });
    expect(save).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Keep all yours" }));
    fireEvent.click(screen.getAllByRole("radio", { name: /Oct 4/ })[0]!);
    fireEvent.click(save);
    expect(onResolve).toHaveBeenCalledWith({ title: "Q3 plan", owner: "Ana", due: "Oct 4" }, { title: "mine", due: "theirs" });
  });

  it("uses labelled radio groups with arrow keys (a11y)", () => {
    render(<ConflictResolver fields={fields} />);
    const group = screen.getByRole("radiogroup", { name: "Title" });
    fireEvent.keyDown(group.querySelector("[data-side=mine]")!, { key: "ArrowRight" });
    expect(screen.getAllByRole("radio", { checked: true })).toHaveLength(1);
  });

  it("renders on the server", () => {
    expect(renderToString(<ConflictResolver fields={fields} />)).toContain("2 conflicting changes");
  });
});
