import { act, fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Menubar, type MenubarMenu } from "../../src/components/menubar";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));
const make = (onSave = vi.fn(), onWrap = vi.fn()): MenubarMenu[] => [
  { label: "File", items: [{ label: "New file", shortcut: "⌘N" }, { label: "Save", onSelect: onSave }, { type: "submenu", label: "Export", items: [{ label: "PDF" }] }] },
  { label: "View", items: [{ type: "checkbox", label: "Word wrap", checked: false, onCheckedChange: onWrap }] },
];
describe("Menubar", () => {
  it("renders a menubar with roving tabindex, forwards the ref and className", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<Menubar ref={ref} menus={make()} className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("menubar", { name: "Menu bar" })).toBe(ref.current);
    expect(screen.getByRole("menuitem", { name: "File" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("menuitem", { name: "View" })).toHaveAttribute("tabindex", "-1");
  });
  it("opens with ArrowDown, moves across with ArrowRight and activates items (a11y)", async () => {
    const onSave = vi.fn();
    const onWrap = vi.fn();
    wrap(<Menubar menus={make(onSave, onWrap)} />);
    const file = screen.getByRole("menuitem", { name: "File" });
    fireEvent.keyDown(file, { key: "ArrowDown" });
    await flush();
    expect(file).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: /New file/ })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: /New file/ }), { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Save" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Save" }), { key: "Enter" });
    expect(onSave).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(file, { key: "ArrowDown" });
    await flush();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: /New file/ }), { key: "ArrowRight" });
    await flush();
    const wrapItem = screen.getByRole("menuitemcheckbox", { name: "Word wrap" });
    expect(wrapItem).toHaveFocus();
    fireEvent.click(wrapItem);
    expect(onWrap).toHaveBeenCalledWith(true);
  });
  it("opens a submenu with ArrowRight and closes it with Escape", async () => {
    wrap(<Menubar menus={make()} />);
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "File" }), { key: "ArrowUp" });
    await flush();
    const exportItem = screen.getByRole("menuitem", { name: "Export" });
    expect(exportItem).toHaveFocus();
    fireEvent.keyDown(exportItem, { key: "ArrowRight" });
    await flush();
    expect(screen.getByRole("menuitem", { name: "PDF" })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "PDF" }), { key: "Escape" });
    expect(exportItem).toHaveAttribute("aria-expanded", "false");
    expect(exportItem).toHaveFocus();
  });
  it("renders on the server", () => {
    expect(renderToString(<Menubar menus={make()} />)).toContain("File");
  });
});
