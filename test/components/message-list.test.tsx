import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MessageList } from "../../src/components/message-list";

const messages = [
  { id: "1", from: "Ada Lovelace", subject: "Engine notes", time: "9:41", unread: true },
  { id: "2", from: "Grace Hopper", subject: "Compiler", time: "Mon" },
];

describe("MessageList", () => {
  it("forwards the ref and merges className", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<MessageList ref={ref} messages={messages} className="mt-4" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("1 unread")).toBeInTheDocument();
  });

  it("triages with keyboard shortcuts (a11y)", () => {
    const onArchive = vi.fn();
    const onOpen = vi.fn();
    render(<MessageList messages={messages} onArchive={onArchive} onOpen={onOpen} />);
    const first = screen.getByRole("button", { name: /^Unread\. Ada Lovelace/ });
    expect(first).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(first, { key: "x" });
    expect(screen.getByRole("checkbox", { name: "Select message from Ada Lovelace" })).toBeChecked();
    fireEvent.keyDown(first, { key: "e" });
    expect(onArchive).toHaveBeenCalledWith(["1"]);
    fireEvent.keyDown(first, { key: "Enter" });
    expect(onOpen).toHaveBeenCalledWith(messages[0]);
  });

  it("renders on the server", () => {
    expect(renderToString(<MessageList messages={messages} />)).toContain("Engine notes");
  });
});
