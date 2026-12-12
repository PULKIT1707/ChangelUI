import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ScopeSwitcher, type ScopeLevel } from "../../src/components/scope-switcher";

const levels: ScopeLevel[] = [
  { label: "Team", options: [{ id: "acme", name: "Acme" }, { id: "globex", name: "Globex" }] },
  {
    label: "Project",
    options: ([team]) => (team === "acme" ? [{ id: "web", name: "Web" }, { id: "api", name: "API" }] : [{ id: "ops", name: "Ops" }]),
  },
];

describe("ScopeSwitcher", () => {
  it("forwards the ref, filters and switches with the keyboard", () => {
    const ref = createRef<HTMLElement>();
    const onValueChange = vi.fn();
    render(<ScopeSwitcher ref={ref} className="mt-4" levels={levels} onValueChange={onValueChange} />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: /Project: Web/ }));
    const input = screen.getByRole("combobox", { name: "Find project" });
    fireEvent.change(input, { target: { value: "ap" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(["acme", "api"], 1);
    expect(screen.getByRole("button", { name: /Project: API/ })).toHaveAttribute("aria-expanded", "false");
  });

  it("resets a child that no longer exists when the parent changes (a11y roles)", () => {
    const onValueChange = vi.fn();
    render(<ScopeSwitcher levels={levels} defaultValue={["acme", "api"]} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: /Team: Acme/ }));
    expect(screen.getByRole("listbox", { name: "Team" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: /Globex/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["globex", "ops"], 0);
  });

  it("renders on the server", () => {
    expect(renderToString(<ScopeSwitcher levels={levels} />)).toContain("Acme");
  });
});
