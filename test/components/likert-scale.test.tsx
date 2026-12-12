import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LikertScale } from "../../src/components/likert-scale";

const statements = [
  { id: "easy", label: "It was easy to set up" },
  { id: "fast", label: "It feels fast" },
];

describe("LikertScale", () => {
  it("gives every row its own radio group and tracks progress", () => {
    const ref = createRef<HTMLFieldSetElement>();
    const onValueChange = vi.fn();
    render(<LikertScale ref={ref} legend="How did it go?" statements={statements} onValueChange={onValueChange} />);
    expect(ref.current?.tagName).toBe("FIELDSET");
    const row = screen.getByRole("radiogroup", { name: "It feels fast" });
    fireEvent.click(row.querySelectorAll("input")[3]!);
    expect(onValueChange).toHaveBeenLastCalledWith({ fast: 3 });
    expect(screen.getAllByText("1 of 2 answered").length).toBeGreaterThan(0);
  });
  it("supports custom options", () => {
    render(<LikertScale legend="Q" statements={statements.slice(0, 1)} options={["No", "Yes"]} />);
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });
  it("renders on the server", () => {
    expect(renderToString(<LikertScale legend="Survey" statements={statements} />)).toContain("Strongly agree");
  });
});
