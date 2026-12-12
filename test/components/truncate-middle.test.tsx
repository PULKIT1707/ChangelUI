import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TruncateMiddle, middleEllipsis } from "../../src/components/truncate-middle";
describe("TruncateMiddle", () => {
  it("keeps the start and the extension", () => {
    const out = middleEllipsis("quarterly-report-final-version-3.pdf", 20);
    expect(out).toHaveLength(20);
    expect(out.startsWith("quarterly")).toBe(true);
    expect(out.endsWith(".pdf")).toBe(true);
    expect(middleEllipsis("short.txt", 20)).toBe("short.txt");
  });
  it("shortens to maxChars, keeps the full text for screen readers and forwards the ref", () => {
    const ref = createRef<HTMLSpanElement>();
    const text = "0x9f8e7d6c5b4a39281706f5e4d3c2b1a0";
    render(<TruncateMiddle ref={ref} text={text} maxChars={14} endChars={4} className="font-mono" />);
    expect(ref.current).toHaveAttribute("title", text);
    expect(ref.current?.className).toContain("font-mono");
    expect(screen.getByText(text)).toHaveClass("sr-only");
    expect(screen.getByText(middleEllipsis(text, 14, 4))).toHaveAttribute("aria-hidden", "true");
  });
  it("renders on the server", () => {
    expect(renderToString(<TruncateMiddle text="server.txt" />)).toContain("server.txt");
  });
});
