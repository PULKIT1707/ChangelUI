import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PasswordGenerator } from "../../src/components/password-generator";
describe("PasswordGenerator", () => {
  it("generates a password of the chosen length and keeps one set on", async () => {
    const ref = createRef<HTMLDivElement>();
    const onGenerate = vi.fn();
    render(<PasswordGenerator ref={ref} className="mt-4" defaultLength={12} defaultSets={{ upper: false, symbols: false }} onGenerate={onGenerate} />);
    expect(ref.current?.className).toContain("mt-4");
    await waitFor(() => expect(onGenerate).toHaveBeenCalled());
    const pw = onGenerate.mock.lastCall?.[0] as string;
    expect(pw).toHaveLength(12);
    expect(pw).toMatch(/^[a-z0-9]+$/);
    expect(pw).toMatch(/[0-9]/);
    fireEvent.click(screen.getByRole("button", { name: "0-9" }));
    expect(screen.getByRole("button", { name: "a-z" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Generate a new password" }));
    await waitFor(() => expect(onGenerate.mock.lastCall?.[0]).toMatch(/^[a-z]{12}$/));
  });
  it("renders on the server without a password", () => {
    expect(renderToString(<PasswordGenerator />)).toContain("Password generator");
  });
});
