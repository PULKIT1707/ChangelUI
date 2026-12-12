import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ResendCode } from "../../src/components/resend-code";

describe("ResendCode", () => {
  it("starts in cooldown and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<ResendCode ref={ref} onResend={() => undefined} cooldownSeconds={20} className="mt-4" />);
    expect(ref.current).toHaveAttribute("data-status", "cooldown");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: /Resend in 0:20/ })).toHaveAttribute("aria-disabled", "true");
  });

  it("sends, announces and enters cooldown; exhausts at the limit", async () => {
    const onResend = vi.fn().mockResolvedValue(undefined);
    const ref = createRef<HTMLDivElement>();
    render(<ResendCode ref={ref} onResend={onResend} startInCooldown={false} maxAttempts={1} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Resend code" }));
    });
    expect(onResend).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("New code sent");
    expect(ref.current).toHaveAttribute("data-status", "exhausted");
  });

  it("shows a retryable error", async () => {
    const ref = createRef<HTMLDivElement>();
    render(<ResendCode ref={ref} onResend={() => Promise.reject(new Error("x"))} startInCooldown={false} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Resend code" }));
    });
    expect(ref.current).toHaveAttribute("data-status", "error");
  });

  it("renders on the server", () => {
    expect(renderToString(<ResendCode onResend={() => undefined} />)).toContain("Resend in 0:30");
  });
});
