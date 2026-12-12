import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TeamClocks } from "../../src/components/team-clocks";

afterEach(() => vi.useRealTimers());

const people = [
  { name: "Ana Ruiz", timeZone: "UTC", workHours: [9, 17] as [number, number] },
  { name: "Ken Ito", timeZone: "Asia/Tokyo", workHours: [9, 18] as [number, number] },
];

describe("TeamClocks", () => {
  it("shows each person's phase, scrubs and resets", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2025-06-02T10:00:00Z"));
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<TeamClocks ref={ref} className="mt-4" people={people} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 in working hours now");
    expect(screen.getByRole("listitem", { name: /Ana Ruiz.*Working hours/ })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: /Ken Ito.*Off hours/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Preview a time"), { target: { value: "-120" } });
    expect(onValueChange).toHaveBeenCalledWith(-120);
    expect(screen.getByRole("status")).toHaveTextContent("1 of 2 in working hours 2h ago");
    expect(screen.getByRole("listitem", { name: /Ken Ito.*Working hours/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Now" }));
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it("renders on the server without times", () => {
    const html = renderToString(<TeamClocks people={people} />);
    expect(html).toContain("--:--");
    expect(html).toContain("Ana Ruiz");
  });
});
