import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ShareAccess } from "../../src/components/share-access";
describe("ShareAccess", () => {
  it("forwards the ref, merges className and names the group", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ShareAccess ref={ref} className="mt-4" />);
    const group = screen.getByRole("group", { name: "General access" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("mt-4");
    expect(screen.getByText("Only people you invite can open this.")).toBeInTheDocument();
  });
  it("states the consequence of the chosen level and role", async () => {
    const onValueChange = vi.fn();
    render(<ShareAccess organization="Acme" onValueChange={onValueChange} defaultRole="editor" />);
    fireEvent.click(screen.getByRole("radio", { name: "Anyone with the link" }));
    expect(onValueChange).toHaveBeenCalledWith("anyone");
    expect(await screen.findByText(/Anyone on the internet with the link can view and edit/)).toBeInTheDocument();
  });
  it("moves between levels with arrow keys (a11y)", () => {
    render(<ShareAccess organization="Acme" />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Restricted" }), { key: "ArrowDown" });
    expect(screen.getByRole("radio", { name: "Acme" })).toHaveAttribute("aria-checked", "true");
  });
  it("renders on the server", () => {
    expect(renderToString(<ShareAccess link="https://example.com/s/1" />)).toContain("Copy link");
  });
});
