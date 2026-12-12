import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SecretField } from "../../src/components/secret-field";

describe("SecretField", () => {
  it("masks, reveals and auto-hides", () => {
    vi.useFakeTimers();
    try {
      const ref = createRef<HTMLDivElement>();
      const onReveal = vi.fn();
      render(<SecretField ref={ref} className="mt-4" label="API key" value="sk_live_abcdef1234" visibleStart={8} revealMs={2000} onReveal={onReveal} />);
      expect(ref.current?.className).toContain("mt-4");
      expect(screen.queryByText("sk_live_abcdef1234")).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Show API key" }));
      expect(onReveal).toHaveBeenLastCalledWith(true);
      act(() => {
        vi.advanceTimersByTime(2300);
      });
      expect(onReveal).toHaveBeenLastCalledWith(false);
      expect(screen.getByRole("button", { name: "Show API key" })).toHaveAttribute("aria-pressed", "false");
    } finally {
      vi.useRealTimers();
    }
  });

  it("names the masked value by its ending and labels the group (a11y)", () => {
    render(<SecretField label="Token" value="ghp_000099" />);
    expect(screen.getByRole("group", { name: "Token" })).toBeInTheDocument();
    expect(screen.getByLabelText("Token, hidden, ends in 0099")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy Token" })).toBeInTheDocument();
  });

  it("renders on the server without the secret", () => {
    const html = renderToString(<SecretField label="Token" value="ghp_secretvalue9" />);
    expect(html).toContain("lue9");
    expect(html).not.toContain("ghp_secretvalue9");
  });
});
