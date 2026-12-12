import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MentionInput, parseMentions, serializeMentions, type MentionTrigger } from "../../src/components/mention-input";

const people: MentionTrigger = {
  label: "People",
  items: [
    { id: "ada", label: "Ada Lovelace" },
    { id: "grace", label: "Grace Hopper", keywords: ["navy"] },
    { id: "alan", label: "Alan Turing" },
  ],
};

function type(el: HTMLTextAreaElement, value: string) {
  fireEvent.change(el, { target: { value } });
  el.setSelectionRange(value.length, value.length);
  fireEvent.select(el);
}

describe("MentionInput", () => {
  it("parses and serializes markup", () => {
    const value = "Ping @[Ada Lovelace](ada) and /[deploy](cmd\\)1) now";
    const parsed = parseMentions(value);
    expect(parsed.text).toBe("Ping @Ada Lovelace and /deploy now");
    expect(parsed.mentions).toEqual([
      { trigger: "@", id: "ada", label: "Ada Lovelace", start: 5, end: 18 },
      { trigger: "/", id: "cmd)1", label: "deploy", start: 23, end: 30 },
    ]);
    expect(serializeMentions(parsed)).toBe(value);
  });

  it("paints tokens under a real textarea and forwards the ref", () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = render(<MentionInput ref={ref} aria-label="Comment" defaultValue="Hi @[Ada Lovelace](ada)" triggers={{ "@": people }} />);
    const box = screen.getByRole("textbox", { name: "Comment" });
    expect(ref.current).toBe(box);
    expect(box).toHaveValue("Hi @Ada Lovelace");
    expect(container.querySelector('[data-pui-mention="@"]')?.textContent).toBe("@Ada Lovelace");
  });

  it("opens a menu after the trigger and inserts the picked item", async () => {
    const onValueChange = vi.fn();
    render(<MentionInput aria-label="Comment" triggers={{ "@": people }} onValueChange={onValueChange} />);
    const box = screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;
    act(() => box.focus());
    type(box, "Thanks @gr");
    const listbox = screen.getByRole("listbox", { name: "People" });
    expect(listbox).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Grace Hopper" })).toHaveAttribute("aria-selected", "true");
    expect(box).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Grace Hopper" }).id);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("Thanks @[Grace Hopper](grace) ", {
      text: "Thanks @Grace Hopper ",
      mentions: [{ trigger: "@", id: "grace", label: "Grace Hopper", start: 7, end: 20 }],
    });
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
  });

  it("doesn't open inside words like emails", () => {
    render(<MentionInput aria-label="Comment" triggers={{ "@": people }} />);
    const box = screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;
    act(() => box.focus());
    type(box, "mail me@ad");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("deletes a token as one unit and submits with Enter", () => {
    const onValueChange = vi.fn();
    const onSubmit = vi.fn();
    render(<MentionInput aria-label="Comment" defaultValue="Hi @[Ada Lovelace](ada)" triggers={{ "@": people }} onValueChange={onValueChange} onSubmit={onSubmit} />);
    const box = screen.getByRole("textbox", { name: "Comment" }) as HTMLTextAreaElement;
    act(() => box.focus());
    box.setSelectionRange(16, 16);
    fireEvent.keyDown(box, { key: "Backspace" });
    expect(onValueChange).toHaveBeenLastCalledWith("Hi ", { text: "Hi ", mentions: [] });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith({ text: "Hi ", mentions: [], value: "Hi " });
  });

  it("renders on the server", () => {
    const html = renderToString(<MentionInput aria-label="Comment" defaultValue="Hi @[Ada Lovelace](ada)" triggers={{ "@": people }} />);
    expect(html).toContain("Hi @Ada Lovelace");
  });
});
