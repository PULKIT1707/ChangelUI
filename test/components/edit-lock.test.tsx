import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EditLock } from "../../src/components/edit-lock";

describe("EditLock", () => {
  it("requests access once and takes over an idle lock after confirming", () => {
    const ref = createRef<HTMLDivElement>();
    const onRequest = vi.fn();
    const onTakeOver = vi.fn();
    const old = Date.now() - 20 * 60000;
    render(<EditLock ref={ref} className="mt-4" holder={{ name: "Maya Chen", since: old }} onRequest={onRequest} onTakeOver={onTakeOver} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Request access" }));
    fireEvent.click(screen.getByRole("button", { name: "Asked Maya" }));
    expect(onRequest).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Take over" }));
    fireEvent.click(screen.getByRole("button", { name: "Take over editing" }));
    expect(onTakeOver).toHaveBeenCalledTimes(1);
  });

  it("is a named region and locks take over while the holder is active (a11y)", () => {
    render(<EditLock holder={{ name: "Sam Ortiz", since: Date.now(), lastActiveAt: Date.now() }} />);
    expect(screen.getByRole("region", { name: "Sam Ortiz is editing" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take over" })).toBeDisabled();
  });

  it("renders on the server", () => {
    expect(renderToString(<EditLock holder={{ name: "Sam Ortiz", since: 0 }} />)).toContain("Sam Ortiz is editing");
  });
});
