import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { type StickyNote, StickyNotes } from "../../src/components/sticky-notes";

const notes: StickyNote[] = [
  { id: "a", text: "First", color: "warning", x: 10, y: 10 },
  { id: "b", text: "Second", color: "info" },
];

describe("StickyNotes", () => {
  it("renders a named board with editable notes and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<StickyNotes ref={ref} label="Retro" defaultNotes={notes} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveClass("mt-4");
    expect(screen.getByRole("region", { name: "Retro" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Note 1 text" })).toHaveValue("First");
    expect(screen.getByRole("group", { name: "Note 2" })).toBeInTheDocument();
  });

  it("adds, edits, moves, recolors and deletes", () => {
    const onNotesChange = vi.fn();
    render(<StickyNotes defaultNotes={notes} onNotesChange={onNotesChange} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Note 1 text" }), { target: { value: "Edited" } });
    expect(onNotesChange).toHaveBeenLastCalledWith([expect.objectContaining({ id: "a", text: "Edited" }), notes[1]]);
    fireEvent.keyDown(screen.getByRole("button", { name: "Move note 1" }), { key: "ArrowDown" });
    expect(onNotesChange.mock.lastCall?.[0][0].y).toBeGreaterThan(10);
    fireEvent.click(screen.getByRole("button", { name: "Change color of note 2, now blue" }));
    expect(screen.getByRole("status")).toHaveTextContent("Note 2 is now green");
    fireEvent.click(screen.getByRole("button", { name: "Add note" }));
    expect(screen.getAllByRole("group")).toHaveLength(3);
    expect(screen.getByRole("textbox", { name: "Note 3 text" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Note 3 text" }), { key: "Backspace" });
    expect(screen.getByRole("status")).toHaveTextContent("Note 3 deleted");
    expect(screen.getByRole("button", { name: "Add note" })).toHaveFocus();
  });

  it("renders on the server", () => {
    expect(renderToString(<StickyNotes defaultNotes={notes} />)).toContain("First");
  });
});
