import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { formatRelativeTime, RelativeTime } from "../../src/components/relative-time";

const NOW = Date.parse("2026-03-10T12:00:00Z");

describe("formatRelativeTime", () => {
  it("phrases past and future moments", () => {
    expect(formatRelativeTime(NOW - 10_000, NOW, { locale: "en" })).toBe("now");
    expect(formatRelativeTime(NOW - 5 * 60_000, NOW, { locale: "en" })).toBe("5 minutes ago");
    expect(formatRelativeTime(NOW + 2 * 3_600_000, NOW, { locale: "en" })).toBe("in 2 hours");
    expect(formatRelativeTime(NOW - 86_400_000, NOW, { locale: "en" })).toBe("yesterday");
  });
  it("switches to a date past absoluteAfterDays", () => {
    expect(formatRelativeTime(NOW - 10 * 86_400_000, NOW, { locale: "en", timeZone: "UTC" })).toBe("February 28");
    expect(formatRelativeTime(NOW - 10 * 86_400_000, NOW, { locale: "en", absoluteAfterDays: Infinity })).toBe("10 days ago");
  });
});

describe("RelativeTime", () => {
  it("renders a <time> with dateTime, the label and a title, and forwards the ref", () => {
    const ref = createRef<HTMLTimeElement>();
    render(<RelativeTime ref={ref} date={NOW - 3 * 60_000} now={NOW} locale="en" className="mt-4" />);
    const time = screen.getByText("3 minutes ago").closest("time");
    expect(ref.current).toBe(time);
    expect(time).toHaveAttribute("datetime", new Date(NOW - 3 * 60_000).toISOString());
    expect(time).toHaveAttribute("title");
    expect(time?.className).toContain("mt-4");
  });
  it("renders a deterministic UTC date on the server", () => {
    const html = renderToString(<RelativeTime date="2026-03-10T11:57:00Z" />);
    expect(html).toContain("Mar 10, 2026");
    expect(html).toContain('dateTime="2026-03-10T11:57:00.000Z"');
  });
});
