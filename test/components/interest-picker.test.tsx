import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { InterestPicker, type InterestOption } from "../../src/components/interest-picker";

const OPTIONS: InterestOption[] = [
  { id: "design", label: "Design", related: [{ id: "ui", label: "UI design" }, { id: "type", label: "Typography" }] },
  { id: "cooking", label: "Cooking" },
  { id: "travel", label: "Travel" },
];

describe("InterestPicker", () => {
  it("toggles chips, grows related topics and counts toward the goal (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<InterestPicker ref={ref} className="mt-2" options={OPTIONS} onValueChange={onValueChange} min={2} label="Topics" />);
    expect(ref.current?.className).toContain("mt-2");
    const group = screen.getByRole("group", { name: "Topics" });
    expect(group).toHaveAccessibleDescription("Pick 2 more");
    expect(screen.queryByRole("button", { name: /UI design/ })).toBeNull();
    const design = screen.getByRole("button", { name: /Design/ });
    expect(design).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(design);
    expect(onValueChange).toHaveBeenLastCalledWith(["design"]);
    expect(design).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /UI design/ })).toHaveAttribute("data-related");
    expect(screen.getByRole("status")).toHaveTextContent("Design added. Pick 1 more. 2 related to Design added.");
    fireEvent.click(screen.getByRole("button", { name: /Typography/ }));
    expect(ref.current).toHaveAttribute("data-state", "complete");
    expect(group).toHaveAccessibleDescription("You're all set");
  });

  it("is one tab stop with arrow keys, Home and End", () => {
    render(<InterestPicker options={OPTIONS} min={0} />);
    const [first, second, third] = screen.getAllByRole("button");
    expect(first).toHaveAttribute("tabindex", "0");
    expect(second).toHaveAttribute("tabindex", "-1");
    first!.focus();
    fireEvent.keyDown(first!, { key: "ArrowRight" });
    expect(second).toHaveFocus();
    fireEvent.keyDown(second!, { key: "End" });
    expect(third).toHaveFocus();
    expect(third).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(third!, { key: "Home" });
    expect(first).toHaveFocus();
  });

  it("explains the limit instead of picking past max", () => {
    const onValueChange = vi.fn();
    render(<InterestPicker options={OPTIONS} defaultValue={["cooking"]} max={1} onValueChange={onValueChange} />);
    const travel = screen.getByRole("button", { name: /Travel/ });
    expect(travel).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(travel);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("You can pick up to 1");
  });

  it("renders on the server, including picked related topics", () => {
    const html = renderToString(<InterestPicker options={OPTIONS} defaultValue={["design", "ui"]} />);
    expect(html).toContain("UI design");
    expect(html).toContain('aria-pressed="true"');
  });
});
