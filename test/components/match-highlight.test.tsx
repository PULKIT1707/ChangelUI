import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MatchHighlight, findMatchRanges } from "../../src/components/match-highlight";
describe("MatchHighlight", () => {
  it("finds every word ignoring case and accents, and merges overlaps", () => {
    expect(findMatchRanges("Café Crème", ["cafe", "creme"])).toEqual([[0, 4], [5, 10]]);
    expect(findMatchRanges("banana", ["ana", "nan"])).toEqual([[1, 6]]);
  });
  it("wraps matches in <mark> and forwards the ref", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<MatchHighlight ref={ref} text="Design system tokens" query="sys tok" className="x" />);
    const marks = container.querySelectorAll("mark");
    expect(Array.from(marks, (m) => m.textContent)).toEqual(["sys", "tok"]);
    expect(ref.current).toHaveTextContent("Design system tokens");
    expect(ref.current?.className).toContain("x");
  });
  it("phrase mode and the server render", () => {
    const { container } = render(<MatchHighlight text="red apple, apple red" query="apple red" mode="phrase" />);
    expect(container.querySelectorAll("mark")).toHaveLength(1);
    expect(renderToString(<MatchHighlight text="Server" query="erv" />)).toContain("<mark");
  });
});
