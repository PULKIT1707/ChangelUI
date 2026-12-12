import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AssigneePicker } from "../../src/components/assignee-picker";
const people = [
  { id: "ana", name: "Ana Souza", detail: "Design" },
  { id: "kai", name: "Kai Müller", detail: "Engineering" },
];
describe("AssigneePicker", () => {
  it("names the trigger with the assignee and forwards the ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<AssigneePicker ref={ref} people={people} defaultValue="ana" className="w-40" />);
    expect(ref.current).toBe(screen.getByRole("button", { name: "Assignee: Ana Souza" }));
    expect(ref.current?.className).toContain("w-40");
  });
  it("searches ignoring accents, picks with Enter and offers Assign to me", () => {
    const onValueChange = vi.fn();
    render(<AssigneePicker people={people} currentUserId="ana" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Assignee: Unassigned" }));
    expect(screen.getByRole("option", { name: /Assign to me/ })).toBeInTheDocument();
    const search = screen.getByRole("combobox", { name: "Search people" });
    fireEvent.change(search, { target: { value: "muller" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("kai");
  });
  it("renders on the server", () => {
    expect(renderToString(<AssigneePicker people={people} />)).toContain("Unassigned");
  });
});
