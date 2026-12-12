import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PromptSuggestions } from "../../src/components/prompt-suggestions";
const groups = [
  { id: "write", label: "Write", suggestions: ["Draft an email about [topic]", "Rewrite this", "Make it shorter", "Fix grammar", "Add a title"] },
  { id: "code", label: "Code", suggestions: ["Explain this regex"] },
];
describe("PromptSuggestions", () => {
  it("forwards the ref, merges className and shows a page of suggestions", () => {
    const ref = createRef<HTMLDivElement>();
    render(<PromptSuggestions ref={ref} groups={groups} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByRole("button", { name: /More ideas/ })).toBeInTheDocument();
  });
  it("hands back clean text and the fill-in range", () => {
    const onPick = vi.fn();
    render(<PromptSuggestions groups={groups} onPick={onPick} />);
    fireEvent.click(screen.getByRole("button", { name: "Draft an email about topic" }));
    expect(onPick).toHaveBeenCalledWith("Draft an email about topic", expect.objectContaining({ slot: { start: 21, end: 26 }, group: "write" }));
  });
  it("switches topics with arrow keys (a11y)", () => {
    render(<PromptSuggestions groups={groups} />);
    const tab = screen.getByRole("tab", { name: "Write" });
    expect(tab).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(tab, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Explain this regex");
  });
  it("renders on the server", () => {
    expect(renderToString(<PromptSuggestions groups={groups} />)).toContain("Try asking");
  });
});
