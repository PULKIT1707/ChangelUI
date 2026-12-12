import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { formatTypingLabel, TypingIndicator } from "../../src/components/typing-indicator";
describe("TypingIndicator", () => {
  afterEach(() => vi.useRealTimers());
  it("formats natural sentences", () => {
    expect(formatTypingLabel([])).toBe("");
    expect(formatTypingLabel(["Ana"])).toBe("Ana is typing");
    expect(formatTypingLabel(["Ana", "Ben"])).toBe("Ana and Ben are typing");
    expect(formatTypingLabel(["Ana", "Ben", "Cy"])).toBe("Ana, Ben and Cy are typing");
    expect(formatTypingLabel(["Ana", "Ben", "Cy", "Di", "Ed"])).toBe("Ana, Ben and 3 others are typing");
  });
  it("is a polite live region, forwards the ref and folds extra avatars (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    const users = ["Ana", "Ben", "Cy", "Di", "Ed"].map((name) => ({ id: name, name }));
    render(<TypingIndicator ref={ref} users={users} maxAvatars={2} className="mt-4" />);
    const status = screen.getByRole("status");
    expect(ref.current).toBe(status);
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("data-state", "typing");
    expect(status.className).toContain("mt-4");
    expect(status).toHaveTextContent("Ana, Ben and 3 others are typing");
    expect(status).toHaveTextContent("+3");
  });
  it("drops people who stopped typing", () => {
    vi.useFakeTimers();
    const now = Date.now();
    render(
      <TypingIndicator
        staleAfter={1000}
        users={[
          { id: "a", name: "Ana", at: now },
          { id: "b", name: "Ben", at: now - 5000 },
        ]}
      />,
    );
    act(() => vi.advanceTimersByTime(10));
    expect(screen.getByRole("status")).toHaveTextContent("Ana is typing");
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByRole("status")).toHaveAttribute("data-state", "idle");
  });
  it("renders on the server with everyone shown", () => {
    const html = renderToString(<TypingIndicator users={[{ id: "a", name: "Ana", at: 0 }]} />);
    expect(html).toContain("Ana is typing");
  });
});
