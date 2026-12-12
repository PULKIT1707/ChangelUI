import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EmojiPicker } from "../../src/components/emoji-picker";
describe("EmojiPicker", () => {
  it("forwards the ref, merges className and has a named group", () => {
    const ref = createRef<HTMLDivElement>();
    render(<EmojiPicker ref={ref} className="mt-4" />);
    expect(screen.getByRole("group", { name: "Emoji picker" })).toBe(ref.current);
    expect(ref.current?.className).toContain("mt-4");
  });
  it("searches by keyword and Enter picks the first hit (a11y)", () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />);
    const search = screen.getByRole("searchbox", { name: "Search emoji" });
    fireEvent.change(search, { target: { value: "tada" } });
    expect(screen.getByRole("button", { name: "party popper" })).toBeInTheDocument();
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ char: "🎉" }));
  });
  it("renders on the server", () => {
    expect(renderToString(<EmojiPicker recent={["🔥"]} />)).toContain("Recent");
  });
});
