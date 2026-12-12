import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { VersionHistory, type DocVersion } from "../../src/components/version-history";
const now = new Date(2026, 10, 11, 18, 0);
const versions: DocVersion[] = [
  { id: "v4", date: new Date(2026, 10, 11, 17, 0), author: { name: "Ada" } },
  { id: "v3", date: new Date(2026, 10, 11, 15, 20), author: { name: "Lin" } },
  { id: "v2", date: new Date(2026, 10, 11, 15, 5), author: { name: "Lin" } },
  { id: "v1", date: new Date(2026, 10, 10, 9, 0), author: { name: "Ada" }, name: "First draft" },
];
describe("VersionHistory", () => {
  it("renders a named region with day groups and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<VersionHistory ref={ref} versions={versions} now={now} className="mt-4" />);
    const region = screen.getByRole("region", { name: "Version history" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("mt-4");
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Yesterday")).toBeInTheDocument();
    expect(screen.getByText("Current version")).toBeInTheDocument();
  });
  it("folds bursts and restores behind a confirm (a11y)", () => {
    const onRestore = vi.fn();
    render(<VersionHistory versions={versions} now={now} onRestore={onRestore} />);
    expect(screen.getByRole("button", { name: "1 more edits" })).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: /First draft/ }));
    fireEvent.click(screen.getByRole("button", { name: "Restore this version" }));
    expect(onRestore).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Restore this version" }));
    expect(onRestore).toHaveBeenCalledWith("v1");
  });
  it("renders on the server", () => {
    expect(renderToString(<VersionHistory versions={versions} />)).toContain("First draft");
  });
});
