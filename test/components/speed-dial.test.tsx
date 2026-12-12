import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SpeedDial, type SpeedDialAction } from "../../src/components/speed-dial";

const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const actions: SpeedDialAction[] = [
  { id: "note", label: "New note", icon: <span>N</span> },
  { id: "photo", label: "Photo", icon: <span>P</span>, disabled: true },
  { id: "task", label: "Task", icon: <span>T</span> },
];

describe("SpeedDial", () => {
  it("forwards the ref and className, starts closed", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<SpeedDial ref={ref} className="mt-4" actions={actions} />);
    expect(ref.current).toHaveAttribute("data-state", "closed");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "Quick actions" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens as a menu, runs an action and closes (a11y)", () => {
    const onSelect = vi.fn();
    wrap(<SpeedDial actions={[{ ...actions[0]!, onSelect }, ...actions.slice(1)]} />);
    fireEvent.click(screen.getByRole("button", { name: "Quick actions" }));
    expect(screen.getByRole("menu", { name: "Quick actions" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    fireEvent.click(screen.getByRole("menuitem", { name: "New note" }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Quick actions" })).toHaveAttribute("aria-expanded", "false");
  });

  it("arrow keys skip disabled actions and Escape returns focus", () => {
    wrap(<SpeedDial actions={actions} />);
    const trigger = screen.getByRole("button", { name: "Quick actions" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "New note" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Task" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("renders on the server", () => {
    expect(renderToString(<SpeedDial actions={actions} defaultOpen />)).toContain("New note");
  });
});
