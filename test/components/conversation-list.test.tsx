import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ConversationList } from "../../src/components/conversation-list";

const conversations = [
  { id: "a", name: "Ada Lee", preview: "See you at 6", time: "9:41", unread: 2, pinned: true },
  { id: "b", name: "Sam Ortiz", preview: "Thanks!", time: "Tue", typing: true },
];

describe("ConversationList", () => {
  it("renders a listbox with pinned and all groups and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ConversationList ref={ref} conversations={conversations} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("listbox", { name: "Conversations" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Pinned" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Ada Lee.*2 unread/ })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("option", { name: /Sam Ortiz, typing/ })).toBeInTheDocument();
  });

  it("selects and filters with a no-results state", () => {
    const onValueChange = vi.fn();
    render(<ConversationList conversations={conversations} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("option", { name: /Sam Ortiz/ }));
    expect(onValueChange).toHaveBeenCalledWith("b");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("No conversations match");
  });

  it("renders on the server", () => {
    expect(renderToString(<ConversationList conversations={conversations} />)).toContain("Ada Lee");
  });
});
