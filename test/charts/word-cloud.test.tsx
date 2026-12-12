import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { WordCloud, wordCloudLayout, type WordCloudDatum } from "../../src/charts/word-cloud";

const data: WordCloudDatum[] = [
  { text: "fast shipping", value: 90 },
  { text: "battery", value: 50 },
  { text: "price", value: 30 },
  { text: "sync", value: 20 },
  { text: "dark mode", value: 10 },
];
const opts = { width: 640, height: 320, minFont: 13, maxFont: 54, rotate: "none" as const, seed: "cloud", padding: 3 };

describe("WordCloud", () => {
  it("renders a figure, merges className, forwards the ref and places every word", () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(<WordCloud ref={ref} data={data} className="max-w-sm" animation="never" />);
    const root = container.firstElementChild;
    expect(ref.current).toBe(root);
    expect(root?.tagName).toBe("FIGURE");
    expect(root).toHaveAttribute("data-words", "5");
    expect(root?.className).toContain("max-w-sm");
    expect(container.querySelectorAll("[data-word]")).toHaveLength(5);
  });
  it("lays words out without overlaps, largest first, deterministically", () => {
    const a = wordCloudLayout(data, opts);
    const b = wordCloudLayout(data, opts);
    expect(a).toEqual(b);
    expect(a.words[0]?.index).toBe(0);
    for (const p of a.words)
      for (const q of a.words) {
        if (p === q) continue;
        const overlap = Math.abs(p.x - q.x) * 2 < p.w + q.w && Math.abs(p.y - q.y) * 2 < p.h + q.h;
        expect(overlap).toBe(false);
      }
  });
  it("drops words that cannot fit instead of overlapping", () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ text: `term-${i}`, value: 100 - i }));
    const { words, dropped } = wordCloudLayout(many, { ...opts, width: 200, height: 100 });
    expect(words.length + dropped.length).toBe(80);
    expect(dropped.length).toBeGreaterThan(0);
  });
  it("is one tab stop with arrow-key navigation and Enter to select (a11y)", () => {
    const onSelect = vi.fn();
    render(<WordCloud data={data} onSelect={onSelect} animation="never" />);
    const items = screen.getAllByRole("listitem");
    expect(items.filter((el) => el.getAttribute("tabindex") === "0")).toHaveLength(1);
    const first = screen.getByRole("listitem", { name: "fast shipping: 90 mentions" });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("listitem", { name: "battery: 50 mentions" }));
    fireEvent.keyDown(document.activeElement as Element, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(data[1], 1);
    expect(screen.getByText("50 mentions · 25%", { exact: false })).toBeInTheDocument();
  });
  it("renders on the server", () => {
    const html = renderToString(<WordCloud data={data} />);
    expect(html).toContain("fast shipping");
    expect(html).toContain('aria-roledescription="chart"');
  });
});
