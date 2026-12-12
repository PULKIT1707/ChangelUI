import { render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DateTile } from "../../src/components/date-tile";
describe("DateTile", () => {
  it("renders a <time> with the local day and full date, and forwards the ref", () => {
    const ref = createRef<HTMLTimeElement>();
    render(<DateTile ref={ref} date="2026-03-14" relative={false} className="x" />);
    expect(ref.current?.tagName).toBe("TIME");
    expect(ref.current).toHaveAttribute("datetime", "2026-03-14");
    expect(ref.current).toHaveTextContent("Saturday, March 14, 2026");
    expect(ref.current).toHaveTextContent("MAR");
    expect(ref.current?.className).toContain("x");
  });
  it("shows a multi-day range", () => {
    const { container } = render(<DateTile date="2026-03-12" endDate="2026-03-14" relative={false} />);
    expect(container.querySelector("time")).toHaveAttribute("datetime", "2026-03-12/2026-03-14");
    expect(container).toHaveTextContent("12–14");
  });
  it("renders on the server", () => {
    expect(renderToString(<DateTile date="2026-01-02" />)).toContain("JAN");
  });
});
